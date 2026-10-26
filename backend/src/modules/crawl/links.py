"""Same-host link discovery from HTML (Day 13)."""

from __future__ import annotations

from collections import deque
from urllib.parse import urldefrag, urljoin, urlparse

from bs4 import BeautifulSoup

from utils.url_validation import UrlSecurityError, validate_public_url


def _same_host(a: str, b: str) -> bool:
    return a.lower().rstrip(".") == b.lower().rstrip(".")


def extract_same_host_links(html: str, base_url: str, *, seed_host: str) -> list[str]:
    soup = BeautifulSoup(html, "html.parser")
    found: list[str] = []
    seen: set[str] = set()

    for tag in soup.find_all("a", href=True):
        href = tag.get("href")
        if not href or not isinstance(href, str):
            continue
        href = href.strip()
        if not href or href.startswith(("#", "mailto:", "tel:", "javascript:")):
            continue

        absolute = urljoin(base_url, href)
        absolute, _frag = urldefrag(absolute)
        parsed = urlparse(absolute)
        if parsed.scheme not in {"http", "https"}:
            continue
        if not parsed.hostname or not _same_host(parsed.hostname, seed_host):
            continue

        try:
            normalized, _ = validate_public_url(absolute, resolve_dns=False)
        except UrlSecurityError:
            continue

        if normalized in seen:
            continue
        seen.add(normalized)
        found.append(normalized)

    return found


def parse_robots_disallows(robots_text: str) -> list[str]:
    """Very light robots.txt: collect Disallow paths under User-agent: *."""
    disallows: list[str] = []
    applies = False
    for raw_line in robots_text.splitlines():
        line = raw_line.split("#", 1)[0].strip()
        if not line:
            continue
        if ":" not in line:
            continue
        key, value = line.split(":", 1)
        key = key.strip().lower()
        value = value.strip()
        if key == "user-agent":
            applies = value == "*"
        elif key == "disallow" and applies:
            if value:
                disallows.append(value)
    return disallows


def is_disallowed(path: str, disallows: list[str]) -> bool:
    if not path:
        path = "/"
    for rule in disallows:
        if rule == "/":
            return True
        if path.startswith(rule):
            return True
    return False


def bfs_order(seed_urls: list[str]) -> deque[tuple[str, int]]:
    queue: deque[tuple[str, int]] = deque()
    for url in seed_urls:
        queue.append((url, 0))
    return queue
