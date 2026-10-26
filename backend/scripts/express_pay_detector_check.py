"""Unit check: express_pay detector catches wallet markup."""

from __future__ import annotations

import sys
import uuid
from pathlib import Path
from types import SimpleNamespace

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from modules.engines.detectors.site_cart import detect_express_pay  # noqa: E402


def _page(html: str, *, page_type: str = "cart") -> SimpleNamespace:
    return SimpleNamespace(
        id=uuid.uuid4(),
        url="https://demo.myshopify.com/cart",
        normalized_url="https://demo.myshopify.com/cart",
        page_type=page_type,
        status="fetched",
        html_excerpt=html,
        title="Cart",
        depth=1,
    )


def main() -> None:
    audit = SimpleNamespace(id=uuid.uuid4())

    positive = _page(
        """
        <div class="additional-checkout-buttons">
          <div class="shopify-payment-button">
            <button aria-label="Buy with Shop Pay">Shop Pay</button>
            <button class="apple-pay-button">Apple Pay</button>
          </div>
        </div>
        """
    )
    assert detect_express_pay(audit, [positive]) is True

    paypal = _page(
        '<iframe src="https://www.paypal.com/sdk/js?client-id=demo"></iframe>'
    )
    assert detect_express_pay(audit, [paypal]) is True

    negative = _page(
        """
        <form action="/cart">
          <button name="checkout">Checkout</button>
          <img alt="Visa Mastercard" src="/payments.png" />
        </form>
        """
    )
    assert detect_express_pay(audit, [negative]) is False

    print("express_pay detector OK")


if __name__ == "__main__":
    main()
