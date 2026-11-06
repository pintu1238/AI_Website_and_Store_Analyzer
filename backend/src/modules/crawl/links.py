"""Same-host link discovery from HTML (Day 13)."""

from __future__ import annotations

import json
import re
from collections import deque
from typing import TYPE_CHECKING
from urllib.parse import urldefrag, urljoin, urlparse

from bs4 import BeautifulSoup

from modules.crawl.page_types import market_path_prefix, with_market_prefix
from utils.url_validation import UrlSecurityError, validate_public_url

if TYPE_CHECKING:
    from modules.crawl.fetch import CrawlSession

# Shopify themes often embed product handles in JSON without <a href>.
_PRODUCT_HANDLE = re.compile(
    r"\"handle\"\s*:\s*\"([a-z0-9][a-z0-9\-]{1,180})\"",
    re.I,
)
_PRODUCT_PATH = re.compile(
    r"(?:https?:)?//[^\"'\s]+/products/([a-z0-9][a-z0-9\-]*)|"
    r"[\"']/products/([a-z0-9][a-z0-9\-]*)",
    re.I,
)
_SKIP_HANDLES = {
    "all",
    "frontpage",
    "package-protection",
    "gift-card",
    "gift-cards",
}


def _same_host(a: str, b: str) -> bool:
    return a.lower().rstrip(".") == b.lower().rstrip(".")


def _normalize_same_host(absolute: str, *, seed_host: str) -> str | None:
    absolute, _frag = urldefrag(absolute)
    parsed = urlparse(absolute)
    if parsed.scheme not in {"http", "https"}:
        return None
    if not parsed.hostname or not _same_host(parsed.hostname, seed_host):
        return None
    try:
        normalized, _ = validate_public_url(absolute, resolve_dns=False)
    except UrlSecurityError:
        return None
    return normalized


def extract_shopify_product_urls(html: str, base_url: str, *, seed_host: str) -> list[str]:
    """Build /products/<handle> URLs from embedded Shopify JSON / path strings."""
    if not html:
        return []
    parsed_base = urlparse(base_url)
    origin = f"{parsed_base.scheme}://{parsed_base.netloc}"
    prefix = market_path_prefix(base_url)
    found: list[str] = []
    seen: set[str] = set()

    handles: list[str] = []
    for match in _PRODUCT_HANDLE.finditer(html):
        handle = match.group(1).strip().lower()
        if handle and handle not in _SKIP_HANDLES:
            handles.append(handle)
    for match in _PRODUCT_PATH.finditer(html):
        handle = (match.group(1) or match.group(2) or "").strip().lower()
        if handle and handle not in _SKIP_HANDLES:
            handles.append(handle)

    for handle in handles:
        absolute = with_market_prefix(origin, f"/products/{handle}", prefix=prefix)
        normalized = _normalize_same_host(absolute, seed_host=seed_host)
        if not normalized or normalized in seen:
            continue
        seen.add(normalized)
        found.append(normalized)
    return found


def extract_same_host_links(html: str, base_url: str, *, seed_host: str) -> list[str]:
    soup = BeautifulSoup(html, "html.parser")
    found: list[str] = []
    seen: set[str] = set()
    prefix = market_path_prefix(base_url)
    parsed_base = urlparse(base_url)
    origin = f"{parsed_base.scheme}://{parsed_base.netloc}"

    for tag in soup.find_all("a", href=True):
        href = tag.get("href")
        if not href or not isinstance(href, str):
            continue
        href = href.strip()
        if not href or href.startswith(("#", "mailto:", "tel:", "javascript:")):
            continue

        absolute = urljoin(base_url, href)
        # Root `/products/...` links on market homes should stay under /en-in/…
        if prefix and "/products/" in (urlparse(absolute).path or ""):
            link_prefix = market_path_prefix(absolute)
            if not link_prefix:
                path = urlparse(absolute).path or ""
                absolute = with_market_prefix(origin, path, prefix=prefix)
        normalized = _normalize_same_host(absolute, seed_host=seed_host)
        if not normalized or normalized in seen:
            continue
        seen.add(normalized)
        found.append(normalized)

    # Themes that omit product <a href> still embed handles in page JSON.
    for product_url in extract_shopify_product_urls(html, base_url, seed_host=seed_host):
        if product_url in seen:
            continue
        seen.add(product_url)
        found.append(product_url)

    return found


def product_urls_from_catalog_json(
    session: "CrawlSession",
    origin: str,
    *,
    seed_host: str,
    market_prefix: str = "",
    limit: int = 3,
) -> list[str]:
    """
    Shopify /products.json — a few PDP candidates (first product often 429s).
    """
    catalog_url = f"{origin.rstrip('/')}/products.json?limit={max(1, min(limit, 5))}"
    result = session.fetch(catalog_url)
    if result.status_code != 200 or not result.html_body:
        return []
    try:
        payload = json.loads(result.html_body)
    except json.JSONDecodeError:
        return []
    products = payload.get("products")
    if not isinstance(products, list) or not products:
        return []

    found: list[str] = []
    seen: set[str] = set()
    for item in products:
        if not isinstance(item, dict):
            continue
        handle = item.get("handle")
        if not handle or not isinstance(handle, str):
            continue
        cleaned = handle.strip().lower()
        if not cleaned or cleaned in _SKIP_HANDLES:
            continue
        absolute = with_market_prefix(
            origin.rstrip("/"),
            f"/products/{cleaned}",
            prefix=market_prefix,
        )
        normalized = _normalize_same_host(absolute, seed_host=seed_host)
        if not normalized or normalized in seen:
            continue
        seen.add(normalized)
        found.append(normalized)
    return found


def product_url_from_catalog_json(
    session: "CrawlSession",
    origin: str,
    *,
    seed_host: str,
    market_prefix: str = "",
) -> str | None:
    urls = product_urls_from_catalog_json(
        session,
        origin,
        seed_host=seed_host,
        market_prefix=market_prefix,
        limit=3,
    )
    return urls[0] if urls else None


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
