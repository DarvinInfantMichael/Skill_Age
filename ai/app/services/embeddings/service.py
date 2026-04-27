"""
Embedding service: Azure OpenAI with local sentence-transformers fallback.
"""
import os
import time
from typing import List, Optional

from app.core.cache import build_cache_key, get_json, set_json
from app.core.config import settings

_local_model = None
_model_load_time: Optional[float] = None


def _normalize_azure_endpoint(endpoint: Optional[str]) -> Optional[str]:
    if not endpoint:
        return None
    if "/openai/v1/" in endpoint:
        endpoint = endpoint.split("/openai/v1/")[0]
    if not endpoint.endswith("/"):
        endpoint += "/"
    return endpoint


def _get_azure_client():
    api_key = settings.AZURE_OPENAI_API_KEY
    endpoint = _normalize_azure_endpoint(settings.AZURE_OPENAI_ENDPOINT)
    deployment = settings.AZURE_OPENAI_EMBEDDING_DEPLOYMENT or settings.AZURE_OPENAI_EMBEDDING_MODEL
    if not api_key or not endpoint or not deployment:
        return None, None
    try:
        from openai import AsyncAzureOpenAI
        client = AsyncAzureOpenAI(
            api_key=api_key,
            api_version=settings.AZURE_OPENAI_API_VERSION,
            azure_endpoint=endpoint,
        )
        return client, deployment
    except Exception as exc:
        print(f"[Embedding] Azure client init failed: {exc}")
        return None, None


def _get_local_model():
    global _local_model
    if _local_model is None:
        try:
            from sentence_transformers import SentenceTransformer
        except ImportError:
            raise RuntimeError(
                "sentence-transformers is not installed and no Azure embedding credentials are "
                "configured. Set AZURE_OPENAI_API_KEY / AZURE_OPENAI_EMBEDDING_DEPLOYMENT "
                "or install sentence-transformers."
            )
        _local_model = SentenceTransformer(settings.EMBEDDING_MODEL)
    return _local_model


def eagerly_load_local_model() -> None:
    """Pre-load the local model at startup to eliminate cold-start latency."""
    global _model_load_time
    start = time.perf_counter()
    try:
        _get_local_model()
        _model_load_time = time.perf_counter() - start
        print(f"[Embedding] ✅ Local model pre-loaded in {_model_load_time:.2f}s")
    except Exception as exc:
        _model_load_time = -1
        print(f"[Embedding] ⚠️ Local model pre-load failed (will try Azure at runtime): {exc}")


def get_model_status() -> dict:
    client, deployment = _get_azure_client()
    return {
        "local_model_loaded": _local_model is not None,
        "local_model_load_time_seconds": round(_model_load_time, 3) if _model_load_time and _model_load_time > 0 else None,
        "azure_configured": client is not None,
        "azure_deployment": deployment,
    }


async def _azure_embeddings(texts: List[str]) -> Optional[List[List[float]]]:
    client, deployment = _get_azure_client()
    if not client:
        return None
    try:
        response = await client.embeddings.create(model=deployment, input=texts)
        return [item.embedding for item in response.data]
    except Exception as exc:
        print(f"[Embedding] Azure request failed, falling back to local: {exc}")
        return None


def _cache_key_for(text) -> str:
    model_id = (
        settings.AZURE_OPENAI_EMBEDDING_DEPLOYMENT
        or settings.AZURE_OPENAI_EMBEDDING_MODEL
        or settings.EMBEDDING_MODEL
    )
    return build_cache_key("embedding-single", model_id, text)


async def get_embeddings(text: str) -> List[float]:
    """Generate embeddings for a single string."""
    key = _cache_key_for(text)
    cached = await get_json(key)
    if cached:
        return cached

    azure = await _azure_embeddings([text])
    if azure:
        await set_json(key, azure[0], ttl_seconds=86400)
        return azure[0]

    model = _get_local_model()
    embedding = model.encode(text).tolist()
    await set_json(key, embedding, ttl_seconds=86400)
    return embedding


async def get_bulk_embeddings(texts: List[str]) -> List[List[float]]:
    """Generate embeddings for multiple strings efficiently."""
    model_id = (
        settings.AZURE_OPENAI_EMBEDDING_DEPLOYMENT
        or settings.AZURE_OPENAI_EMBEDDING_MODEL
        or settings.EMBEDDING_MODEL
    )
    key = build_cache_key("embedding-bulk", model_id, texts)
    cached = await get_json(key)
    if cached:
        return cached

    azure = await _azure_embeddings(texts)
    if azure:
        await set_json(key, azure, ttl_seconds=86400)
        return azure

    model = _get_local_model()
    embeddings = model.encode(texts).tolist()
    await set_json(key, embeddings, ttl_seconds=86400)
    return embeddings
