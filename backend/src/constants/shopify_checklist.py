"""Shopify store conversion checklist (Notes PDF + express pay → equal-weight)."""

from __future__ import annotations

from dataclasses import dataclass


CHECKLIST_GROUPS = ("urgency", "trust", "pdp", "cart")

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
        group="urgency",
        marks=POINTS_PER_ITEM,
        description="Limited-time offer countdown in the announcement bar.",
    ),
    ChecklistPoint(
        code="limited_time_offer",
        label="Limited-Time Offer Section",
        group="urgency",
        marks=POINTS_PER_ITEM,
        description="Sale section with 3–4 products, countdown, and Shop Now.",
    ),
    ChecklistPoint(
        code="low_stock",
        label="Low-Stock Notification",
        group="urgency",
        marks=POINTS_PER_ITEM,
        description="Low-stock urgency message above Add to Cart.",
    ),
    ChecklistPoint(
        code="qty_discount",
        label="Quantity-Based Discounts",
        group="urgency",
        marks=POINTS_PER_ITEM,
        description="Buy 1 / 2 / 3 package pricing with progressive discounts.",
    ),
    ChecklistPoint(
        code="sticky_atc",
        label="Sticky Add to Cart",
        group="urgency",
        marks=POINTS_PER_ITEM,
        description="Add to Cart stays visible while scrolling the product page.",
    ),
    ChecklistPoint(
        code="review_videos",
        label="Customer Review Videos",
        group="trust",
        marks=POINTS_PER_ITEM,
        description="3–4 customer review / UGC videos on the product experience.",
    ),
    ChecklistPoint(
        code="payment_logos",
        label="Payment Method Logos",
        group="trust",
        marks=POINTS_PER_ITEM,
        description="Accepted payment logos shown near reviews or checkout trust area.",
    ),
    ChecklistPoint(
        code="reviews_section",
        label="Customer Reviews Section",
        group="trust",
        marks=POINTS_PER_ITEM,
        description="Reviews with star breakdown and verified-buyer signals.",
    ),
    ChecklistPoint(
        code="photo_reviews",
        label="Photo Reviews",
        group="trust",
        marks=POINTS_PER_ITEM,
        description=(
            "Customer-uploaded review photos (not only studio images) — "
            "e.g. “with photos” filter or UGC image gallery in reviews."
        ),
    ),
    ChecklistPoint(
        code="rating_above_title",
        label="Rating Above Product Title",
        group="trust",
        marks=POINTS_PER_ITEM,
        description="Star rating and social-proof text above the product title.",
    ),
    ChecklistPoint(
        code="brand_marquee",
        label="Brand / Media Logo Marquee",
        group="trust",
        marks=POINTS_PER_ITEM,
        description="Continuously moving brand or media logo slider.",
    ),
    ChecklistPoint(
        code="trust_benefits",
        label="Trust Benefits Section",
        group="trust",
        marks=POINTS_PER_ITEM,
        description="Shipping, secure payments, money-back, and support benefits.",
    ),
    ChecklistPoint(
        code="pdp_basics",
        label="Product Page Basics",
        group="pdp",
        marks=POINTS_PER_ITEM,
        description="Title, pricing/discount, stock, category, ratings, and sales count.",
    ),
    ChecklistPoint(
        code="product_faq",
        label="Product Page FAQ",
        group="pdp",
        marks=POINTS_PER_ITEM,
        description="FAQ accordion covering product, shipping, and returns questions.",
    ),
    ChecklistPoint(
        code="benefit_bullets",
        label="Product Benefit Bullets",
        group="pdp",
        marks=POINTS_PER_ITEM,
        description="Key benefit bullets that build trust near the buy box.",
    ),
    ChecklistPoint(
        code="color_size",
        label="Color and Size Selectors",
        group="pdp",
        marks=POINTS_PER_ITEM,
        description="Clickable color swatches and size options where applicable.",
    ),
    ChecklistPoint(
        code="comparison",
        label="Comparison Section",
        group="pdp",
        marks=POINTS_PER_ITEM,
        description="Our product vs standard alternatives comparison block.",
    ),
    ChecklistPoint(
        code="how_to_use",
        label="How-to-Use Steps",
        group="pdp",
        marks=POINTS_PER_ITEM,
        description="Step-by-step product usage section with images and short copy.",
    ),
    ChecklistPoint(
        code="cart_layout",
        label="Cart Layout",
        group="cart",
        marks=POINTS_PER_ITEM,
        description="Cart shows product details, quantity, subtotal, and checkout.",
    ),
    ChecklistPoint(
        code="footer_faq",
        label="FAQ Above Footer",
        group="cart",
        marks=POINTS_PER_ITEM,
        description="Site-wide FAQ section just above the footer.",
    ),
    ChecklistPoint(
        code="related_products",
        label="Related Products",
        group="cart",
        marks=POINTS_PER_ITEM,
        description="You May Also Like / Frequently Bought Together style sections.",
    ),
    ChecklistPoint(
        code="wishlist",
        label="Wishlist",
        group="cart",
        marks=POINTS_PER_ITEM,
        description="Save-to-wishlist control for favourite products.",
    ),
    ChecklistPoint(
        code="express_pay",
        label="Express Pay Wallets",
        group="cart",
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
