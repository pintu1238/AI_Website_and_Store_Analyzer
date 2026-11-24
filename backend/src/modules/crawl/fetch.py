"""HTTP fetch with SSRF checks on every redirect hop (Day 12).

Day 2 soft-crawl: shared cookie jar + inter-request delay avoids Shopify 429 storms.
"""

from __future__ import annotations

import re
import time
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

# Shopify rate-limits obvious bot UAs; use a normal browser UA for store audits.
DEFAULT_USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/122.0.0.0 Safari/537.36"
)
_TITLE_RE = re.compile(r"<title[^>]*>(.*?)</title>", re.IGNORECASE | re.DOTALL)
# Keep 429 waits short: fail fast and try the next PDP instead of parking the crawl.
_RATE_LIMIT_RETRIES = 2
_RATE_LIMIT_MAX_SLEEP = 2.5
_RATE_LIMIT_BASE_SLEEP = 0.8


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


class CrawlSession:
    """One browser-like HTTP session for an audit crawl (cookies + polite delay)."""

    def __init__(
        self,
        *,
        delay_seconds: float | None = None,
        timeout: float | None = None,
        max_redirects: int | None = None,
    ) -> None:
        settings = get_settings()
        self.delay_seconds = (
            settings.crawl_request_delay_seconds
            if delay_seconds is None
            else max(0.0, float(delay_seconds))
        )
        self.timeout = (
            settings.url_request_timeout_seconds if timeout is None else float(timeout)
        )
        self.max_redirects = (
            settings.url_max_redirects if max_redirects is None else int(max_redirects)
        )
        self.max_bytes = settings.crawl_html_max_bytes
        self.excerpt_chars = settings.crawl_excerpt_max_chars
        self._last_request_at = 0.0
        self._referer: str | None = None
        # Keep headers minimal — Shopify human-signals returns 403 on Sec-Fetch-*.
        self._client = httpx.Client(
            follow_redirects=False,
            timeout=self.timeout,
            headers={
                "User-Agent": DEFAULT_USER_AGENT,
                "Accept": (
                    "text/html,application/xhtml+xml,application/xml;q=0.9,"
                    "*/*;q=0.8"
                ),
                "Accept-Language": "en-US,en;q=0.9",
            },
        )

    def close(self) -> None:
        self._client.close()

    def __enter__(self) -> CrawlSession:
        return self

    def __exit__(self, *args: object) -> None:
        self.close()

    def _throttle(self) -> None:
        if self.delay_seconds <= 0:
            return
        now = time.monotonic()
        wait = self.delay_seconds - (now - self._last_request_at)
        if wait > 0:
            time.sleep(wait)

    def fetch(self, url: str) -> FetchResult:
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

        try:
            hops = 0
            rate_limit_attempts = 0
            while True:
                self._throttle()
                headers: dict[str, str] = {}
                if self._referer:
                    headers["Referer"] = self._referer
                response = self._client.get(current, headers=headers or None)
                self._last_request_at = time.monotonic()

                if response.is_redirect:
                    hops += 1
                    if hops > self.max_redirects:
                        return _empty_result(
                            requested_url=url,
                            final_url=str(response.url),
                            normalized_url=current,
                            status_code=response.status_code,
                            content_type=response.headers.get("content-type"),
                            error_code=ERROR_TOO_MANY_REDIRECTS,
                            error_message=f"Exceeded max redirects ({self.max_redirects})",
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

                if (
                    response.status_code == 429
                    and rate_limit_attempts < _RATE_LIMIT_RETRIES
                ):
                    rate_limit_attempts += 1
                    retry_after = response.headers.get("retry-after")
                    try:
                        delay = float(retry_after) if retry_after else 0.0
                    except ValueError:
                        delay = 0.0
                    if delay <= 0:
                        delay = _RATE_LIMIT_BASE_SLEEP * rate_limit_attempts
                    # Cap Retry-After so one blocked PDP cannot stall the whole audit.
                    time.sleep(min(_RATE_LIMIT_MAX_SLEEP, delay if delay > 0 else _RATE_LIMIT_BASE_SLEEP))
                    continue

                content_type = response.headers.get("content-type")
                ctype = (content_type or "").lower()
                body_text: str | None = None
                title: str | None = None
                if (
                    "html" in ctype
                    or "xml" in ctype
                    or "json" in ctype
                    or ctype.startswith("text/")
                    or not ctype
                ):
                    body_text = _cap_text(response.text, self.max_bytes)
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
                    excerpt = body_text[: self.excerpt_chars]

                response_headers = {
                    str(k).lower(): str(v)
                    for k, v in response.headers.multi_items()
                }
                # Keep cookies warm for next same-store request.
                if response.status_code < 400:
                    self._referer = str(response.url)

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


def fetch_url(url: str, *, session: CrawlSession | None = None) -> FetchResult:
    """Fetch a URL. Prefer a shared CrawlSession during multi-page audits."""
    if session is not None:
        return session.fetch(url)
    with CrawlSession(delay_seconds=0.0) as owned:
        return owned.fetch(url)
