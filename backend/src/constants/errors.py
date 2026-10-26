"""Crawl / fetch error taxonomy (Day 19)."""

ERROR_SSRF_BLOCKED = "ssrf_blocked"
ERROR_DNS_FAILED = "dns_failed"
ERROR_TIMEOUT = "timeout"
ERROR_TLS = "tls_error"
ERROR_HTTP_4XX = "http_4xx"
ERROR_HTTP_5XX = "http_5xx"
ERROR_TOO_MANY_REDIRECTS = "too_many_redirects"
ERROR_HTTP = "http_error"
ERROR_HOMEPAGE_FAILED = "homepage_fetch_failed"
ERROR_CANCELLED = "cancelled"

HOMEPAGE_FATAL_CODES = {
    ERROR_SSRF_BLOCKED,
    ERROR_DNS_FAILED,
    ERROR_TIMEOUT,
    ERROR_TLS,
    ERROR_TOO_MANY_REDIRECTS,
}

CRAWL_ERROR_CODES = {
    ERROR_SSRF_BLOCKED,
    ERROR_DNS_FAILED,
    ERROR_TIMEOUT,
    ERROR_TLS,
    ERROR_HTTP_4XX,
    ERROR_HTTP_5XX,
    ERROR_TOO_MANY_REDIRECTS,
    ERROR_HTTP,
    ERROR_HOMEPAGE_FAILED,
    ERROR_CANCELLED,
}


def classify_http_status(status_code: int) -> str:
    if 400 <= status_code < 500:
        return ERROR_HTTP_4XX
    if status_code >= 500:
        return ERROR_HTTP_5XX
    return ERROR_HTTP


def parse_error_code(message: str | None) -> str | None:
    if not message:
        return None
    code = message.split(":", 1)[0].strip()
    if code in CRAWL_ERROR_CODES:
        return code
    if code.startswith("http_") and code[5:].isdigit():
        return classify_http_status(int(code[5:]))
    return None


def format_error(code: str, detail: str | None = None) -> str:
    if detail:
        return f"{code}: {detail}"
    return code
