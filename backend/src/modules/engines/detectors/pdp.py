"""Day 6 — Product page (PDP) checklist detectors."""

from __future__ import annotations

import re

from modules.audits.models import Audit, AuditPage
from modules.engines.detectors.common import (
    html_attrs_blob,
    join_html,
    product_pages,
    search_any,
    soup_and_text,
)

_PRICE = re.compile(
    r"(?:\$|₹|€|£)\s?\d|\bprice\b|compare[-_ ]?at|sale[-_ ]?price|"
    r"regular[-_ ]?price|product[-_ ]?price",
    re.I,
)
_STOCK = re.compile(
    r"in\s+stock|out\s+of\s+stock|only\s+\d+\s+left|availability|"
    r"inventory|sold\s+out",
    re.I,
)
_CATEGORY = re.compile(
    r"product[-_ ]?type|product[-_ ]?category|breadcrumb|"
    r"/collections/|vendor\b",
    re.I,
)
_RATING_OR_SOLD = re.compile(
    r"\d+(?:\.\d+)?\s*/\s*5|\breviews?\b|★|⭐|sold\s+\d+|units?\s+sold|"
    r"\d+\s*\+\s*sold",
    re.I,
)
_PRODUCT_FAQ = re.compile(
    r"faq|frequently\s+asked|accordion|shipping\s*(?:&|and)?\s*returns?|"
    r"how\s+(?:does|do)\s+it\s+work|what'?s\s+included",
    re.I,
)
_BENEFITS = re.compile(
    r"benefit|key\s+features?|why\s+(?:you'?ll\s+)?love|product\s+highlights|"
    r"what\s+you\s+get",
    re.I,
)
_COLOR = re.compile(
    r"color\s*swatch|colour\s*swatch|variant[-_ ]?color|option[-_ ]?color|"
    r"swatch|select\s+(?:a\s+)?colou?r",
    re.I,
)
_SIZE = re.compile(
    r"size\s*(?:chart|guide|selector|option)|variant[-_ ]?size|"
    r"select\s+(?:a\s+)?size|data-option=[\"']Size[\"']|"
    r"\b(?:xs|s|m|l|xl|xxl)\b(?=[^a-z]|$)",
    re.I,
)
# Bare single-letter size tokens are too noisy alone; require size context.
_SIZE_CONTEXT = re.compile(r"size|variant|option", re.I)
_COMPARISON = re.compile(
    r"compar(?:e|ison)|vs\.?\s+others|versus|why\s+(?:us|we'|choose\s+us)|"
    r"before\s*(?:&|and|vs)\s*after|ours?\s+vs",
    re.I,
)
_HOW_TO = re.compile(
    r"how\s+to\s+use|how\s+it\s+works|step[-_ ]?by[-_ ]?step|"
    r"usage\s+instructions?|directions\s+for\s+use",
    re.I,
)


def detect_pdp_basics(audit: Audit, pages: list[AuditPage]) -> bool:
    targets = product_pages(pages)
    if not targets:
        return False
    html = join_html(targets)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    has_title = bool(soup.find(["h1", "h2"])) or bool(
        re.search(r"product[-_ ]?title|product__title", attrs, re.I)
    )
    has_price = search_any(_PRICE, text, attrs, html)
    has_stock = search_any(_STOCK, text, attrs)
    has_category = search_any(_CATEGORY, text, attrs, html)
    has_social = search_any(_RATING_OR_SOLD, text, attrs)
    # Require title + price, plus at least 2 of stock/category/rating-sold.
    extras = sum([has_stock, has_category, has_social])
    return bool(has_title and has_price and extras >= 2)


def detect_product_faq(audit: Audit, pages: list[AuditPage]) -> bool:
    targets = product_pages(pages)
    if not targets:
        return False
    html = join_html(targets)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    if not search_any(_PRODUCT_FAQ, text, attrs):
        return False
    # Prefer accordion / multiple Q blocks
    nodes = soup.select(
        "[class*='faq'],[id*='faq'],details,accordion,[class*='accordion']"
    )
    questions = len(re.findall(r"\?", text))
    return len(nodes) >= 1 or questions >= 3


def detect_benefit_bullets(audit: Audit, pages: list[AuditPage]) -> bool:
    targets = product_pages(pages)
    if not targets:
        return False
    html = join_html(targets)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    labeled = search_any(_BENEFITS, text, attrs)
    lists = soup.find_all(["ul", "ol"])
    bullet_items = 0
    for lst in lists:
        items = lst.find_all("li", recursive=False) or lst.find_all("li")
        if len(items) >= 3:
            bullet_items = max(bullet_items, len(items))
    return bool(labeled and bullet_items >= 3) or bullet_items >= 4


def detect_color_size(audit: Audit, pages: list[AuditPage]) -> bool:
    targets = product_pages(pages)
    if not targets:
        return False
    html = join_html(targets)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    has_color = search_any(_COLOR, text, attrs, html) or bool(
        soup.select_one(
            "[class*='swatch'],[class*='color-option'],[data-option='Color'],"
            "[name*='Color'],[name*='Colour']"
        )
    )
    has_size_ui = bool(
        soup.select_one(
            "[class*='size-'],[data-option='Size'],[name*='Size'],"
            "[class*='size-selector']"
        )
    )
    # Avoid bare "S/M/L" hits in random copy — require size context nearby.
    has_size_text = bool(_SIZE.search(text) or _SIZE.search(attrs)) and bool(
        _SIZE_CONTEXT.search(text) or _SIZE_CONTEXT.search(attrs) or has_size_ui
    )
    has_size = has_size_ui or has_size_text or bool(
        re.search(r"data-option=[\"']Size[\"']|name=[\"'][^\"']*Size", html, re.I)
    )
    return bool(has_color and has_size)


def detect_comparison(audit: Audit, pages: list[AuditPage]) -> bool:
    targets = product_pages(pages)
    if not targets:
        return False
    html = join_html(targets)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    if not search_any(_COMPARISON, text, attrs):
        return False
    # Table or multi-column compare block strengthens signal
    has_table = bool(soup.find("table")) or bool(
        soup.select_one("[class*='compar'],[id*='compar']")
    )
    return has_table or bool(re.search(r"vs\.?|versus|ours?\s+vs", text, re.I))


def detect_how_to_use(audit: Audit, pages: list[AuditPage]) -> bool:
    targets = product_pages(pages)
    if not targets:
        return False
    html = join_html(targets)
    soup, text = soup_and_text(html)
    if not soup:
        return False
    attrs = html_attrs_blob(soup)
    if not search_any(_HOW_TO, text, attrs):
        return False
    steps = len(re.findall(r"\bstep\s*[1-9]\b", text, re.I))
    ordered = soup.find_all("ol")
    step_nodes = soup.select(
        "[class*='how-to'],[class*='howto'],[class*='steps'],[id*='how-to']"
    )
    return steps >= 2 or len(step_nodes) >= 1 or any(
        len(ol.find_all("li")) >= 2 for ol in ordered
    )


PDP_DETECTORS = {
    "pdp_basics": detect_pdp_basics,
    "product_faq": detect_product_faq,
    "benefit_bullets": detect_benefit_bullets,
    "color_size": detect_color_size,
    "comparison": detect_comparison,
    "how_to_use": detect_how_to_use,
}
