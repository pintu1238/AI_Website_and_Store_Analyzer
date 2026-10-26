"""Classify and prioritize Shopify-oriented page URLs (Day 3+)."""

from __future__ import annotations

from urllib.parse import urlparse

from constants.crawl import (
    PAGE_TYPE_CART,
    PAGE_TYPE_HOME,
    PAGE_TYPE_OTHER,
    PAGE_TYPE_PRIORITY,
    PAGE_TYPE_PRODUCT,
)


def _normalized_path(url: str) -> str:
    path = urlparse(url).path or "/"
    path = path.lower()
    if path != "/" and path.endswith("/"):
        path = path.rstrip("/")
    return path or "/"


def classify_page_type(url: str) -> str:
    """Return home | product | cart | other from URL path heuristics."""
    path = _normalized_path(url)
    if path == "/":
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
    targets: list[str] = []
    product = preferred_product_url
    if product is None and classify_page_type(seed_url) == PAGE_TYPE_PRODUCT:
        product = seed_url
    if product and classify_page_type(product) == PAGE_TYPE_PRODUCT:
        targets.append(product)
    targets.append(f"{origin}/cart")
    return targets
