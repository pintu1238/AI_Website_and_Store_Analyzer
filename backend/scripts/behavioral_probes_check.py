"""Layer 2 — local Playwright behavior probe smoke check."""

from __future__ import annotations

import sys
import tempfile
import uuid
from pathlib import Path
from types import SimpleNamespace

BACKEND_SRC = Path(__file__).resolve().parents[1] / "src"
sys.path.insert(0, str(BACKEND_SRC))

from modules.engines.behavioral import (  # noqa: E402
    BEHAVIORAL_CODES,
    run_behavioral_probes,
)
from modules.engines.shopify_conversion import detect_present_codes  # noqa: E402

PRODUCT_HTML = """<!doctype html>
<html><body style="height:3000px">
  <h1>Blue Tee</h1>
  <section class="product-faq faq accordion">
    <h2>FAQ</h2>
    <details><summary>Shipping?</summary><p>2-3 days</p></details>
    <details><summary>Returns?</summary><p>30 days</p></details>
  </section>
  <section id="reviews" class="customer-reviews yotpo">
    <h2>Customer reviews</h2>
    <div class="rating-breakdown">5 star (80%)</div>
    <div class="review verified-buyer">Great product — 42 reviews</div>
  </section>
  <div class="shopify-payment-button additional-checkout-buttons" data-shopify="payment-button">
    <button aria-label="Shop Pay">Shop Pay</button>
  </div>
  <form class="product-form"><button name="add" type="submit">Add to Cart</button></form>
  <div id="sticky-atc" class="buy-bar" style="position:fixed;top:0;left:0;right:0;padding:12px;background:#111;display:none">
    <button>Add to Cart</button>
  </div>
  <script>
    window.addEventListener("scroll", () => {
      const bar = document.getElementById("sticky-atc");
      if (!bar) return;
      bar.style.display = window.scrollY > 200 ? "block" : "none";
    });
  </script>
</body></html>
"""

HOME_HTML = """<!doctype html>
<html><body>
  <main><h1>Home</h1></main>
  <section class="site-faq" id="faq">
    <h2>Frequently asked questions</h2>
    <details><summary>Orders?</summary><p>Track online</p></details>
  </section>
  <footer class="site-footer">Help shipping returns</footer>
</body></html>
"""

EMPTY_HTML = """<!doctype html><html><body><h1>Plain</h1><p>Hello</p></body></html>"""


def _page(*, url: str, page_type: str, html: str, depth: int = 0) -> SimpleNamespace:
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


def _file_url(path: Path) -> str:
    return path.resolve().as_uri()


def main() -> None:
    assert "sticky_atc" in BEHAVIORAL_CODES

    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        product_path = root / "product.html"
        home_path = root / "home.html"
        empty_path = root / "empty.html"
        product_path.write_text(PRODUCT_HTML, encoding="utf-8")
        home_path.write_text(HOME_HTML, encoding="utf-8")
        empty_path.write_text(EMPTY_HTML, encoding="utf-8")

        audit = SimpleNamespace(id=uuid.uuid4())
        rich_pages = [
            _page(url=_file_url(home_path), page_type="home", html=HOME_HTML),
            _page(
                url=_file_url(product_path),
                page_type="product",
                html=PRODUCT_HTML,
                depth=1,
            ),
        ]
        present = run_behavioral_probes(
            audit, rich_pages, allow_file_urls=True  # type: ignore[arg-type]
        )
        expected = {
            "sticky_atc",
            "product_faq",
            "footer_faq",
            "express_pay",
            "reviews_section",
        }
        missing = sorted(expected - present)
        assert not missing, f"behavioral missed: {missing}; got={sorted(present)}"

        empty_pages = [
            _page(url=_file_url(empty_path), page_type="home", html=EMPTY_HTML),
            _page(
                url=_file_url(empty_path),
                page_type="product",
                html=EMPTY_HTML,
                depth=1,
            ),
        ]
        empty_present = run_behavioral_probes(
            audit, empty_pages, allow_file_urls=True  # type: ignore[arg-type]
        )
        assert empty_present == set(), empty_present

        # OR-merge into Layer 1 detect_present_codes
        setattr(audit, "_behavioral_present", {"sticky_atc"})
        plain = [
            _page(url="https://shop.example.com/", page_type="home", html=EMPTY_HTML),
            _page(
                url="https://shop.example.com/products/x",
                page_type="product",
                html=EMPTY_HTML,
                depth=1,
            ),
        ]
        merged = detect_present_codes(audit, plain)  # type: ignore[arg-type]
        assert "sticky_atc" in merged

    print("behavioral probes OK", sorted(present))


if __name__ == "__main__":
    main()
