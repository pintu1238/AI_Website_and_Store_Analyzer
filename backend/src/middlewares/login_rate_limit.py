import time
from collections import defaultdict, deque
from threading import Lock

from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse

from constants.auth import LOGIN_RATE_LIMIT_MAX_ATTEMPTS, LOGIN_RATE_LIMIT_WINDOW_SECONDS

_attempts: dict[str, deque[float]] = defaultdict(deque)
_lock = Lock()


def _client_key(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    if request.client is not None:
        return request.client.host
    return "unknown"


def record_login_attempt(client_key: str, success: bool) -> None:
    now = time.monotonic()
    with _lock:
        bucket = _attempts[client_key]
        while bucket and now - bucket[0] > LOGIN_RATE_LIMIT_WINDOW_SECONDS:
            bucket.popleft()
        if success:
            bucket.clear()
        else:
            bucket.append(now)


def clear_login_attempts(client_key: str) -> None:
    with _lock:
        _attempts[client_key].clear()


def is_login_rate_limited(client_key: str) -> bool:
    now = time.monotonic()
    with _lock:
        bucket = _attempts[client_key]
        while bucket and now - bucket[0] > LOGIN_RATE_LIMIT_WINDOW_SECONDS:
            bucket.popleft()
        return len(bucket) >= LOGIN_RATE_LIMIT_MAX_ATTEMPTS


class LoginRateLimitMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        if request.url.path == "/auth/login" and request.method == "POST":
            client_key = _client_key(request)
            if is_login_rate_limited(client_key):
                origin = request.headers.get("origin")
                headers = {}
                if origin in {"http://localhost:3000", "http://127.0.0.1:3000"}:
                    headers["Access-Control-Allow-Origin"] = origin
                    headers["Access-Control-Allow-Credentials"] = "true"
                    headers["Vary"] = "Origin"
                return JSONResponse(
                    status_code=429,
                    content={
                        "detail": "Too many login attempts. Try again later.",
                    },
                    headers=headers,
                )
        response: Response = await call_next(request)
        return response