"""Day 6–7: PDP + Site/cart detectors; full 21-point rich HTML pass."""

from __future__ import annotations

import sys
import uuid
from pathlib import Path
from types import SimpleNamespace

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from constants.shopify_checklist import CHECKLIST_TOTAL_POINTS  # noqa: E402
from modules.engines.detectors import ACTIVE_DETECTORS  # noqa: E402
from modules.engines.detectors.pdp import PDP_DETECTORS  # noqa: E402
from modules.engines.detectors.site_cart import SITE_CART_DETECTORS  # noqa: E402
from modules.engines.runner import default_engines  # noqa: E402
from modules.engines.scoring import (  # noqa: E402
    compute_checklist_score,
    compute_overall_score,
)
from modules.engines.shopify_conversion import (  # noqa: E402
    DETECTORS,
    detect_present_codes,
)

# Reuse Day 4–5 fixtures + extend for PDP/cart
HOME_RICH = """
<html><body>
  <div class="announcement-bar" data-countdown="true">
    Sale ends in 02 days 04 hours 11 mins 05 seconds
  </div>
  <section class="limited-time-offer sale-section">
    <h2>Limited-time offer</h2>
    <div class="countdown-timer">Ends in 12:00:00</div>
    <a class="product-card" href="/products/a">A</a>
    <a class="product-card" href="/products/b">B</a>
    <a class="product-card" href="/products/c">C</a>
    <a href="/collections/sale">Shop Now</a>
  </section>
  <div class="logo-slider marquee brand-logos">As seen in Forbes Vogue</div>
  <section class="trust-benefits">
    <div>Fast shipping 2-3 days</div>
    <div>Secure payments</div>
    <div>Money-back guarantee</div>
    <div>24/7 customer support</div>
  </section>
  <img alt="Visa" src="/visa.svg"/>
  <img alt="PayPal" src="/paypal.svg"/>
  <section class="site-faq" id="faq">
    <h2>Frequently asked questions</h2>
    <details><summary>Shipping?</summary><p>2-3 days</p></details>
    <details><summary>Returns?</summary><p>30 days</p></details>
    <details><summary>Orders?</summary><p>Track online</p></details>
  </section>
  <footer class="site-footer">FAQ help shipping returns</footer>
</body></html>
"""

PRODUCT_RICH = """
<html><body>
  <nav class="breadcrumb"><a href="/collections/tees">Tees</a></nav>
  <div class="product-rating">★★★★★ 4.8/5 – Loved by 1000+ Happy Customers</div>
  <h1 class="product__title">Blue Tee</h1>
  <div class="price">$40 <s class="compare-at">$60</s></div>
  <p class="availability">In stock · 1200+ sold</p>
  <p class="low-stock">Only 3 left in stock — selling fast!</p>
  <div class="qty-packages">
    <button>Buy 1</button><button>Buy 2</button><button>Buy 3 — best value</button>
  </div>
  <div class="variant-color">
    <span class="swatch color-swatch" data-option="Color">Blue</span>
    <span class="swatch">Red</span>
  </div>
  <div class="size-selector" data-option="Size">
    <button>S</button><button>M</button><button>L</button>
  </div>
  <div class="benefits key-features">
    <h3>Why you'll love it</h3>
    <ul>
      <li>Soft cotton</li>
      <li>Durable stitch</li>
      <li>Everyday fit</li>
      <li>Easy wash</li>
    </ul>
  </div>
  <div class="sticky-atc" style="position:sticky;bottom:0">
    <button>Add to Cart</button>
  </div>
  <button class="wishlist" aria-label="Add to wishlist">Wishlist</button>
  <section class="product-faq faq accordion">
    <h2>FAQ</h2>
    <details><summary>How does it work?</summary><p>Wear daily</p></details>
    <details><summary>What's included?</summary><p>One tee</p></details>
    <details><summary>Shipping and returns?</summary><p>Free returns</p></details>
  </section>
  <section class="comparison ours-vs">
    <h2>Compare us vs others</h2>
    <table><tr><th>Us</th><th>Others</th></tr>
    <tr><td>Soft</td><td>Rough</td></tr></table>
  </section>
  <section class="how-to-use steps">
    <h2>How to use</h2>
    <ol>
      <li>Step 1 — Unbox</li>
      <li>Step 2 — Wear</li>
      <li>Step 3 — Wash cold</li>
    </ol>
  </section>
  <section id="reviews" class="customer-reviews">
    <h2>Customer reviews</h2>
    <div class="rating-breakdown">5 star (80%) 4 star (15%)</div>
    <div class="review verified-buyer">Great product
      <img class="review-photo" alt="Customer photo" src="/ugc-photo-1.jpg"/>
    </div>
    <div class="review">Works well
      <img class="review-image" alt="Buyer photo" src="/ugc-photo-2.jpg"/>
    </div>
    <button aria-label="Photo reviews">With photos</button>
  </section>
  <section class="video-reviews">
    <h3>Customer review videos</h3>
    <iframe src="https://www.youtube.com/embed/abc123"></iframe>
    <video src="/ugc1.mp4"></video>
  </section>
  <div class="payment-icons">We accept Visa Mastercard Shop Pay</div>
  <div class="shopify-payment-button additional-checkout-buttons" data-shopify="payment-button">
    <button aria-label="Shop Pay">Shop Pay</button>
    <button aria-label="Apple Pay">Apple Pay</button>
  </div>
  <section class="related-products you-may-also-like">
    <h2>You may also like</h2>
    <a href="/products/hat">Hat</a>
    <a href="/products/socks">Socks</a>
  </section>
</body></html>
"""

CART_RICH = """
<html><body>
  <div class="cart">
    <div class="cart-item line-item">
      <a href="/products/blue-tee">Blue Tee</a>
      <div class="quantity">Qty <button>-</button> 1 <button>+</button></div>
    </div>
    <div class="cart-subtotal">Subtotal $40</div>
    <a class="checkout" href="/checkout">Checkout</a>
    <div class="additional-checkout-buttons shopify-payment-button">
      <button aria-label="Shop Pay">Buy with Shop Pay</button>
      <button aria-label="Google Pay">Google Pay</button>
    </div>
  </div>
</body></html>
"""

EMPTY = "<html><body><h1>Plain store</h1><p>Hello</p></body></html>"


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


def main() -> None:
    assert len(PDP_DETECTORS) == 6
    assert len(SITE_CART_DETECTORS) == 5
    assert len(ACTIVE_DETECTORS) == 23
    assert len(DETECTORS) == CHECKLIST_TOTAL_POINTS == 23
    for code, fn in ACTIVE_DETECTORS.items():
        assert DETECTORS[code] is fn or DETECTORS[code].__name__ == fn.__name__
        assert DETECTORS[code].__name__ != "_stub_missing", code

    stub_left = [
        code for code, fn in DETECTORS.items() if fn.__name__ == "_stub_missing"
    ]
    assert stub_left == [], stub_left

    audit = SimpleNamespace(id=uuid.uuid4())
    empty_pages = [
        _page(url="https://shop.example.com/", page_type="home", html=EMPTY),
        _page(
            url="https://shop.example.com/products/x",
            page_type="product",
            html=EMPTY,
            depth=1,
        ),
        _page(
            url="https://shop.example.com/cart",
            page_type="cart",
            html=EMPTY,
            depth=1,
        ),
    ]
    empty_present = detect_present_codes(audit, empty_pages)  # type: ignore[arg-type]
    assert empty_present == set(), empty_present

    rich_pages = [
        _page(url="https://shop.example.com/", page_type="home", html=HOME_RICH),
        _page(
            url="https://shop.example.com/products/blue-tee",
            page_type="product",
            html=PRODUCT_RICH,
            depth=1,
        ),
        _page(
            url="https://shop.example.com/cart",
            page_type="cart",
            html=CART_RICH,
            depth=1,
        ),
    ]
    present = detect_present_codes(audit, rich_pages)  # type: ignore[arg-type]
    missing = sorted(set(ACTIVE_DETECTORS) - present)
    assert not missing, f"missed: {missing}; got={sorted(present)}"
    assert len(present) == 23

    scores = {}
    findings_total = 0
    for engine in default_engines():
        result = engine.run(audit, rich_pages)  # type: ignore[arg-type]
        scores[result.category] = result.score
        findings_total += len(result.findings)
    assert scores == {
        "sale_urgency": 100.0,
        "stock_pressure": 100.0,
        "buy_bar": 100.0,
        "social_proof": 100.0,
        "brand_trust": 100.0,
        "product_clarity": 100.0,
        "product_education": 100.0,
        "discovery": 100.0,
        "checkout_ease": 100.0,
    }, scores
    assert findings_total == 0
    assert float(compute_checklist_score(present)) == 100.0
    assert float(compute_overall_score(scores) or 0) == 100.0

    print(
        "day6_7 detectors OK",
        "all_23_present",
        sorted(present),
        "scores",
        scores,
    )


if __name__ == "__main__":
    main()
