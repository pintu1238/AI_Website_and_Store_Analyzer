"""Shopify store conversion checklist (23 equal-weight points → 9 overview groups)."""

from __future__ import annotations

from dataclasses import dataclass


CHECKLIST_GROUPS = (
    "sale_urgency",
    "stock_pressure",
    "buy_bar",
    "social_proof",
    "brand_trust",
    "product_clarity",
    "product_education",
    "discovery",
    "checkout_ease",
)

CHECKLIST_TOTAL_POINTS = 23
POINTS_PER_ITEM = 100 / CHECKLIST_TOTAL_POINTS  # ≈ 4.3478


@dataclass(frozen=True)
class ChecklistPoint:
    code: str
    label: str
    group: str
    marks: float
    description: str


CHECKLIST_POINTS: tuple[ChecklistPoint, ...] = (
    ChecklistPoint(
        code="announcement_countdown",
        label="Announcement Bar Countdown",
        group="sale_urgency",
        marks=POINTS_PER_ITEM,
        description="Limited-time offer countdown in the announcement bar.",
    ),
    ChecklistPoint(
        code="limited_time_offer",
        label="Limited-Time Offer Section",
        group="sale_urgency",
        marks=POINTS_PER_ITEM,
        description="Sale section with 3–4 products, countdown, and Shop Now.",
    ),
    ChecklistPoint(
        code="low_stock",
        label="Low-Stock Notification",
        group="stock_pressure",
        marks=POINTS_PER_ITEM,
        description="Low-stock urgency message above Add to Cart.",
    ),
    ChecklistPoint(
        code="qty_discount",
        label="Quantity-Based Discounts",
        group="stock_pressure",
        marks=POINTS_PER_ITEM,
        description="Buy 1 / 2 / 3 package pricing with progressive discounts.",
    ),
    ChecklistPoint(
        code="sticky_atc",
        label="Sticky Add to Cart",
        group="buy_bar",
        marks=POINTS_PER_ITEM,
        description="Add to Cart stays visible while scrolling the product page.",
    ),
    ChecklistPoint(
        code="review_videos",
        label="Customer Review Videos",
        group="social_proof",
        marks=POINTS_PER_ITEM,
        description="3–4 customer review / UGC videos on the product experience.",
    ),
    ChecklistPoint(
        code="reviews_section",
        label="Customer Reviews Section",
        group="social_proof",
        marks=POINTS_PER_ITEM,
        description="Reviews with star breakdown and verified-buyer signals.",
    ),
    ChecklistPoint(
        code="photo_reviews",
        label="Photo Reviews",
        group="social_proof",
        marks=POINTS_PER_ITEM,
        description=(
            "Customer-uploaded review photos (not only studio images) — "
            "e.g. “with photos” filter or UGC image gallery in reviews."
        ),
    ),
    ChecklistPoint(
        code="rating_above_title",
        label="Rating Above Product Title",
        group="social_proof",
        marks=POINTS_PER_ITEM,
        description="Star rating and social-proof text above the product title.",
    ),
    ChecklistPoint(
        code="payment_logos",
        label="Payment Method Logos",
        group="brand_trust",
        marks=POINTS_PER_ITEM,
        description="Accepted payment logos shown near reviews or checkout trust area.",
    ),
    ChecklistPoint(
        code="brand_marquee",
        label="Brand / Media Logo Marquee",
        group="brand_trust",
        marks=POINTS_PER_ITEM,
        description="Continuously moving brand or media logo slider.",
    ),
    ChecklistPoint(
        code="trust_benefits",
        label="Trust Benefits Section",
        group="brand_trust",
        marks=POINTS_PER_ITEM,
        description="Shipping, secure payments, money-back, and support benefits.",
    ),
    ChecklistPoint(
        code="pdp_basics",
        label="Product Page Basics",
        group="product_clarity",
        marks=POINTS_PER_ITEM,
        description="Title, pricing/discount, stock, category, ratings, and sales count.",
    ),
    ChecklistPoint(
        code="benefit_bullets",
        label="Product Benefit Bullets",
        group="product_clarity",
        marks=POINTS_PER_ITEM,
        description="Key benefit bullets that build trust near the buy box.",
    ),
    ChecklistPoint(
        code="color_size",
        label="Color and Size Selectors",
        group="product_clarity",
        marks=POINTS_PER_ITEM,
        description="Clickable color swatches and size options where applicable.",
    ),
    ChecklistPoint(
        code="product_faq",
        label="Product Page FAQ",
        group="product_education",
        marks=POINTS_PER_ITEM,
        description="FAQ accordion covering product, shipping, and returns questions.",
    ),
    ChecklistPoint(
        code="comparison",
        label="Comparison Section",
        group="product_education",
        marks=POINTS_PER_ITEM,
        description="Our product vs standard alternatives comparison block.",
    ),
    ChecklistPoint(
        code="how_to_use",
        label="How-to-Use Steps",
        group="product_education",
        marks=POINTS_PER_ITEM,
        description="Step-by-step product usage section with images and short copy.",
    ),
    ChecklistPoint(
        code="related_products",
        label="Related Products",
        group="discovery",
        marks=POINTS_PER_ITEM,
        description="You May Also Like / Frequently Bought Together style sections.",
    ),
    ChecklistPoint(
        code="wishlist",
        label="Wishlist",
        group="discovery",
        marks=POINTS_PER_ITEM,
        description="Save-to-wishlist control for favourite products.",
    ),
    ChecklistPoint(
        code="cart_layout",
        label="Cart Layout",
        group="checkout_ease",
        marks=POINTS_PER_ITEM,
        description="Cart shows product details, quantity, subtotal, and checkout.",
    ),
    ChecklistPoint(
        code="footer_faq",
        label="FAQ Above Footer",
        group="checkout_ease",
        marks=POINTS_PER_ITEM,
        description="Site-wide FAQ section just above the footer.",
    ),
    ChecklistPoint(
        code="express_pay",
        label="Express Pay Wallets",
        group="checkout_ease",
        marks=POINTS_PER_ITEM,
        description=(
            "One-click wallets near cart/checkout: Shop Pay, Apple Pay, "
            "Google Pay, or PayPal."
        ),
    ),
)

CHECKLIST_POINT_BY_CODE: dict[str, ChecklistPoint] = {
    point.code: point for point in CHECKLIST_POINTS
}


def group_point_codes(group: str) -> tuple[str, ...]:
    return tuple(point.code for point in CHECKLIST_POINTS if point.group == group)
