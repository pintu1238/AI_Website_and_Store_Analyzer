"""In-memory IP limiter for POST /auth/forgot-password.

Separate from the login bucket so reset requests do not lock out sign-in.
"""

import time
from collections import defaultdict, deque
from threading import Lock

from constants.auth import LOGIN_RATE_LIMIT_MAX_ATTEMPTS, LOGIN_RATE_LIMIT_WINDOW_SECONDS

_attempts: dict[str, deque[float]] = defaultdict(deque)
_lock = Lock()


def _prune(bucket: deque[float], now: float) -> None:
    while bucket and now - bucket[0] > LOGIN_RATE_LIMIT_WINDOW_SECONDS:
        bucket.popleft()


def record_forgot_password_attempt(client_key: str) -> None:
    now = time.monotonic()
    with _lock:
        bucket = _attempts[client_key]
        _prune(bucket, now)
        bucket.append(now)


def is_forgot_password_rate_limited(client_key: str) -> bool:
    now = time.monotonic()
    with _lock:
        bucket = _attempts[client_key]
        _prune(bucket, now)
        return len(bucket) >= LOGIN_RATE_LIMIT_MAX_ATTEMPTS


def clear_forgot_password_attempts(client_key: str | None = None) -> None:
    with _lock:
        if client_key is None:
            _attempts.clear()
            return
        _attempts.pop(client_key, None)
