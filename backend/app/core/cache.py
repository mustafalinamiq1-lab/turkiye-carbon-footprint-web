"""Redis-backed emission-factor cache and API rate limiter with in-memory fallback."""

from __future__ import annotations

import json
import time
from collections import defaultdict, deque
from typing import Any

from .config import settings

_redis_client: Any = None
_redis_checked = False
_memory_cache: dict[str, tuple[float, str]] = {}
_memory_buckets: dict[str, deque[float]] = defaultdict(deque)


def _get_redis() -> Any:
    global _redis_client, _redis_checked
    if _redis_checked:
        return _redis_client
    _redis_checked = True
    if not settings.redis_url:
        return None
    try:
        import redis  # type: ignore

        client = redis.Redis.from_url(settings.redis_url, decode_responses=True, socket_timeout=1.0)
        client.ping()
        _redis_client = client
    except Exception:
        _redis_client = None
    return _redis_client


def cache_backend_name() -> str:
    return "redis" if _get_redis() is not None else "in_memory"


def cache_get_json(key: str) -> Any | None:
    client = _get_redis()
    if client is not None:
        try:
            raw = client.get(key)
            return json.loads(raw) if raw else None
        except Exception:
            pass

    entry = _memory_cache.get(key)
    if entry is None:
        return None
    expires_at, raw = entry
    if time.monotonic() > expires_at:
        _memory_cache.pop(key, None)
        return None
    return json.loads(raw)


def cache_set_json(key: str, value: Any, ttl_seconds: int = 300) -> None:
    raw = json.dumps(value, ensure_ascii=False)
    client = _get_redis()
    if client is not None:
        try:
            client.setex(key, ttl_seconds, raw)
            return
        except Exception:
            pass
    _memory_cache[key] = (time.monotonic() + ttl_seconds, raw)


def check_rate_limit(client_key: str, limit_per_minute: int) -> bool:
    """Return True if request is allowed, False if rate limit exceeded."""
    client = _get_redis()
    if client is not None:
        try:
            rkey = f"rl:{client_key}:{int(time.time() // 60)}"
            count = client.incr(rkey)
            if count == 1:
                client.expire(rkey, 65)
            return int(count) <= limit_per_minute
        except Exception:
            pass

    now = time.monotonic()
    bucket = _memory_buckets[client_key]
    while bucket and now - bucket[0] > 60.0:
        bucket.popleft()
    if len(bucket) >= limit_per_minute:
        return False
    bucket.append(now)
    return True
