"""Public URL normalization + SSRF guards for website create / audit start."""

from __future__ import annotations

import ipaddress
import socket
from urllib.parse import urlparse, urlunparse

from fastapi import HTTPException, status

from config.settings import get_settings

_BLOCKED_HOSTNAMES = {
    "localhost",
    "localhost.localdomain",
    "ip6-localhost",
    "ip6-loopback",
    "metadata.google.internal",
    "metadata",
}

_BLOCKED_HOST_SUFFIXES = (
    ".localhost",
    ".local",
    ".internal",
    ".intranet",
    ".corp",
    ".home",
    ".lan",
)


_UNPROCESSABLE = getattr(
    status,
    "HTTP_422_UNPROCESSABLE_CONTENT",
    status.HTTP_422_UNPROCESSABLE_ENTITY,
)


def _reject(detail: str, *, code: int = status.HTTP_400_BAD_REQUEST) -> None:
    raise HTTPException(status_code=code, detail=detail)


def _is_blocked_ip(ip: ipaddress.IPv4Address | ipaddress.IPv6Address) -> bool:
    if isinstance(ip, ipaddress.IPv6Address) and ip.ipv4_mapped is not None:
        ip = ip.ipv4_mapped

    if (
        ip.is_private
        or ip.is_loopback
        or ip.is_link_local
        or ip.is_multicast
        or ip.is_reserved
        or ip.is_unspecified
    ):
        return True

    # Explicit cloud metadata / CGNAT / documentation ranges often abused in SSRF.
    blocked_networks = (
        ipaddress.ip_network("169.254.0.0/16"),  # link-local / AWS metadata path
        ipaddress.ip_network("100.64.0.0/10"),  # shared address space
        ipaddress.ip_network("192.0.0.0/24"),
        ipaddress.ip_network("192.0.2.0/24"),  # TEST-NET-1
        ipaddress.ip_network("198.51.100.0/24"),
        ipaddress.ip_network("203.0.113.0/24"),
        ipaddress.ip_network("fc00::/7"),
        ipaddress.ip_network("fe80::/10"),
        ipaddress.ip_network("::1/128"),
    )
    return any(ip in network for network in blocked_networks)


def _parse_ip_literal(host: str) -> ipaddress.IPv4Address | ipaddress.IPv6Address | None:
    candidate = host.strip().strip("[]")
    try:
        return ipaddress.ip_address(candidate)
    except ValueError:
        return None


def _assert_hostname_allowed(host: str) -> None:
    lowered = host.lower().rstrip(".")
    if not lowered:
        _reject("URL must include a valid host", code=_UNPROCESSABLE)

    if lowered in _BLOCKED_HOSTNAMES:
        _reject("Local or private hosts are not allowed")

    if any(lowered.endswith(suffix) for suffix in _BLOCKED_HOST_SUFFIXES):
        _reject("Local or private hosts are not allowed")

    literal = _parse_ip_literal(lowered)
    if literal is not None and _is_blocked_ip(literal):
        _reject("Private or reserved IP addresses are not allowed")


def _resolve_public_ips(host: str) -> list[str]:
    settings = get_settings()
    timeout = settings.url_dns_timeout_seconds
    previous = socket.getdefaulttimeout()
    socket.setdefaulttimeout(timeout)
    try:
        infos = socket.getaddrinfo(host, None, type=socket.SOCK_STREAM)
    except socket.gaierror:
        _reject("Could not resolve website host")
    except TimeoutError:
        _reject("DNS lookup timed out for website host")
    finally:
        socket.setdefaulttimeout(previous)

    resolved: list[str] = []
    for info in infos:
        sockaddr = info[4]
        if not sockaddr:
            continue
        ip_text = sockaddr[0]
        try:
            ip = ipaddress.ip_address(ip_text)
        except ValueError:
            continue
        if _is_blocked_ip(ip):
            _reject("Host resolves to a private or reserved IP address")
        resolved.append(str(ip))

    if not resolved:
        _reject("Could not resolve website host to a public IP")
    return resolved


def normalize_public_url(raw_url: str, *, resolve_dns: bool = True) -> tuple[str, str]:
    """
    Validate + normalize a public http(s) URL.

    Returns (normalized_url, domain/host).
    Raises HTTPException on SSRF / invalid input.
    """
    value = raw_url.strip()
    if not value:
        _reject("URL is required", code=_UNPROCESSABLE)

    parsed = urlparse(value)
    if parsed.scheme not in {"http", "https"}:
        _reject("Only http and https URLs are allowed", code=_UNPROCESSABLE)
    if not parsed.hostname:
        _reject("URL must include a valid host", code=_UNPROCESSABLE)
    if parsed.username is not None or parsed.password is not None:
        _reject("URLs with embedded credentials are not allowed")

    host = parsed.hostname
    _assert_hostname_allowed(host)

    if resolve_dns and _parse_ip_literal(host) is None:
        _resolve_public_ips(host)
    elif resolve_dns:
        # IP literal already checked in _assert_hostname_allowed
        pass

    path = parsed.path or ""
    if path in {"", "/"}:
        path = "/" if path == "/" else ""
    else:
        path = path.rstrip("/")

    # Drop fragments; keep query for uniqueness if present.
    normalized = urlunparse(
        (
            parsed.scheme.lower(),
            parsed.netloc.lower(),
            path,
            "",
            parsed.query,
            "",
        )
    )
    return normalized, host.lower().rstrip(".")


def assert_public_website_url(raw_url: str) -> str:
    """Re-validate an already stored URL before starting an audit."""
    normalized, _domain = normalize_public_url(raw_url, resolve_dns=True)
    return normalized


class UrlSecurityError(ValueError):
    """Raised for crawl/worker paths (avoids FastAPI HTTPException)."""

    def __init__(self, detail: str, *, code: str = "ssrf_blocked") -> None:
        super().__init__(detail)
        self.code = code
        self.detail = detail


def _security_code_from_detail(detail: str) -> str:
    lowered = detail.lower()
    if "could not resolve" in lowered or "dns lookup timed out" in lowered:
        return "dns_failed"
    return "ssrf_blocked"


def validate_public_url(raw_url: str, *, resolve_dns: bool = True) -> tuple[str, str]:
    """Same checks as normalize_public_url, but raises UrlSecurityError for workers."""
    try:
        return normalize_public_url(raw_url, resolve_dns=resolve_dns)
    except HTTPException as exc:
        detail = exc.detail if isinstance(exc.detail, str) else str(exc.detail)
        raise UrlSecurityError(detail, code=_security_code_from_detail(detail)) from exc
