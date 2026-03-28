import hashlib
import json
import os
import time
from typing import Any, Optional

_memory_cache: dict[str, tuple[float, str]] = {}
_redis_client = None


def _redis_enabled() -> bool:
    return bool(os.getenv("REDIS_URL")) and os.getenv("REDIS_DISABLED", "0") != "1"


async def _get_redis_client():
    global _redis_client
    if _redis_client is not None:
        return _redis_client
    if not _redis_enabled():
        return None

    try:
        from redis.asyncio import from_url

        _redis_client = from_url(os.getenv("REDIS_URL"), decode_responses=True)
        await _redis_client.ping()
        return _redis_client
    except Exception as exc:
        print(f"[Cache] Redis unavailable, falling back to in-memory cache: {exc}")
        _redis_client = None
        return None


def build_cache_key(prefix: str, *parts: Any) -> str:
    payload = json.dumps(parts, sort_keys=True, default=str)
    digest = hashlib.sha256(payload.encode("utf-8")).hexdigest()
    return f"{prefix}:{digest}"


async def get_json(key: str) -> Optional[Any]:
    redis_client = await _get_redis_client()
    if redis_client:
        raw_value = await redis_client.get(key)
        return json.loads(raw_value) if raw_value else None

    cached = _memory_cache.get(key)
    if not cached:
        return None

    expires_at, raw_value = cached
    if expires_at < time.time():
        _memory_cache.pop(key, None)
        return None
    return json.loads(raw_value)


async def set_json(key: str, value: Any, ttl_seconds: int = 300) -> None:
    serialized = json.dumps(value, default=str)
    redis_client = await _get_redis_client()
    if redis_client:
        await redis_client.set(key, serialized, ex=ttl_seconds)
        return

    _memory_cache[key] = (time.time() + ttl_seconds, serialized)


async def health() -> dict[str, Any]:
    redis_client = await _get_redis_client()
    return {
        "enabled": _redis_enabled(),
        "provider": "redis" if redis_client else "memory",
    }