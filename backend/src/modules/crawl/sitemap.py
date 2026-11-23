"""Sitemap discovery from robots.txt + /sitemap.xml (Day 15)."""

from __future__ import annotations

import re
import xml.etree.ElementTree as ET
from urllib.parse import urldefrag, urlparse

from constants.crawl import PAGE_TYPE_PRODUCT
from modules.crawl.fetch import CrawlSession, fetch_url
from modules.crawl.page_types import classify_page_type, market_path_prefix, with_market_prefix
from utils.url_validation import UrlSecurityError, validate_public_url

_PRODUCT_SITEMAP_HINT = re.compile(r"product", re.I)


def _local_name(tag: str) -> str:
    return tag.rsplit("}", 1)[-1].lower()


def parse_robots_sitemaps(robots_text: str) -> list[str]:
    urls: list[str] = []
    for raw_line in robots_text.splitlines():
        line = raw_line.split("#", 1)[0].strip()
        if not line or ":" not in line:
            continue
        key, value = line.split(":", 1)
        if key.strip().lower() == "sitemap" and value.strip():
            urls.append(value.strip())
    return urls


def _parse_sitemap_xml(xml_text: str) -> tuple[list[str], list[str]]:
    """Returns (page_urls, child_sitemap_urls)."""
    page_urls: list[str] = []
    child_sitemaps: list[str] = []
    try:
        root = ET.fromstring(xml_text)
    except ET.ParseError:
        return page_urls, child_sitemaps

    root_name = _local_name(root.tag)
    if root_name == "sitemapindex":
        for node in root:
            if _local_name(node.tag) != "sitemap":
                continue
            for child in node:
                if _local_name(child.tag) == "loc" and child.text:
                    child_sitemaps.append(child.text.strip())
    elif root_name == "urlset":
        for node in root:
            if _local_name(node.tag) != "url":
                continue
            for child in node:
                if _local_name(child.tag) == "loc" and child.text:
                    page_urls.append(child.text.strip())
    return page_urls, child_sitemaps


def discover_sitemap_urls(
    seed_url: str,
    *,
    seed_host: str,
    max_urls: int,
    robots_text: str | None = None,
    session: CrawlSession | None = None,
) -> list[str]:
    """
    Collect same-host URLs from robots Sitemap: entries and /sitemap.xml.
    Caps candidates at max_urls. Nested sitemap indexes: one level deep.
    """
    parsed = urlparse(seed_url)
    origin = f"{parsed.scheme}://{parsed.netloc}"
    sitemap_seeds: list[str] = []

    if robots_text:
        sitemap_seeds.extend(parse_robots_sitemaps(robots_text))
    sitemap_seeds.append(f"{origin}/sitemap.xml")

    # Dedupe sitemap documents
    sitemap_docs: list[str] = []
    seen_docs: set[str] = set()
    for raw in sitemap_seeds:
        try:
            normalized, host = validate_public_url(raw, resolve_dns=True)
        except UrlSecurityError:
            continue
        if host != seed_host:
            continue
        if normalized in seen_docs:
            continue
        seen_docs.add(normalized)
        sitemap_docs.append(normalized)

    found: list[str] = []
    seen_pages: set[str] = set()

    def _add_page(raw: str) -> None:
        if len(found) >= max_urls:
            return
        try:
            normalized, host = validate_public_url(raw, resolve_dns=False)
        except UrlSecurityError:
            return
        if host != seed_host:
            return
        if normalized in seen_pages:
            return
        seen_pages.add(normalized)
        found.append(normalized)

    child_docs: list[str] = []
    for doc_url in sitemap_docs:
        if len(found) >= max_urls:
            break
        result = fetch_url(doc_url, session=session)
        body = result.html_body or result.html_excerpt
        if result.error_code or result.status_code != 200 or not body:
            continue
        pages, children = _parse_sitemap_xml(body)
        for page in pages:
            _add_page(page)
            if len(found) >= max_urls:
                break
        for child in children:
            try:
                normalized, host = validate_public_url(child, resolve_dns=True)
            except UrlSecurityError:
                continue
            if host == seed_host and normalized not in seen_docs:
                seen_docs.add(normalized)
                child_docs.append(normalized)

    for doc_url in child_docs:
        if len(found) >= max_urls:
            break
        result = fetch_url(doc_url, session=session)
        body = result.html_body or result.html_excerpt
        if result.error_code or result.status_code != 200 or not body:
            continue
        pages, _children = _parse_sitemap_xml(body)
        for page in pages:
            _add_page(page)
            if len(found) >= max_urls:
                break

    return found


def _normalize_product_pdp(raw_url: str, *, seed_host: str, market_prefix: str = "") -> str | None:
    """Strip query/fragment; keep /products/<handle> PDP paths only."""
    cleaned, _fragment = urldefrag(raw_url.split("?", 1)[0].strip())
    if classify_page_type(cleaned) != PAGE_TYPE_PRODUCT:
        return None
    parsed = urlparse(cleaned)
    if not parsed.hostname or parsed.hostname.lower().rstrip(".") != seed_host.lower().rstrip("."):
        return None
    origin = f"{parsed.scheme}://{parsed.netloc}"
    path = parsed.path or ""
    prefix = market_prefix or market_path_prefix(cleaned)
    if prefix and not path.startswith(prefix + "/"):
        path = with_market_prefix(origin, path, prefix=prefix).replace(origin, "")
        if not path.startswith("/"):
            path = f"/{path}"
        cleaned = f"{origin}{path}"
    try:
        normalized, _ = validate_public_url(cleaned, resolve_dns=False)
    except UrlSecurityError:
        return None
    return normalized


def product_pdp_urls_from_sitemap(
    session: CrawlSession,
    origin: str,
    *,
    seed_host: str,
    limit: int = 3,
    market_prefix: str = "",
) -> list[str]:
    """
    Headless / SPA stores (e.g. FIGS): HTML has no /products links; read PDPs
    from the product sitemap child only — one extra request, capped candidates.
    """
    cap = max(1, min(int(limit), 6))
    index_url = f"{origin.rstrip('/')}/sitemap.xml"
    index_result = session.fetch(index_url)
    body = index_result.html_body or index_result.html_excerpt
    if index_result.status_code != 200 or not body:
        return []

    index_pages, children = _parse_sitemap_xml(body)
    found: list[str] = []
    seen: set[str] = set()

    # Flat urlset (Vuori, many custom shops): PDPs are in the root document.
    for page in index_pages:
        normalized = _normalize_product_pdp(
            page,
            seed_host=seed_host,
            market_prefix=market_prefix,
        )
        if not normalized or normalized in seen:
            continue
        seen.add(normalized)
        found.append(normalized)
        if len(found) >= cap:
            return found

    product_docs = [
        child
        for child in children
        if _PRODUCT_SITEMAP_HINT.search(child or "")
    ]
    if not product_docs:
        product_docs = children
    for doc_url in product_docs:
        if len(found) >= cap:
            break
        doc_result = session.fetch(doc_url)
        doc_body = doc_result.html_body or doc_result.html_excerpt
        if doc_result.status_code != 200 or not doc_body:
            continue
        pages, _ = _parse_sitemap_xml(doc_body)
        for page in pages:
            normalized = _normalize_product_pdp(
                page,
                seed_host=seed_host,
                market_prefix=market_prefix,
            )
            if not normalized or normalized in seen:
                continue
            seen.add(normalized)
            found.append(normalized)
            if len(found) >= cap:
                break
    return found
