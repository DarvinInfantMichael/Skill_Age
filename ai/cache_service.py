import hashlib
import json
import os
import time
from collections import OrderedDict
from typing import Any, Optional

# ── Bounded LRU in-memory cache ──────────────────────────────────
# Max entries prevents unbounded memory growth that would OOM in production.
_MAX_MEMORY_ENTRIES = int(os.getenv("CACHE_MAX_MEMORY_ENTRIES", "500"))
_memory_cache: OrderedDict[str, tuple[float, str]] = OrderedDict()
_last_prune_time: float = 0.0
_PRUNE_INTERVAL_SECONDS = 60  # prune expired entries at most once per minute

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


def _prune_expired_entries() -> None:
    """Remove expired entries from the in-memory cache to reclaim memory."""
    global _last_prune_time
    now = time.time()
    if now - _last_prune_time < _PRUNE_INTERVAL_SECONDS:
        return
    _last_prune_time = now

    expired_keys = [k for k, (expires_at, _) in _memory_cache.items() if expires_at < now]
    for k in expired_keys:
        _memory_cache.pop(k, None)


def _evict_lru() -> None:
    """Evict oldest entries if cache exceeds max size (LRU policy)."""
    while len(_memory_cache) > _MAX_MEMORY_ENTRIES:
        _memory_cache.popitem(last=False)  # remove oldest


async def get_json(key: str) -> Optional[Any]:
    redis_client = await _get_redis_client()
    if redis_client:
        try:
            raw_value = await redis_client.get(key)
            if raw_value:
                return json.loads(raw_value)
            return None
        except Exception as exc:
            print(f"[Cache] Redis GET error, falling back to memory: {exc}")

    # In-memory fallback
    _prune_expired_entries()

    cached = _memory_cache.get(key)
    if not cached:
        return None

    expires_at, raw_value = cached
    if expires_at < time.time():
        _memory_cache.pop(key, None)
        return None

    # Move to end (most recently used)
    _memory_cache.move_to_end(key)
    return json.loads(raw_value)


async def set_json(key: str, value: Any, ttl_seconds: int = 300) -> None:
    serialized = json.dumps(value, default=str)
    redis_client = await _get_redis_client()
    if redis_client:
        try:
            await redis_client.set(key, serialized, ex=ttl_seconds)
            return
        except Exception as exc:
            print(f"[Cache] Redis SET error, falling back to memory: {exc}")

    _memory_cache[key] = (time.time() + ttl_seconds, serialized)
    _memory_cache.move_to_end(key)
    _evict_lru()


async def health() -> dict[str, Any]:
    redis_client = await _get_redis_client()
    return {
        "enabled": _redis_enabled(),
        "provider": "redis" if redis_client else "memory",
        "memory_entries": len(_memory_cache),
        "memory_max": _MAX_MEMORY_ENTRIES,
    }