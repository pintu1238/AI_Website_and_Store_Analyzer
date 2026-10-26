"""HTTP fetch with SSRF checks on every redirect hop (Day 12)."""

from __future__ import annotations

import re
from dataclasses import dataclass
from urllib.parse import urljoin

import httpx

from config.settings import get_settings
from constants.errors import (
    ERROR_SSRF_BLOCKED,
    ERROR_TIMEOUT,
    ERROR_TLS,
    ERROR_TOO_MANY_REDIRECTS,
    ERROR_HTTP,
    classify_http_status,
)
from utils.url_validation import UrlSecurityError, validate_public_url

DEFAULT_USER_AGENT = "AI-Website-Analyzer/0.1 (+local; audit-crawler)"
_TITLE_RE = re.compile(r"<title[^>]*>(.*?)</title>", re.IGNORECASE | re.DOTALL)


@dataclass
class FetchResult:
    requested_url: str
    final_url: str
    normalized_url: str
    status_code: int
    content_type: str | None
    title: str | None
    html_body: str | None
    html_excerpt: str | None
    error_code: str | None = None
    error_message: str | None = None
    response_headers: dict[str, str] | None = None


def _extract_title(html: str) -> str | None:
    match = _TITLE_RE.search(html)
    if not match:
        return None
    title = re.sub(r"\s+", " ", match.group(1)).strip()
    return title[:512] or None


def _cap_text(text: str, max_bytes: int) -> str:
    raw = text.encode("utf-8", errors="ignore")
    if len(raw) <= max_bytes:
        return raw.decode("utf-8", errors="ignore")
    return raw[:max_bytes].decode("utf-8", errors="ignore")


def _empty_result(
    *,
    requested_url: str,
    final_url: str,
    normalized_url: str,
    status_code: int = 0,
    content_type: str | None = None,
    error_code: str | None = None,
    error_message: str | None = None,
) -> FetchResult:
    return FetchResult(
        requested_url=requested_url,
        final_url=final_url,
        normalized_url=normalized_url,
        status_code=status_code,
        content_type=content_type,
        title=None,
        html_body=None,
        html_excerpt=None,
        error_code=error_code,
        error_message=error_message,
    )


def fetch_url(url: str) -> FetchResult:
    settings = get_settings()
    timeout = settings.url_request_timeout_seconds
    max_redirects = settings.url_max_redirects
    max_bytes = settings.crawl_html_max_bytes
    excerpt_chars = settings.crawl_excerpt_max_chars

    try:
        current, _host = validate_public_url(url, resolve_dns=True)
    except UrlSecurityError as exc:
        return _empty_result(
            requested_url=url,
            final_url=url,
            normalized_url=url,
            error_code=getattr(exc, "code", None) or ERROR_SSRF_BLOCKED,
            error_message=str(exc),
        )

    headers = {
        "User-Agent": DEFAULT_USER_AGENT,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.8",
    }

    try:
        with httpx.Client(
            follow_redirects=False,
            timeout=timeout,
            headers=headers,
        ) as client:
            hops = 0
            while True:
                response = client.get(current)
                if response.is_redirect:
                    hops += 1
                    if hops > max_redirects:
                        return _empty_result(
                            requested_url=url,
                            final_url=str(response.url),
                            normalized_url=current,
                            status_code=response.status_code,
                            content_type=response.headers.get("content-type"),
                            error_code=ERROR_TOO_MANY_REDIRECTS,
                            error_message=f"Exceeded max redirects ({max_redirects})",
                        )
                    location = response.headers.get("location")
                    if not location:
                        return _empty_result(
                            requested_url=url,
                            final_url=str(response.url),
                            normalized_url=current,
                            status_code=response.status_code,
                            content_type=response.headers.get("content-type"),
                            error_code=ERROR_HTTP,
                            error_message="Redirect without Location header",
                        )
                    next_url = urljoin(str(response.url), location)
                    try:
                        current, _ = validate_public_url(next_url, resolve_dns=True)
                    except UrlSecurityError as exc:
                        return _empty_result(
                            requested_url=url,
                            final_url=next_url,
                            normalized_url=current,
                            status_code=response.status_code,
                            content_type=response.headers.get("content-type"),
                            error_code=getattr(exc, "code", None) or ERROR_SSRF_BLOCKED,
                            error_message=f"Redirect blocked: {exc}",
                        )
                    continue

                content_type = response.headers.get("content-type")
                ctype = (content_type or "").lower()
                body_text: str | None = None
                title: str | None = None
                if (
                    "html" in ctype
                    or "xml" in ctype
                    or ctype.startswith("text/")
                    or not ctype
                ):
                    body_text = _cap_text(response.text, max_bytes)
                    if "html" in ctype or (body_text and "<html" in body_text.lower()):
                        title = _extract_title(body_text)

                try:
                    normalized, _ = validate_public_url(str(response.url), resolve_dns=True)
                except UrlSecurityError:
                    normalized = current

                error_code = None
                error_message = None
                if response.status_code >= 400:
                    error_code = classify_http_status(response.status_code)
                    error_message = f"HTTP {response.status_code}"

                excerpt = None
                if body_text is not None:
                    excerpt = body_text[:excerpt_chars]

                response_headers = {
                    str(k).lower(): str(v)
                    for k, v in response.headers.multi_items()
                }
                return FetchResult(
                    requested_url=url,
                    final_url=str(response.url),
                    normalized_url=normalized,
                    status_code=response.status_code,
                    content_type=content_type,
                    title=title,
                    html_body=body_text,
                    html_excerpt=excerpt,
                    error_code=error_code,
                    error_message=error_message,
                    response_headers=response_headers,
                )
    except httpx.TimeoutException:
        return _empty_result(
            requested_url=url,
            final_url=url,
            normalized_url=current,
            error_code=ERROR_TIMEOUT,
            error_message="Request timed out",
        )
    except httpx.HTTPError as exc:
        return _empty_result(
            requested_url=url,
            final_url=url,
            normalized_url=current,
            error_code=ERROR_TLS if "ssl" in str(exc).lower() else ERROR_HTTP,
            error_message=str(exc),
        )
