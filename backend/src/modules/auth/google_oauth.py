"""Google OAuth start, token exchange, and userinfo.

OAuth ``state`` lives in a process-local dict with a 10-minute TTL and is
single-use. That is enough for one API process on Day 7. It is not shared
across workers and it is dropped when the process restarts. Do not log the
client secret, authorization code, or tokens.
"""

from __future__ import annotations

import logging
import secrets
import time
from dataclasses import dataclass
from threading import Lock
from urllib.parse import urlencode

import httpx
from fastapi import HTTPException, status

from config.settings import get_settings

logger = logging.getLogger(__name__)

GOOGLE_AUTHORIZE_URL = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
GOOGLE_USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo"
OAUTH_SCOPE = "openid email profile"
STATE_TTL_SECONDS = 600
_HTTP_TIMEOUT_SECONDS = 15.0

NOT_CONFIGURED_DETAIL = "Google sign-in is not configured"
SIGN_IN_FAILED_DETAIL = "Could not complete Google sign-in"

_states: dict[str, float] = {}
_lock = Lock()


@dataclass(frozen=True)
class GoogleProfile:
    sub: str
    email: str
    email_verified: bool | None
    full_name: str | None
    avatar_url: str | None


def _clean(value: str | None) -> str | None:
    if value is None:
        return None
    text = value.strip()
    return text or None


def google_oauth_configured() -> bool:
    settings = get_settings()
    return all(
        (
            _clean(settings.google_client_id),
            _clean(settings.google_client_secret),
            _clean(settings.google_redirect_uri),
        )
    )


def clear_oauth_states() -> None:
    with _lock:
        _states.clear()


def issue_oauth_state() -> str:
    state = secrets.token_urlsafe(32)
    now = time.time()
    with _lock:
        expired = [key for key, expires_at in _states.items() if expires_at <= now]
        for key in expired:
            del _states[key]
        _states[state] = now + STATE_TTL_SECONDS
    return state


def consume_oauth_state(state: str | None) -> bool:
    if not state:
        return False
    now = time.time()
    with _lock:
        expires_at = _states.pop(state, None)
    if expires_at is None:
        return False
    return expires_at > now


def build_google_authorize_url(state: str) -> str:
    if not google_oauth_configured():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=NOT_CONFIGURED_DETAIL,
        )
    settings = get_settings()
    query = urlencode(
        {
            "client_id": _clean(settings.google_client_id),
            "redirect_uri": _clean(settings.google_redirect_uri),
            "response_type": "code",
            "scope": OAUTH_SCOPE,
            "state": state,
            "access_type": "online",
            "prompt": "select_account",
        }
    )
    return f"{GOOGLE_AUTHORIZE_URL}?{query}"


def frontend_callback_url(access_token: str, refresh_token: str) -> str:
    origin = get_settings().frontend_origin.rstrip("/")
    query = urlencode(
        {
            "access_token": access_token,
            "refresh_token": refresh_token,
        }
    )
    return f"{origin}/auth/callback?{query}"


def _fail_sign_in(exc: Exception | None = None, *, status_code: int | None = None) -> None:
    if status_code is None:
        logger.warning(
            "Google sign-in request failed (%s)",
            type(exc).__name__ if exc is not None else "error",
        )
    else:
        logger.warning("Google sign-in endpoint returned HTTP %s", status_code)
    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail=SIGN_IN_FAILED_DETAIL,
    )


def exchange_code_for_tokens(code: str) -> str:
    if not google_oauth_configured():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=NOT_CONFIGURED_DETAIL,
        )
    settings = get_settings()
    payload = {
        "code": code,
        "client_id": _clean(settings.google_client_id),
        "client_secret": _clean(settings.google_client_secret),
        "redirect_uri": _clean(settings.google_redirect_uri),
        "grant_type": "authorization_code",
    }
    try:
        with httpx.Client(timeout=_HTTP_TIMEOUT_SECONDS) as client:
            response = client.post(GOOGLE_TOKEN_URL, data=payload)
    except httpx.HTTPError as exc:
        _fail_sign_in(exc)
    if response.status_code != 200:
        _fail_sign_in(status_code=response.status_code)
    try:
        body = response.json()
    except ValueError as exc:
        _fail_sign_in(exc)
    token = body.get("access_token") if isinstance(body, dict) else None
    if not isinstance(token, str) or not token:
        _fail_sign_in()
    return token


def _email_verified(value: object) -> bool | None:
    if isinstance(value, bool):
        return value
    if isinstance(value, str):
        lowered = value.strip().lower()
        if lowered == "true":
            return True
        if lowered == "false":
            return False
    return None


def fetch_google_profile(access_token: str) -> GoogleProfile:
    try:
        with httpx.Client(timeout=_HTTP_TIMEOUT_SECONDS) as client:
            response = client.get(
                GOOGLE_USERINFO_URL,
                headers={"Authorization": f"Bearer {access_token}"},
            )
    except httpx.HTTPError as exc:
        _fail_sign_in(exc)
    if response.status_code != 200:
        _fail_sign_in(status_code=response.status_code)
    try:
        body = response.json()
    except ValueError as exc:
        _fail_sign_in(exc)
    if not isinstance(body, dict):
        _fail_sign_in()

    sub = body.get("sub")
    email = body.get("email")
    if not isinstance(sub, str) or not sub.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Google account did not provide an id",
        )
    if not isinstance(email, str) or "@" not in email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Google account did not provide an email",
        )
    name = body.get("name")
    picture = body.get("picture")
    verified = body.get("email_verified")
    return GoogleProfile(
        sub=sub.strip(),
        email=email.strip().lower(),
        email_verified=_email_verified(verified) if "email_verified" in body else None,
        full_name=name.strip() if isinstance(name, str) and name.strip() else None,
        avatar_url=picture.strip() if isinstance(picture, str) and picture.strip() else None,
    )
