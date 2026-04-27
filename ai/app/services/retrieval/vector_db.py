"""
Hybrid retrieval engine: MongoDB Atlas $vectorSearch + BM25 + semantic cache.
"""
import asyncio
import math
import re
from typing import Any, Dict, List, Optional, Tuple

from app.core.cache import build_cache_key, get_json, set_json, normalize_query
from app.core.config import settings
from app.core.db import get_database
from app.services.embeddings import service as embedding_service

MIN_RELEVANCE_SCORE = settings.RAG_MIN_RELEVANCE_SCORE
CONTEXT_CHAR_BUDGET = settings.RAG_CONTEXT_CHAR_BUDGET
SEMANTIC_CACHE_THRESHOLD = settings.SEMANTIC_CACHE_THRESHOLD
_SEMANTIC_CACHE_SIZE = settings.SEMANTIC_CACHE_SIZE

_collection = None
_semantic_cache_ring: List[Tuple[List[float], str]] = []

_BM25_K1 = 1.5
_BM25_B = 0.75


# ── Helpers ──────────────────────────────────────────────────────

def _cosine_similarity(a: List[float], b: List[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(x * x for x in b))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return dot / (norm_a * norm_b)


async def _semantic_cache_lookup(query_embedding: List[float]) -> Optional[str]:
    for cached_emb, cached_key in _semantic_cache_ring:
        sim = _cosine_similarity(query_embedding, cached_emb)
        if sim >= SEMANTIC_CACHE_THRESHOLD:
            cached = await get_json(cached_key)
            if cached:
                print(f"[VectorDB] Semantic cache HIT (sim={sim:.3f})")
                return cached
    return None


def _semantic_cache_store(query_embedding: List[float], response_cache_key: str) -> None:
    _semantic_cache_ring.append((query_embedding, response_cache_key))
    while len(_semantic_cache_ring) > _SEMANTIC_CACHE_SIZE:
        _semantic_cache_ring.pop(0)


def _get_collection():
    global _collection
    if _collection is None:
        _collection = get_database().get_collection("docs")
    return _collection


# ── Text chunking ────────────────────────────────────────────────

def chunk_text(text: str, chunk_size: int = 1000, overlap: int = 150) -> List[str]:
    if not text:
        return []
    cleaned = re.sub(r"\s+", " ", text).strip()
    if len(cleaned) <= chunk_size:
        return [cleaned]
    chunks, start = [], 0
    while start < len(cleaned):
        end = min(len(cleaned), start + chunk_size)
        chunk = cleaned[start:end]
        if end < len(cleaned):
            last_space = chunk.rfind(" ")
            if last_space > chunk_size * 0.6:
                chunk = chunk[:last_space]
                end = start + last_space
        chunks.append(chunk.strip())
        if end >= len(cleaned):
            break
        start = max(end - overlap, start + 1)
    return chunks


# ── Document ingestion ───────────────────────────────────────────

async def add_document(text: str, metadata: Dict[str, Any], doc_id: str):
    chunks = chunk_text(text)
    if not chunks:
        return
    embeddings = await embedding_service.get_bulk_embeddings(chunks)
    await asyncio.to_thread(_get_collection().delete_many, {"metadata.source_doc_id": doc_id})
    total_chunks = len(chunks)
    operations = []
    for index, (chunk, emb) in enumerate(zip(chunks, embeddings)):
        enriched = {
            "source_doc_id": doc_id,
            "chunk_index": index,
            "total_chunks": total_chunks,
            "title": metadata.get("title") or metadata.get("source") or doc_id,
            "source": metadata.get("source") or metadata.get("title") or doc_id,
            "tags": metadata.get("tags", []),
            **metadata,
        }
        operations.append({
            "filter": {"_id": f"{doc_id}:{index}"},
            "update": {"$set": {"text": chunk, "metadata": enriched, "embedding": emb}},
            "upsert": True,
        })

    def _write():
        from pymongo import UpdateOne
        _get_collection().bulk_write(
            [UpdateOne(op["filter"], op["update"], upsert=op["upsert"]) for op in operations],
            ordered=False,
        )

    await asyncio.to_thread(_write)


# ── BM25 scoring ─────────────────────────────────────────────────

def _bm25_score(text: str, query_terms: List[str], metadata: Dict[str, Any],
                avg_doc_len: float = 500.0, corpus_size: int = 100) -> float:
    haystack = f"{text} {(metadata or {}).get('title', '')} {' '.join((metadata or {}).get('tags', []))}".lower()
    doc_len = len(haystack.split())
    if not query_terms or doc_len == 0:
        return 0.0
    score = 0.0
    for term in query_terms:
        tf = haystack.split().count(term) + haystack.count(term) * 0.5
        idf = math.log(1 + (corpus_size - 1 + 0.5) / (1 + 0.5))
        if len(term) > 5:
            idf *= 1.3
        numerator = tf * (_BM25_K1 + 1)
        denominator = tf + _BM25_K1 * (1 - _BM25_B + _BM25_B * doc_len / max(avg_doc_len, 1))
        score += idf * (numerator / max(denominator, 0.001))
    return min(1.0, score / max(len(query_terms) * 3, 1))


def _metadata_boost(metadata: Dict[str, Any], query_terms: List[str]) -> float:
    if not metadata:
        return 0.0
    source = str(metadata.get("source", "")).lower()
    title = str(metadata.get("title", "")).lower()
    tags = " ".join(metadata.get("tags", [])).lower()
    boost = 0.0
    for term in query_terms:
        if term in title:
            boost += 0.08
        if term in tags:
            boost += 0.05
        if term in source:
            boost += 0.03
    return min(boost, 0.2)


# ── Search ───────────────────────────────────────────────────────

async def _vector_search(query: str, n_results: int) -> List[Dict[str, Any]]:
    query_embedding = await embedding_service.get_embeddings(query)

    def _run():
        pipeline = [
            {"$vectorSearch": {
                "index": "vector_index",
                "path": "embedding",
                "queryVector": query_embedding,
                "numCandidates": max(50, n_results * 10),
                "limit": max(8, n_results * 2),
            }},
            {"$project": {"text": 1, "metadata": 1, "vectorScore": {"$meta": "vectorSearchScore"}}},
        ]
        return list(_get_collection().aggregate(pipeline))

    try:
        return await asyncio.to_thread(_run)
    except Exception as exc:
        print(f"[VectorDB] Vector search unavailable: {exc}")
        return []


async def _keyword_search(query: str, n_results: int) -> List[Dict[str, Any]]:
    query_terms = [t for t in re.findall(r"\w+", query.lower()) if len(t) > 2]
    regex_pattern = "|".join(re.escape(t) for t in query_terms) or re.escape(query)

    def _run():
        return list(_get_collection().find(
            {"text": {"$regex": regex_pattern, "$options": "i"}},
            {"text": 1, "metadata": 1},
        ).limit(max(15, n_results * 4)))

    results = await asyncio.to_thread(_run)
    for r in results:
        r["keywordScore"] = _bm25_score(r.get("text", ""), query_terms, r.get("metadata", {}),
                                        corpus_size=max(len(results), 10))
    return [r for r in results if r.get("keywordScore", 0) > 0]


def _rerank(query: str, vector_results: List[Dict], keyword_results: List[Dict], limit: int) -> List[Dict]:
    query_terms = [t for t in re.findall(r"\w+", query.lower()) if len(t) > 2]
    merged: Dict[str, Dict] = {}
    for r in vector_results:
        doc_id = str(r.get("_id"))
        merged[doc_id] = {**r, "vectorScore": max(0.0, min(1.0, float(r.get("vectorScore", 0)))), "keywordScore": 0.0}
    for r in keyword_results:
        doc_id = str(r.get("_id"))
        existing = merged.get(doc_id, {**r, "vectorScore": 0.0, "keywordScore": 0.0})
        existing["keywordScore"] = max(existing.get("keywordScore", 0.0), r.get("keywordScore", 0.0))
        existing.setdefault("text", r.get("text"))
        existing.setdefault("metadata", r.get("metadata", {}))
        merged[doc_id] = existing

    ranked = []
    for r in merged.values():
        meta = r.get("metadata", {}) or {}
        kw = r.get("keywordScore", 0.0) or _bm25_score(r.get("text", ""), query_terms, meta, corpus_size=max(len(merged), 10))
        combined = r.get("vectorScore", 0.0) * 0.65 + kw * 0.25 + _metadata_boost(meta, query_terms)
        r["keywordScore"] = kw
        r["combinedScore"] = round(combined, 5)
        ranked.append(r)

    ranked.sort(key=lambda x: x.get("combinedScore", 0), reverse=True)
    filtered = [r for r in ranked if r.get("combinedScore", 0) >= MIN_RELEVANCE_SCORE]
    if not filtered and ranked:
        filtered = ranked[:1]
    return filtered[:limit]


def _budget_context(results: List[Dict], char_budget: int = CONTEXT_CHAR_BUDGET) -> List[Dict]:
    selected, used = [], 0
    for r in results:
        chunk_len = len(r.get("text", "")) + 50
        if used + chunk_len > char_budget and selected:
            break
        selected.append(r)
        used += chunk_len
    return selected


# ── Public API ───────────────────────────────────────────────────

async def retrieve_documents(query: str, n_results: int = 5) -> List[Dict[str, Any]]:
    key = build_cache_key("retrieval", normalize_query(query), n_results)
    cached = await get_json(key)
    if cached:
        return cached
    vector_results, keyword_results = await asyncio.gather(
        _vector_search(query, n_results),
        _keyword_search(query, n_results),
    )
    ranked = _rerank(query, vector_results, keyword_results, n_results * 2)
    budgeted = _budget_context(ranked)
    await set_json(key, budgeted, ttl_seconds=300)
    return budgeted


def _format_context(results: List[Dict]) -> str:
    if not results:
        return "No relevant documents found."
    blocks = []
    for item in results:
        meta = item.get("metadata", {}) or {}
        title = meta.get("title") or meta.get("source") or "Document"
        source = meta.get("source") or "knowledge-base"
        blocks.append(f"[{title} | {source}]\n{item.get('text', '')}")
    return "\n---\n".join(blocks)


async def query_vector_db(query: str, n_results: int = 5) -> str:
    results = await retrieve_documents(query, n_results=n_results)
    return _format_context(results)


async def query_vector_db_with_semantic_cache(
    query: str,
    n_results: int = 5,
    response_cache_key: Optional[str] = None,
) -> Tuple[str, Optional[str]]:
    query_embedding = await embedding_service.get_embeddings(query)
    if response_cache_key:
        cached_response = await _semantic_cache_lookup(query_embedding)
        if cached_response:
            return "", cached_response
    context = await query_vector_db(query, n_results=n_results)
    if response_cache_key:
        _semantic_cache_store(query_embedding, response_cache_key)
    return context, None


async def health() -> dict:
    try:
        count = await asyncio.to_thread(lambda: _get_collection().count_documents({}))
        return {"status": "ok", "document_count": count, "semantic_cache_entries": len(_semantic_cache_ring)}
    except Exception as exc:
        return {"status": "error", "error": str(exc)}
