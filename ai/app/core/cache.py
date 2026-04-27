"""
Cache layer: Redis with in-memory LRU fallback.
"""
import hashlib
import json
import re
import time
from collections import OrderedDict
from typing import Any, Optional

from app.core.config import settings

_MAX_MEMORY_ENTRIES = settings.CACHE_MAX_MEMORY_ENTRIES
_memory_cache: OrderedDict[str, tuple[float, str]] = OrderedDict()
_last_prune_time: float = 0.0
_PRUNE_INTERVAL_SECONDS = 60

_redis_client = None

_PUNCT_RE = re.compile(r"[^\w\s]", re.UNICODE)
_SPACES_RE = re.compile(r"\s+")


def normalize_query(query: str) -> str:
    """Normalize a query string for stable cache keys."""
    if not query:
        return ""
    q = query.lower().strip()
    q = _PUNCT_RE.sub("", q)
    q = _SPACES_RE.sub(" ", q).strip()
    return q


def _redis_enabled() -> bool:
    return bool(settings.REDIS_URL) and not settings.REDIS_DISABLED


async def _get_redis_client():
    global _redis_client
    if _redis_client is not None:
        return _redis_client
    if not _redis_enabled():
        return None
    try:
        from redis.asyncio import from_url
        _redis_client = from_url(settings.REDIS_URL, decode_responses=True)
        await _redis_client.ping()
        return _redis_client
    except Exception as exc:
        print(f"[Cache] Redis unavailable, falling back to in-memory: {exc}")
        _redis_client = None
        return None


def build_cache_key(prefix: str, *parts: Any) -> str:
    payload = json.dumps(parts, sort_keys=True, default=str)
    digest = hashlib.sha256(payload.encode("utf-8")).hexdigest()
    return f"{prefix}:{digest}"


def _prune_expired_entries() -> None:
    global _last_prune_time
    now = time.time()
    if now - _last_prune_time < _PRUNE_INTERVAL_SECONDS:
        return
    _last_prune_time = now
    expired = [k for k, (exp, _) in _memory_cache.items() if exp < now]
    for k in expired:
        _memory_cache.pop(k, None)


def _evict_lru() -> None:
    while len(_memory_cache) > _MAX_MEMORY_ENTRIES:
        _memory_cache.popitem(last=False)


async def get_json(key: str) -> Optional[Any]:
    redis = await _get_redis_client()
    if redis:
        try:
            raw = await redis.get(key)
            if raw:
                return json.loads(raw)
            return None
        except Exception as exc:
            print(f"[Cache] Redis GET error: {exc}")

    _prune_expired_entries()
    cached = _memory_cache.get(key)
    if not cached:
        return None
    expires_at, raw = cached
    if expires_at < time.time():
        _memory_cache.pop(key, None)
        return None
    _memory_cache.move_to_end(key)
    return json.loads(raw)


async def set_json(key: str, value: Any, ttl_seconds: int = 300) -> None:
    serialized = json.dumps(value, default=str)
    redis = await _get_redis_client()
    if redis:
        try:
            await redis.set(key, serialized, ex=ttl_seconds)
            return
        except Exception as exc:
            print(f"[Cache] Redis SET error: {exc}")

    _memory_cache[key] = (time.time() + ttl_seconds, serialized)
    _memory_cache.move_to_end(key)
    _evict_lru()


async def health() -> dict[str, Any]:
    redis = await _get_redis_client()
    return {
        "enabled": _redis_enabled(),
        "provider": "redis" if redis else "memory",
        "memory_entries": len(_memory_cache),
        "memory_max": _MAX_MEMORY_ENTRIES,
    }
