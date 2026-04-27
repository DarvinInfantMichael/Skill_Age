import asyncio
import math
import re
from typing import Any, Dict, List

import embedding_service
from cache_service import build_cache_key, get_json, set_json
from mongo_service import get_database

# Minimum combined relevance score to include a document in context.
# Documents below this threshold are noise and hurt LLM response quality.
MIN_RELEVANCE_SCORE = float(__import__("os").getenv("RAG_MIN_RELEVANCE_SCORE", "0.55"))

_collection = None


def _get_collection():
    global _collection
    if _collection is None:
        _collection = get_database().get_collection("docs")
    return _collection


def chunk_text(text: str, chunk_size: int = 1000, overlap: int = 150) -> List[str]:
    if not text:
        return []
    cleaned = re.sub(r"\s+", " ", text).strip()
    if len(cleaned) <= chunk_size:
        return [cleaned]

    chunks = []
    start = 0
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


async def add_document(text: str, metadata: Dict[str, Any], doc_id: str):
    chunks = chunk_text(text)
    if not chunks:
        return

    embeddings = await embedding_service.get_bulk_embeddings(chunks)
    await asyncio.to_thread(_get_collection().delete_many, {"metadata.source_doc_id": doc_id})

    total_chunks = len(chunks)
    operations = []
    for index, (chunk, embedding) in enumerate(zip(chunks, embeddings)):
        enriched_metadata = {
            "source_doc_id": doc_id,
            "chunk_index": index,
            "total_chunks": total_chunks,
            "title": metadata.get("title") or metadata.get("source") or doc_id,
            "source": metadata.get("source") or metadata.get("title") or doc_id,
            "tags": metadata.get("tags", []),
            **metadata,
        }
        operations.append(
            {
                "filter": {"_id": f"{doc_id}:{index}"},
                "update": {
                    "$set": {
                        "text": chunk,
                        "metadata": enriched_metadata,
                        "embedding": embedding,
                    }
                },
                "upsert": True,
            }
        )

    def _write_bulk():
        from pymongo import UpdateOne

        _get_collection().bulk_write(
            [UpdateOne(item["filter"], item["update"], upsert=item["upsert"]) for item in operations],
            ordered=False,
        )

    await asyncio.to_thread(_write_bulk)


def _normalize_vector_score(score: float) -> float:
    if score is None:
        return 0.0
    return max(0.0, min(1.0, float(score)))


def _keyword_score(text: str, query_terms: List[str], metadata: Dict[str, Any]) -> float:
    haystack = f"{text} {(metadata or {}).get('title', '')} {' '.join((metadata or {}).get('tags', []))}".lower()
    if not query_terms:
        return 0.0
    matches = sum(haystack.count(term) for term in query_terms)
    if matches == 0:
        return 0.0
    return min(1.0, matches / max(len(query_terms), 1))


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


async def _vector_search(query: str, n_results: int) -> List[Dict[str, Any]]:
    query_embedding = await embedding_service.get_embeddings(query)

    def _run_search():
        pipeline = [
            {
                "$vectorSearch": {
                    "index": "vector_index",
                    "path": "embedding",
                    "queryVector": query_embedding,
                    "numCandidates": max(50, n_results * 10),
                    "limit": max(8, n_results * 2),
                }
            },
            {
                "$project": {
                    "text": 1,
                    "metadata": 1,
                    "vectorScore": {"$meta": "vectorSearchScore"},
                }
            },
        ]
        return list(_get_collection().aggregate(pipeline))

    try:
        return await asyncio.to_thread(_run_search)
    except Exception as exc:
        print(f"[VectorDB] Vector search unavailable: {exc}")
        return []


async def _keyword_search(query: str, n_results: int) -> List[Dict[str, Any]]:
    query_terms = [term for term in re.findall(r"\w+", query.lower()) if len(term) > 2]
    regex_pattern = "|".join(re.escape(term) for term in query_terms) or re.escape(query)

    def _run_search():
        return list(
            _get_collection().find(
                {"text": {"$regex": regex_pattern, "$options": "i"}},
                {"text": 1, "metadata": 1},
            ).limit(max(15, n_results * 4))
        )

    results = await asyncio.to_thread(_run_search)
    for result in results:
        result["keywordScore"] = _keyword_score(result.get("text", ""), query_terms, result.get("metadata", {}))
    return [result for result in results if result.get("keywordScore", 0) > 0]


def _rerank(query: str, vector_results: List[Dict[str, Any]], keyword_results: List[Dict[str, Any]], limit: int) -> List[Dict[str, Any]]:
    query_terms = [term for term in re.findall(r"\w+", query.lower()) if len(term) > 2]
    merged: Dict[str, Dict[str, Any]] = {}

    for result in vector_results:
        doc_id = str(result.get("_id"))
        merged[doc_id] = {
            **result,
            "vectorScore": _normalize_vector_score(result.get("vectorScore", 0)),
            "keywordScore": result.get("keywordScore", 0),
        }

    for result in keyword_results:
        doc_id = str(result.get("_id"))
        existing = merged.get(doc_id, {**result, "vectorScore": 0.0, "keywordScore": 0.0})
        existing["keywordScore"] = max(existing.get("keywordScore", 0.0), result.get("keywordScore", 0.0))
        existing.setdefault("text", result.get("text"))
        existing.setdefault("metadata", result.get("metadata", {}))
        merged[doc_id] = existing

    ranked = []
    for result in merged.values():
        metadata = result.get("metadata", {}) or {}
        keyword_score = result.get("keywordScore", _keyword_score(result.get("text", ""), query_terms, metadata))
        vector_score = result.get("vectorScore", 0.0)
        combined = vector_score * 0.65 + keyword_score * 0.25 + _metadata_boost(metadata, query_terms)
        result["keywordScore"] = keyword_score
        result["combinedScore"] = round(combined, 5)
        ranked.append(result)

    ranked.sort(key=lambda item: item.get("combinedScore", 0), reverse=True)

    # Filter out low-relevance results that would pollute LLM context
    filtered = [r for r in ranked if r.get("combinedScore", 0) >= MIN_RELEVANCE_SCORE]
    if not filtered and ranked:
        # If all results are below threshold, keep the single best one
        filtered = ranked[:1]

    return filtered[:limit]


async def retrieve_documents(query: str, n_results: int = 5) -> List[Dict[str, Any]]:
    cache_key = build_cache_key("retrieval", query, n_results)
    cached = await get_json(cache_key)
    if cached:
        return cached

    vector_results, keyword_results = await asyncio.gather(
        _vector_search(query, n_results),
        _keyword_search(query, n_results),
    )
    ranked = _rerank(query, vector_results, keyword_results, n_results)
    await set_json(cache_key, ranked, ttl_seconds=300)
    return ranked


def _format_context(results: List[Dict[str, Any]]) -> str:
    if not results:
        return "No relevant documents found."
    blocks = []
    for item in results:
        metadata = item.get("metadata", {}) or {}
        title = metadata.get("title") or metadata.get("source") or "Document"
        source = metadata.get("source") or "knowledge-base"
        blocks.append(f"[{title} | {source}]\n{item.get('text', '')}")
    return "\n---\n".join(blocks)


async def query_vector_db(query: str, n_results: int = 5) -> str:
    results = await retrieve_documents(query, n_results=n_results)
    return _format_context(results)


async def health() -> dict:
    """Check vector DB readiness."""
    try:
        count = await asyncio.to_thread(lambda: _get_collection().count_documents({}))
        return {"status": "ok", "document_count": count}
    except Exception as exc:
        return {"status": "error", "error": str(exc)}

