"""Per-user audit start rate limiting (Day 20)."""

from __future__ import annotations

import time
from collections import defaultdict, deque
from threading import Lock
from uuid import UUID

from config.settings import get_settings

_attempts: dict[str, deque[float]] = defaultdict(deque)
_lock = Lock()


def _key(user_id: UUID) -> str:
    return str(user_id)


def record_audit_start(user_id: UUID) -> None:
    settings = get_settings()
    now = time.monotonic()
    with _lock:
        bucket = _attempts[_key(user_id)]
        window = settings.audit_rate_limit_window_seconds
        while bucket and now - bucket[0] > window:
            bucket.popleft()
        bucket.append(now)


def is_audit_rate_limited(user_id: UUID) -> bool:
    settings = get_settings()
    now = time.monotonic()
    with _lock:
        bucket = _attempts[_key(user_id)]
        window = settings.audit_rate_limit_window_seconds
        while bucket and now - bucket[0] > window:
            bucket.popleft()
        return len(bucket) >= settings.audit_rate_limit_max
