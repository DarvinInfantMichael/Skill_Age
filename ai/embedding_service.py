import os
from typing import List, Optional

from cache_service import build_cache_key, get_json, set_json

local_model = None


def _normalize_azure_endpoint(endpoint: Optional[str]) -> Optional[str]:
    if not endpoint:
        return None
    if "/openai/v1/" in endpoint:
        endpoint = endpoint.split("/openai/v1/")[0]
    if not endpoint.endswith("/"):
        endpoint += "/"
    return endpoint


def _get_azure_embedding_client():
    api_key = os.getenv("AZURE_OPENAI_API_KEY")
    endpoint = _normalize_azure_endpoint(os.getenv("AZURE_OPENAI_ENDPOINT"))
    deployment = os.getenv("AZURE_OPENAI_EMBEDDING_DEPLOYMENT") or os.getenv("AZURE_OPENAI_EMBEDDING_MODEL")
    if not api_key or not endpoint or not deployment:
        return None, None

    try:
        from openai import AsyncAzureOpenAI

        client = AsyncAzureOpenAI(
            api_key=api_key,
            api_version=os.getenv("AZURE_OPENAI_API_VERSION", "2024-02-15-preview"),
            azure_endpoint=endpoint,
        )
        return client, deployment
    except Exception as exc:
        print(f"[Embedding] Azure client init failed, falling back to local model: {exc}")
        return None, None


def _get_local_model():
    global local_model
    if local_model is None:
        try:
            from sentence_transformers import SentenceTransformer
        except ImportError:
            raise RuntimeError(
                "sentence-transformers is not installed and no Azure embedding credentials are "
                "configured. Either set AZURE_OPENAI_API_KEY / AZURE_OPENAI_EMBEDDING_DEPLOYMENT "
                "or install sentence-transformers manually."
            )
        model_name = os.getenv("EMBEDDING_MODEL", "all-MiniLM-L6-v2")
        local_model = SentenceTransformer(model_name)
    return local_model


async def _get_azure_embeddings(texts: List[str]) -> Optional[List[List[float]]]:
    client, deployment = _get_azure_embedding_client()
    if not client:
        return None

    try:
        response = await client.embeddings.create(
            model=deployment,
            input=texts,
        )
        return [item.embedding for item in response.data]
    except Exception as exc:
        print(f"[Embedding] Azure embedding request failed, falling back to local model: {exc}")
        return None


async def get_embeddings(text: str) -> List[float]:
    """Generate embeddings for a single string."""
    cache_key = build_cache_key("embedding-single", os.getenv("AZURE_OPENAI_EMBEDDING_DEPLOYMENT") or os.getenv("AZURE_OPENAI_EMBEDDING_MODEL") or os.getenv("EMBEDDING_MODEL", "all-MiniLM-L6-v2"), text)
    cached = await get_json(cache_key)
    if cached:
        return cached

    azure_embeddings = await _get_azure_embeddings([text])
    if azure_embeddings:
        await set_json(cache_key, azure_embeddings[0], ttl_seconds=86400)
        return azure_embeddings[0]

    model = _get_local_model()
    embedding = model.encode(text).tolist()
    await set_json(cache_key, embedding, ttl_seconds=86400)
    return embedding


async def get_bulk_embeddings(texts: List[str]) -> List[List[float]]:
    """Generate embeddings for multiple strings efficiently."""
    cache_key = build_cache_key("embedding-bulk", os.getenv("AZURE_OPENAI_EMBEDDING_DEPLOYMENT") or os.getenv("AZURE_OPENAI_EMBEDDING_MODEL") or os.getenv("EMBEDDING_MODEL", "all-MiniLM-L6-v2"), texts)
    cached = await get_json(cache_key)
    if cached:
        return cached

    azure_embeddings = await _get_azure_embeddings(texts)
    if azure_embeddings:
        await set_json(cache_key, azure_embeddings, ttl_seconds=86400)
        return azure_embeddings

    model = _get_local_model()
    embeddings = model.encode(texts).tolist()
    await set_json(cache_key, embeddings, ttl_seconds=86400)
    return embeddings
