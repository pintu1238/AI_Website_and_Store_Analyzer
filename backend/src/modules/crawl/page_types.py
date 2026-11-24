"""Classify and prioritize Shopify-oriented page URLs (Day 3+)."""

from __future__ import annotations

import re
from urllib.parse import urlparse

from constants.crawl import (
    PAGE_TYPE_CART,
    PAGE_TYPE_HOME,
    PAGE_TYPE_OTHER,
    PAGE_TYPE_PRIORITY,
    PAGE_TYPE_PRODUCT,
)

# Shopify Markets / locale roots: /en, /en-in, /fr-fr, …
_MARKET_ROOT_RE = re.compile(r"^/([a-z]{2}(?:-[a-z]{2})?)$")
_MARKET_PREFIX_RE = re.compile(r"^/([a-z]{2}(?:-[a-z]{2})?)(?:/|$)")


def _normalized_path(url: str) -> str:
    path = urlparse(url).path or "/"
    path = path.lower()
    if path != "/" and path.endswith("/"):
        path = path.rstrip("/")
    return path or "/"


def market_path_prefix(url: str) -> str:
    """Return `/en-in` style prefix when the URL is under a Shopify market root."""
    path = urlparse(url).path or "/"
    path = path.lower()
    match = _MARKET_PREFIX_RE.match(path)
    if not match:
        return ""
    return f"/{match.group(1)}"


def with_market_prefix(origin: str, path: str, *, prefix: str) -> str:
    """Join origin + optional market prefix + path (`/products/x`, `/cart`)."""
    origin = origin.rstrip("/")
    path = path if path.startswith("/") else f"/{path}"
    if not prefix:
        return f"{origin}{path}"
    if path == prefix or path.startswith(f"{prefix}/"):
        return f"{origin}{path}"
    return f"{origin}{prefix}{path}"


def classify_page_type(url: str) -> str:
    """Return home | product | cart | other from URL path heuristics."""
    path = _normalized_path(url)
    if path == "/" or _MARKET_ROOT_RE.match(path):
        return PAGE_TYPE_HOME
    if path == "/cart" or path.endswith("/cart"):
        return PAGE_TYPE_CART
    # Shopify PDP: /products/<handle> (not the bare /products index).
    if "/products/" in path:
        return PAGE_TYPE_PRODUCT
    return PAGE_TYPE_OTHER


def page_type_priority(url: str) -> int:
    return PAGE_TYPE_PRIORITY.get(classify_page_type(url), PAGE_TYPE_PRIORITY[PAGE_TYPE_OTHER])


def prioritize_urls(urls: list[str]) -> list[str]:
    """Stable sort: product → cart → home → other."""
    indexed = list(enumerate(urls))
    indexed.sort(key=lambda item: (page_type_priority(item[1]), item[0]))
    return [url for _i, url in indexed]


def shopify_seed_targets(
    seed_url: str,
    *,
    preferred_product_url: str | None = None,
) -> list[str]:
    """Always-try targets after homepage: preferred PDP (if any) + cart."""
    parsed = urlparse(seed_url)
    if not parsed.scheme or not parsed.netloc:
        return []
    origin = f"{parsed.scheme}://{parsed.netloc}"
    prefix = market_path_prefix(seed_url)
    targets: list[str] = []
    product = preferred_product_url
    if product is None and classify_page_type(seed_url) == PAGE_TYPE_PRODUCT:
        product = seed_url
    if product and classify_page_type(product) == PAGE_TYPE_PRODUCT:
        # Prefer market-localized PDP when the seed was under /en-in etc.
        if prefix and "/products/" in (urlparse(product).path or ""):
            handle_path = urlparse(product).path or ""
            # Strip any existing market prefix before re-applying seed prefix.
            stripped = handle_path
            existing = market_path_prefix(product)
            if existing and stripped.startswith(existing):
                stripped = stripped[len(existing) :] or "/"
            if "/products/" in stripped:
                product = with_market_prefix(origin, stripped, prefix=prefix)
        targets.append(product)
    targets.append(with_market_prefix(origin, "/cart", prefix=prefix))
    return targets
