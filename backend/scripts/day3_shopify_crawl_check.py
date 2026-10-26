"""Day 3: page-type classification + Shopify crawl URL prioritization (unit)."""

from __future__ import annotations

import sys
from collections import deque
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from constants.crawl import (  # noqa: E402
    PAGE_TYPE_CART,
    PAGE_TYPE_HOME,
    PAGE_TYPE_OTHER,
    PAGE_TYPE_PRODUCT,
    PAGE_TYPES,
)
from modules.crawl.page_types import (  # noqa: E402
    classify_page_type,
    prioritize_urls,
    shopify_seed_targets,
)
from modules.crawl.service import _enqueue_discovered_links  # noqa: E402
from types import SimpleNamespace  # noqa: E402


def main() -> None:
    assert PAGE_TYPES == {
        PAGE_TYPE_HOME,
        PAGE_TYPE_PRODUCT,
        PAGE_TYPE_CART,
        PAGE_TYPE_OTHER,
    }

    assert classify_page_type("https://shop.example.com/") == PAGE_TYPE_HOME
    assert classify_page_type("https://shop.example.com") == PAGE_TYPE_HOME
    assert (
        classify_page_type("https://shop.example.com/products/blue-tee")
        == PAGE_TYPE_PRODUCT
    )
    assert classify_page_type("https://shop.example.com/cart") == PAGE_TYPE_CART
    assert classify_page_type("https://shop.example.com/cart/") == PAGE_TYPE_CART
    assert (
        classify_page_type("https://shop.example.com/collections/all")
        == PAGE_TYPE_OTHER
    )
    assert classify_page_type("https://shop.example.com/pages/about") == PAGE_TYPE_OTHER

    seed = "https://shop.example.com/"
    targets = shopify_seed_targets(seed)
    assert any(classify_page_type(u) == PAGE_TYPE_CART for u in targets), targets

    mixed = [
        "https://shop.example.com/pages/about",
        "https://shop.example.com/products/a",
        "https://shop.example.com/blogs/news",
        "https://shop.example.com/cart",
        "https://shop.example.com/products/b",
        "https://shop.example.com/collections/sale",
    ]
    ordered = prioritize_urls(mixed)
    types = [classify_page_type(u) for u in ordered]
    # product first, then cart, then other
    assert types[0] == PAGE_TYPE_PRODUCT, types
    assert PAGE_TYPE_CART in types[:3], types
    assert types.index(PAGE_TYPE_PRODUCT) < types.index(PAGE_TYPE_CART)
    assert max(i for i, t in enumerate(types) if t == PAGE_TYPE_PRODUCT) < types.index(
        PAGE_TYPE_OTHER
    )

    # Enqueue from homepage HTML: cart + product should land ahead of blog
    html = """
    <html><body>
      <a href="/blogs/news">News</a>
      <a href="/products/demo-mug">Mug</a>
      <a href="/cart">Cart</a>
      <a href="/pages/about">About</a>
    </body></html>
    """
    page = SimpleNamespace(
        status="fetched",
        html_excerpt=html,
        url="https://shop.example.com/",
    )
    seen: set[str] = {"https://shop.example.com/"}
    queue: deque[tuple[str, int]] = deque()
    _enqueue_discovered_links(
        page=page,  # type: ignore[arg-type]
        seed_host="shop.example.com",
        depth=0,
        max_depth=2,
        seen=seen,
        queue=queue,
        max_seen=50,
        disallows=[],
        product_candidates=0,
        max_product_candidates=6,
    )
    queued_urls = [u for u, _d in queue]
    queued_types = [classify_page_type(u) for u in queued_urls]
    assert PAGE_TYPE_CART in queued_types, queued_urls
    assert PAGE_TYPE_PRODUCT in queued_types, queued_urls
    # Checklist crawl skips blogs/about — only cart + product priority links.
    assert PAGE_TYPE_OTHER not in queued_types, queued_urls
    assert queued_types.index(PAGE_TYPE_PRODUCT) < queued_types.index(PAGE_TYPE_CART)

    from modules.crawl.service import _ensure_shopify_targets  # noqa: E402

    seen2: set[str] = {"https://shop.example.com/"}
    queue2: deque[tuple[str, int]] = deque()
    added = _ensure_shopify_targets(
        seed_url="https://shop.example.com/",
        seen=seen2,
        queue=queue2,
        max_seen=50,
        disallows=[],
        preferred_product_url="https://shop.example.com/products/demo-mug",
    )
    assert added >= 2
    assert classify_page_type(queue2[0][0]) == PAGE_TYPE_PRODUCT
    assert any(classify_page_type(u) == PAGE_TYPE_CART for u, _ in queue2)

    print(
        "day3 shopify crawl OK",
        "types",
        sorted(PAGE_TYPES),
        "queued",
        queued_types,
        "cart_seed",
        added,
    )


if __name__ == "__main__":
    main()
