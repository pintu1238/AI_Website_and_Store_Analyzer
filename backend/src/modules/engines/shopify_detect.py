"""Day 12 — Shopify confidence + crawl coverage notes for store scans."""

from __future__ import annotations

import re
from dataclasses import dataclass, field

from constants.crawl import PAGE_STATUS_FETCHED, PAGE_TYPE_CART, PAGE_TYPE_PRODUCT
from modules.audits.models import Audit, AuditPage
from modules.crawl.page_types import classify_page_type
from modules.engines.html_utils import page_html

_SHOPIFY_HTML = re.compile(
    r"cdn\.shopify\.com|shopifycloud\.com|Shopify\.theme|window\.Shopify|"
    r"shopify-section|shopify-payment|myshopify\.com|/cdn/shop/|"
    r"Shopify\.analytics|shopify\.routes|shopify\.exit_interstitial|"
    r"data-shopify|ShopifyAnalytics|shopify-features",
    re.I,
)
_SHOPIFY_HOST = re.compile(r"myshopify\.com|shopify\.com", re.I)


@dataclass
class StoreScanAssessment:
    looks_like_shopify: bool
    confidence: str  # high | medium | low | none
    signals: list[str] = field(default_factory=list)
    has_product_page: bool = False
    has_cart_page: bool = False
    notes: list[str] = field(default_factory=list)

    @property
    def warning_code(self) -> str | None:
        if self.confidence in {"none", "low"}:
            return "low_shopify_confidence"
        if not self.has_product_page:
            return "no_product_page"
        return None


def _page_type(page: AuditPage) -> str:
    explicit = getattr(page, "page_type", None)
    if explicit:
        return str(explicit)
    return classify_page_type(
        getattr(page, "normalized_url", None) or getattr(page, "url", "") or ""
    )


def assess_store_scan(audit: Audit, pages: list[AuditPage]) -> StoreScanAssessment:
    fetched = [p for p in pages if getattr(p, "status", None) == PAGE_STATUS_FETCHED]
    signals: list[str] = []

    website = getattr(audit, "website", None)
    seed = ""
    if website is not None:
        seed = str(getattr(website, "url", "") or getattr(website, "normalized_url", "") or "")
    if seed and _SHOPIFY_HOST.search(seed):
        signals.append("seed_host_shopify")

    html_hits = 0
    for page in fetched[:12]:
        html = page_html(page)
        if html and _SHOPIFY_HTML.search(html):
            html_hits += 1
    if html_hits:
        signals.append(f"shopify_html_markers:{html_hits}")

    product_pages = [p for p in fetched if _page_type(p) == PAGE_TYPE_PRODUCT]
    cart_pages = [p for p in fetched if _page_type(p) == PAGE_TYPE_CART]
    if product_pages:
        signals.append("product_page_crawled")
    if cart_pages:
        signals.append("cart_page_crawled")

    if "seed_host_shopify" in signals and html_hits:
        confidence = "high"
    elif html_hits or "seed_host_shopify" in signals:
        confidence = "medium"
    elif product_pages and cart_pages:
        # Shopify-like URL shape without strong markers
        confidence = "low"
    else:
        confidence = "none"

    looks = confidence in {"high", "medium"}
    notes: list[str] = []
    if confidence in {"none", "low"}:
        notes.append(
            "Low Shopify confidence — checklist still runs, but signals may be weaker "
            "on non-Shopify sites."
        )
    if not product_pages:
        notes.append(
            "No product page crawled — PDP checklist points are scored as missing "
            "(equal-weight 0) unless product markup appears on other pages."
        )
    if not cart_pages:
        notes.append(
            "No cart page crawled — cart layout may score from embedded cart markup only."
        )

    return StoreScanAssessment(
        looks_like_shopify=looks,
        confidence=confidence,
        signals=signals,
        has_product_page=bool(product_pages),
        has_cart_page=bool(cart_pages),
        notes=notes,
    )


def merge_warning_message(
    existing: str | None,
    *,
    warning_code: str | None,
    confidence: str | None = None,
) -> str | None:
    extras: list[str] = []
    if warning_code == "low_shopify_confidence":
        extras.append(
            f"{warning_code} — site may not be a Shopify store "
            f"(confidence={confidence or 'unknown'})"
        )
    elif warning_code == "no_product_page":
        extras.append(
            f"{warning_code} — no /products/ page in crawl; "
            "PDP points treated as missing when undetected"
        )

    if not existing and not extras:
        return None
    if existing and not extras:
        return existing

    chunks: list[str] = []
    if existing:
        chunks.append(existing.replace("completed_with_warnings: ", "").strip())
    chunks.extend(extras)
    return "completed_with_warnings: " + " | ".join(chunks)
