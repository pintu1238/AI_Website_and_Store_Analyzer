"""Shared helpers for Shopify checklist detectors."""

from __future__ import annotations

import re
from typing import Iterable

from bs4 import BeautifulSoup

from constants.crawl import (
    PAGE_STATUS_FETCHED,
    PAGE_TYPE_CART,
    PAGE_TYPE_HOME,
    PAGE_TYPE_OTHER,
    PAGE_TYPE_PRODUCT,
)
from modules.audits.models import AuditPage
from modules.engines.html_utils import page_html, parse_soup


def fetched_pages(pages: list[AuditPage]) -> list[AuditPage]:
    return [p for p in pages if getattr(p, "status", None) == PAGE_STATUS_FETCHED]


def pages_by_type(pages: list[AuditPage], *types: str) -> list[AuditPage]:
    wanted = set(types)
    matched = [
        p
        for p in fetched_pages(pages)
        if getattr(p, "page_type", None) in wanted
    ]
    if matched:
        return matched
    # Fallback when page_type missing (old rows / unit stubs): use URL heuristics.
    from modules.crawl.page_types import classify_page_type

    return [
        p
        for p in fetched_pages(pages)
        if classify_page_type(getattr(p, "normalized_url", None) or getattr(p, "url", "") or "")
        in wanted
    ]


def home_pages(pages: list[AuditPage]) -> list[AuditPage]:
    homes = pages_by_type(pages, PAGE_TYPE_HOME)
    if homes:
        return homes
    fetched = fetched_pages(pages)
    depth0 = [p for p in fetched if getattr(p, "depth", None) == 0]
    return depth0 or fetched[:1]


def product_pages(pages: list[AuditPage]) -> list[AuditPage]:
    products = pages_by_type(pages, PAGE_TYPE_PRODUCT)
    if products:
        return products
    # Fallback: any fetched non-cart page with product-like signals later.
    return [
        p
        for p in fetched_pages(pages)
        if getattr(p, "page_type", PAGE_TYPE_OTHER) != PAGE_TYPE_CART
    ]


def cart_pages(pages: list[AuditPage]) -> list[AuditPage]:
    return pages_by_type(pages, PAGE_TYPE_CART)


def join_html(pages: Iterable[AuditPage]) -> str:
    chunks = [page_html(p) for p in pages]
    return "\n".join(c for c in chunks if c)


def soup_and_text(html: str) -> tuple[BeautifulSoup | None, str]:
    if not html or not html.strip():
        return None, ""
    soup = parse_soup(html)
    text = soup.get_text(" ", strip=True).lower()
    return soup, text


def html_attrs_blob(soup: BeautifulSoup) -> str:
    parts: list[str] = []
    for tag in soup.find_all(True):
        for key, value in tag.attrs.items():
            if isinstance(value, list):
                parts.append(" ".join(str(v) for v in value))
            else:
                parts.append(str(value))
            parts.append(str(key))
    return " ".join(parts).lower()


def search_any(pattern: re.Pattern[str], *blobs: str) -> bool:
    return any(bool(pattern.search(blob)) for blob in blobs if blob)
