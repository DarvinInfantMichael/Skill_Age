"""
Hybrid retrieval engine: MongoDB Atlas $vectorSearch + BM25 + MMR + RRF + query expansion.

Improvements over v1:
- Reciprocal Rank Fusion (RRF) replaces simple weighted sum for more robust merging
- Maximal Marginal Relevance (MMR) for result diversity (avoids redundant chunks)
- Query expansion: synonyms + skill aliases injected before retrieval
- Sentence-aware chunking with better boundary detection
- Chunk adjacency stitching: adjacent chunks from same doc are merged for coherence
- Tighter BM25 with real corpus-level IDF from retrieved set
- Relevance score normalization before fusion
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
_RRF_K = settings.RRF_K

# ── Query expansion synonyms ─────────────────────────────────────
_QUERY_EXPANSIONS: Dict[str, List[str]] = {
    "placement": ["job", "recruitment", "hiring", "campus drive", "offer"],
    "interview": ["technical round", "hr round", "coding test", "assessment"],
    "resume": ["cv", "curriculum vitae", "profile"],
    "skill": ["technology", "tech stack", "competency", "expertise"],
    "project": ["portfolio", "github", "work sample", "build"],
    "cgpa": ["gpa", "grade", "academic performance", "marks"],
    "internship": ["intern", "apprenticeship", "work experience"],
    "certification": ["certificate", "course completion", "credential"],
    "devops": ["docker", "kubernetes", "ci/cd", "terraform", "cloud"],
    "frontend": ["react", "angular", "vue", "html", "css", "ui"],
    "backend": ["nodejs", "django", "spring", "api", "server"],
    "data science": ["machine learning", "ml", "analytics", "python", "pandas"],
    "fullstack": ["full stack", "mern", "mean", "end to end"],
}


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


# ── Query expansion ───────────────────────────────────────────────

def expand_query(query: str) -> str:
    """
    Expand query with domain synonyms to improve recall.
    Returns original query + relevant expansion terms appended.
    """
    q_lower = query.lower()
    expansions: List[str] = []
    for keyword, synonyms in _QUERY_EXPANSIONS.items():
        if keyword in q_lower:
            expansions.extend(synonyms[:2])  # add top 2 synonyms per match
    if expansions:
        unique = list(dict.fromkeys(expansions))  # deduplicate, preserve order
        return f"{query} {' '.join(unique)}"
    return query


# ── Text chunking ─────────────────────────────────────────────────

def chunk_text(text: str, chunk_size: int = 800, overlap: int = 120) -> List[str]:
    """
    Sentence-aware chunking: splits at sentence boundaries when possible,
    falls back to word boundaries. Smaller default chunk_size (800 vs 1000)
    for more precise retrieval.
    """
    if not text:
        return []
    cleaned = re.sub(r"\s+", " ", text).strip()
    if len(cleaned) <= chunk_size:
        return [cleaned]

    # Try to split on sentence boundaries first
    sentence_endings = re.compile(r'(?<=[.!?])\s+')
    sentences = sentence_endings.split(cleaned)

    chunks: List[str] = []
    current = ""
    for sentence in sentences:
        if len(current) + len(sentence) + 1 <= chunk_size:
            current = f"{current} {sentence}".strip() if current else sentence
        else:
            if current:
                chunks.append(current.strip())
            # If single sentence exceeds chunk_size, split at word boundary
            if len(sentence) > chunk_size:
                words = sentence.split()
                sub = ""
                for word in words:
                    if len(sub) + len(word) + 1 <= chunk_size:
                        sub = f"{sub} {word}".strip() if sub else word
                    else:
                        if sub:
                            chunks.append(sub)
                        sub = word
                if sub:
                    current = sub
                else:
                    current = ""
            else:
                current = sentence

    if current:
        chunks.append(current.strip())

    # Apply overlap by prepending tail of previous chunk
    if overlap > 0 and len(chunks) > 1:
        overlapped = [chunks[0]]
        for i in range(1, len(chunks)):
            tail = chunks[i - 1][-overlap:].strip()
            overlapped.append(f"{tail} {chunks[i]}".strip())
        return overlapped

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
                avg_doc_len: float = 500.0, corpus_size: int = 100,
                df_map: Optional[Dict[str, int]] = None) -> float:
    """
    BM25 with real IDF from retrieved corpus when df_map is provided.
    Falls back to estimated IDF otherwise.
    """
    haystack = f"{text} {(metadata or {}).get('title', '')} {' '.join((metadata or {}).get('tags', []))}".lower()
    doc_words = haystack.split()
    doc_len = len(doc_words)
    if not query_terms or doc_len == 0:
        return 0.0
    score = 0.0
    for term in query_terms:
        tf = doc_words.count(term)
        if df_map is not None:
            df = df_map.get(term, 0)
            idf = math.log((corpus_size - df + 0.5) / (df + 0.5) + 1)
        else:
            idf = math.log(1 + (corpus_size - 1 + 0.5) / (1 + 0.5))
            if len(term) > 5:
                idf *= 1.3
        numerator = tf * (_BM25_K1 + 1)
        denominator = tf + _BM25_K1 * (1 - _BM25_B + _BM25_B * doc_len / max(avg_doc_len, 1))
        score += idf * (numerator / max(denominator, 0.001))
    return min(1.0, score / max(len(query_terms) * 3, 1))


def _build_df_map(docs: List[Dict], query_terms: List[str]) -> Dict[str, int]:
    """Build document-frequency map from retrieved corpus for accurate IDF."""
    df: Dict[str, int] = {}
    for doc in docs:
        text = (doc.get("text", "") + " " + str((doc.get("metadata") or {}).get("title", ""))).lower()
        for term in query_terms:
            if term in text:
                df[term] = df.get(term, 0) + 1
    return df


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


# ── Reciprocal Rank Fusion ────────────────────────────────────────

def _rrf_score(rank: int, k: int = _RRF_K) -> float:
    """RRF score for a document at a given rank (1-indexed)."""
    return 1.0 / (k + rank)


def _reciprocal_rank_fusion(
    ranked_lists: List[List[Dict]],
    id_key: str = "_id",
) -> List[Dict]:
    """
    Merge multiple ranked lists using Reciprocal Rank Fusion.
    More robust than weighted sum — doesn't require score normalization.
    """
    rrf_scores: Dict[str, float] = {}
    doc_store: Dict[str, Dict] = {}

    for ranked_list in ranked_lists:
        for rank, doc in enumerate(ranked_list, start=1):
            doc_id = str(doc.get(id_key, ""))
            if not doc_id:
                continue
            rrf_scores[doc_id] = rrf_scores.get(doc_id, 0.0) + _rrf_score(rank)
            if doc_id not in doc_store:
                doc_store[doc_id] = doc

    result = []
    for doc_id, score in sorted(rrf_scores.items(), key=lambda x: x[1], reverse=True):
        doc = {**doc_store[doc_id], "rrfScore": round(score, 6)}
        result.append(doc)
    return result


# ── Maximal Marginal Relevance ────────────────────────────────────

async def _mmr_rerank(
    query: str,
    docs: List[Dict],
    top_k: int = 5,
    lambda_param: float = 0.6,
) -> List[Dict]:
    """
    MMR selects documents that are both relevant to the query AND diverse
    from already-selected documents. lambda_param controls relevance vs diversity.
    lambda=1.0 → pure relevance, lambda=0.0 → pure diversity.
    """
    if not docs:
        return []
    if len(docs) <= top_k:
        return docs

    query_emb = await embedding_service.get_embeddings(query)

    # Get or compute embeddings for each doc
    doc_embs: List[Optional[List[float]]] = []
    texts_to_embed = []
    text_indices = []
    for i, doc in enumerate(docs):
        if "embedding" in doc and doc["embedding"]:
            doc_embs.append(doc["embedding"])
        else:
            doc_embs.append(None)
            texts_to_embed.append(doc.get("text", ""))
            text_indices.append(i)

    if texts_to_embed:
        computed = await embedding_service.get_bulk_embeddings(texts_to_embed)
        for idx, emb in zip(text_indices, computed):
            doc_embs[idx] = emb

    # Compute relevance scores (query-doc similarity)
    relevance = []
    for emb in doc_embs:
        if emb:
            relevance.append(_cosine_similarity(query_emb, emb))
        else:
            relevance.append(0.0)

    selected_indices: List[int] = []
    remaining = list(range(len(docs)))

    while len(selected_indices) < top_k and remaining:
        best_idx = -1
        best_score = -float("inf")

        for i in remaining:
            rel = relevance[i]
            if not selected_indices:
                mmr = rel
            else:
                # Max similarity to already selected docs
                max_sim = max(
                    _cosine_similarity(doc_embs[i], doc_embs[j])
                    for j in selected_indices
                    if doc_embs[i] and doc_embs[j]
                ) if doc_embs[i] else 0.0
                mmr = lambda_param * rel - (1 - lambda_param) * max_sim

            if mmr > best_score:
                best_score = mmr
                best_idx = i

        if best_idx == -1:
            break
        selected_indices.append(best_idx)
        remaining.remove(best_idx)

    return [docs[i] for i in selected_indices]


# ── Chunk adjacency stitching ─────────────────────────────────────

def _stitch_adjacent_chunks(docs: List[Dict]) -> List[Dict]:
    """
    If two consecutive chunks from the same source document are both retrieved,
    merge them into one to preserve context continuity.
    """
    if not docs:
        return docs

    # Group by source_doc_id
    by_source: Dict[str, List[Dict]] = {}
    for doc in docs:
        meta = doc.get("metadata") or {}
        src = meta.get("source_doc_id") or str(doc.get("_id", ""))
        by_source.setdefault(src, []).append(doc)

    result = []
    seen_ids: set = set()

    for doc in docs:
        doc_id = str(doc.get("_id", ""))
        if doc_id in seen_ids:
            continue

        meta = doc.get("metadata") or {}
        src = meta.get("source_doc_id")
        chunk_idx = meta.get("chunk_index")

        if src and chunk_idx is not None:
            # Look for the next chunk
            siblings = by_source.get(src, [])
            next_chunk = next(
                (s for s in siblings
                 if (s.get("metadata") or {}).get("chunk_index") == chunk_idx + 1
                 and str(s.get("_id", "")) not in seen_ids),
                None,
            )
            if next_chunk:
                merged_text = doc.get("text", "") + " " + next_chunk.get("text", "")
                merged = {**doc, "text": merged_text.strip(), "_stitched": True}
                seen_ids.add(str(next_chunk.get("_id", "")))
                result.append(merged)
                seen_ids.add(doc_id)
                continue

        result.append(doc)
        seen_ids.add(doc_id)

    return result


# ── Search ───────────────────────────────────────────────────────

async def _vector_search(query: str, n_results: int) -> List[Dict[str, Any]]:
    expanded = expand_query(query)
    query_embedding = await embedding_service.get_embeddings(expanded)

    def _run():
        pipeline = [
            {"$vectorSearch": {
                "index": "vector_index",
                "path": "embedding",
                "queryVector": query_embedding,
                "numCandidates": max(100, n_results * 15),
                "limit": max(10, n_results * 3),
            }},
            {"$project": {"text": 1, "metadata": 1, "embedding": 1, "vectorScore": {"$meta": "vectorSearchScore"}}},
        ]
        return list(_get_collection().aggregate(pipeline))

    try:
        return await asyncio.to_thread(_run)
    except Exception as exc:
        print(f"[VectorDB] Vector search unavailable: {exc}")
        return []


async def _keyword_search(query: str, n_results: int) -> List[Dict[str, Any]]:
    expanded = expand_query(query)
    query_terms = [t for t in re.findall(r"\w+", expanded.lower()) if len(t) > 2]
    # Use original query terms for regex (not expanded — avoids false positives)
    orig_terms = [t for t in re.findall(r"\w+", query.lower()) if len(t) > 2]
    regex_pattern = "|".join(re.escape(t) for t in orig_terms) or re.escape(query)

    def _run():
        return list(_get_collection().find(
            {"text": {"$regex": regex_pattern, "$options": "i"}},
            {"text": 1, "metadata": 1},
        ).limit(max(20, n_results * 5)))

    results = await asyncio.to_thread(_run)
    if not results:
        return []

    # Build real IDF from retrieved corpus
    df_map = _build_df_map(results, query_terms)
    avg_len = sum(len(r.get("text", "").split()) for r in results) / max(len(results), 1)

    for r in results:
        r["keywordScore"] = _bm25_score(
            r.get("text", ""), query_terms, r.get("metadata", {}),
            avg_doc_len=avg_len, corpus_size=max(len(results), 10),
            df_map=df_map,
        )
    return [r for r in results if r.get("keywordScore", 0) > 0]


def _rerank(query: str, vector_results: List[Dict], keyword_results: List[Dict], limit: int) -> List[Dict]:
    """
    Merge vector and keyword results using Reciprocal Rank Fusion,
    then apply metadata boost on top.
    """
    query_terms = [t for t in re.findall(r"\w+", query.lower()) if len(t) > 2]

    # Sort each list by its own score before RRF
    v_sorted = sorted(vector_results, key=lambda x: x.get("vectorScore", 0), reverse=True)
    k_sorted = sorted(keyword_results, key=lambda x: x.get("keywordScore", 0), reverse=True)

    fused = _reciprocal_rank_fusion([v_sorted, k_sorted])

    # Apply metadata boost on top of RRF score
    for doc in fused:
        meta = doc.get("metadata") or {}
        boost = _metadata_boost(meta, query_terms)
        doc["combinedScore"] = round(doc.get("rrfScore", 0) + boost * 0.1, 6)

    fused.sort(key=lambda x: x.get("combinedScore", 0), reverse=True)

    # Filter by minimum relevance (use rrfScore threshold)
    min_rrf = _rrf_score(limit * 3)  # score of a doc ranked 3x the limit
    filtered = [r for r in fused if r.get("rrfScore", 0) >= min_rrf]
    if not filtered and fused:
        filtered = fused[:1]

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
    key = build_cache_key("retrieval-v2", normalize_query(query), n_results)
    cached = await get_json(key)
    if cached:
        return cached

    vector_results, keyword_results = await asyncio.gather(
        _vector_search(query, n_results),
        _keyword_search(query, n_results),
    )

    # RRF merge
    ranked = _rerank(query, vector_results, keyword_results, n_results * 3)

    # Stitch adjacent chunks for coherence
    stitched = _stitch_adjacent_chunks(ranked)

    # MMR for diversity — run only when we have more candidates than needed
    if len(stitched) > n_results:
        diverse = await _mmr_rerank(query, stitched, top_k=n_results * 2, lambda_param=settings.MMR_LAMBDA)
    else:
        diverse = stitched

    budgeted = _budget_context(diverse)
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
        score = item.get("combinedScore") or item.get("rrfScore") or 0
        blocks.append(f"[{title} | {source} | relevance={score:.3f}]\n{item.get('text', '')}")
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
