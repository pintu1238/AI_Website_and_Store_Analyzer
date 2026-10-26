"""Day 12: Shopify confidence + no-product edge cases (unit)."""

from __future__ import annotations

import sys
import uuid
from pathlib import Path
from types import SimpleNamespace

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from constants.shopify_checklist import group_point_codes  # noqa: E402
from modules.engines.shopify_conversion import (  # noqa: E402
    detect_present_codes,
    score_group,
)
from modules.engines.shopify_detect import (  # noqa: E402
    assess_store_scan,
    merge_warning_message,
)


def _page(url: str, page_type: str, html: str, depth: int = 0) -> SimpleNamespace:
    return SimpleNamespace(
        id=uuid.uuid4(),
        url=url,
        normalized_url=url,
        title="Demo",
        status="fetched",
        depth=depth,
        page_type=page_type,
        html_storage_key=None,
        html_excerpt=html,
    )


SHOPIFY_HOME = """
<html><body>
  <script>window.Shopify = {theme:{}}; </script>
  <link href="https://cdn.shopify.com/s/files/1/x.css"/>
  <div class="shopify-section">Home</div>
</body></html>
"""


def main() -> None:
    # High confidence Shopify with product + cart
    audit_shop = SimpleNamespace(
        id=uuid.uuid4(),
        website=SimpleNamespace(url="https://cool-shop.myshopify.com/"),
    )
    pages_shop = [
        _page("https://cool-shop.myshopify.com/", "home", SHOPIFY_HOME),
        _page(
            "https://cool-shop.myshopify.com/products/tee",
            "product",
            "<html><body><h1>Tee</h1><script>Shopify.theme={}</script></body></html>",
            1,
        ),
        _page(
            "https://cool-shop.myshopify.com/cart",
            "cart",
            "<html><body>cart</body></html>",
            1,
        ),
    ]
    high = assess_store_scan(audit_shop, pages_shop)  # type: ignore[arg-type]
    assert high.confidence == "high", high
    assert high.looks_like_shopify is True
    assert high.has_product_page and high.has_cart_page
    assert high.warning_code is None

    # Non-Shopify generic site
    audit_generic = SimpleNamespace(
        id=uuid.uuid4(),
        website=SimpleNamespace(url="https://example.com/"),
    )
    pages_generic = [
        _page(
            "https://example.com/",
            "home",
            "<html><body><h1>Hello</h1></body></html>",
        ),
        _page(
            "https://example.com/about",
            "other",
            "<html><body>About</body></html>",
            1,
        ),
    ]
    low = assess_store_scan(audit_generic, pages_generic)  # type: ignore[arg-type]
    assert low.confidence in {"none", "low"}, low
    assert low.looks_like_shopify is False
    assert low.warning_code == "low_shopify_confidence"
    assert low.notes

    warn = merge_warning_message(
        None,
        warning_code=low.warning_code,
        confidence=low.confidence,
    )
    assert warn and warn.startswith("completed_with_warnings")
    assert "low_shopify_confidence" in warn

    # No product page → documented warning + PDP score 0 on sparse HTML
    audit_home_only = SimpleNamespace(
        id=uuid.uuid4(),
        website=SimpleNamespace(url="https://cool-shop.myshopify.com/"),
    )
    home_only = [
        _page("https://cool-shop.myshopify.com/", "home", SHOPIFY_HOME),
        _page(
            "https://cool-shop.myshopify.com/cart",
            "cart",
            "<html><body>cart</body></html>",
            1,
        ),
    ]
    cover = assess_store_scan(audit_home_only, home_only)  # type: ignore[arg-type]
    assert cover.has_product_page is False
    assert cover.confidence in {"high", "medium"}
    assert cover.warning_code == "no_product_page"
    assert any("No product page" in n for n in cover.notes)

    present = detect_present_codes(audit_home_only, home_only)  # type: ignore[arg-type]
    assert score_group("pdp", present) == 0.0
    # Color/size policy: no apparel signals → missing (0), not N/A
    assert "color_size" not in present
    assert "color_size" in group_point_codes("pdp")

    print(
        "day12 edge cases OK",
        "high",
        high.confidence,
        "generic",
        low.confidence,
        "no_product",
        cover.warning_code,
    )


if __name__ == "__main__":
    main()
