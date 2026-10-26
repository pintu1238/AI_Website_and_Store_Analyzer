"""Human-readable scoring notes for Shopify checklist category reports."""

CATEGORY_HOW_SCORED: dict[str, str] = {
    "urgency": (
        "Equal-weight checklist (5 of 23 points). Present = full marks for "
        "announcement countdown, limited-time offer block, low-stock notice, "
        "quantity discounts (Buy 1/2/3), and sticky Add to Cart. Absent = 0."
    ),
    "trust": (
        "Equal-weight checklist (7 of 23 points). Present = full marks for "
        "review videos, payment logos, reviews section, photo reviews, "
        "rating above title, brand/media marquee, and trust benefits. Absent = 0."
    ),
    "pdp": (
        "Equal-weight checklist (6 of 23 points). Present = full marks for "
        "PDP basics, product FAQ, benefit bullets, color/size selectors, "
        "comparison section, and how-to-use steps. Absent = 0."
    ),
    "cart": (
        "Equal-weight checklist (5 of 23 points). Present = full marks for "
        "cart layout, FAQ above footer, related products, wishlist, and "
        "express pay wallets (Shop Pay / Apple Pay / Google Pay / PayPal). "
        "Absent = 0. Overall store score = (present / 23) × 100."
    ),
}
