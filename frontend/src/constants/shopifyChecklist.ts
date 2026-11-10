/** Shopify store conversion checklist — mirrors backend `constants/shopify_checklist.py`. */

export const CHECKLIST_GROUPS = [
  "sale_urgency",
  "stock_pressure",
  "buy_bar",
  "social_proof",
  "brand_trust",
  "product_clarity",
  "product_education",
  "discovery",
  "checkout_ease",
] as const;

export type ChecklistGroup = (typeof CHECKLIST_GROUPS)[number];

export const CHECKLIST_TOTAL_POINTS = 23;
export const POINTS_PER_ITEM = 100 / CHECKLIST_TOTAL_POINTS;

export type ChecklistPoint = {
  code: string;
  label: string;
  group: ChecklistGroup;
  marks: number;
  description: string;
};

export const CHECKLIST_POINTS: readonly ChecklistPoint[] = [
  {
    code: "announcement_countdown",
    label: "Announcement Bar Countdown",
    group: "sale_urgency",
    marks: POINTS_PER_ITEM,
    description: "Limited-time offer countdown in the announcement bar.",
  },
  {
    code: "limited_time_offer",
    label: "Limited-Time Offer Section",
    group: "sale_urgency",
    marks: POINTS_PER_ITEM,
    description: "Sale section with 3–4 products, countdown, and Shop Now.",
  },
  {
    code: "low_stock",
    label: "Low-Stock Notification",
    group: "stock_pressure",
    marks: POINTS_PER_ITEM,
    description: "Low-stock urgency message above Add to Cart.",
  },
  {
    code: "qty_discount",
    label: "Quantity-Based Discounts",
    group: "stock_pressure",
    marks: POINTS_PER_ITEM,
    description: "Buy 1 / 2 / 3 package pricing with progressive discounts.",
  },
  {
    code: "sticky_atc",
    label: "Sticky Add to Cart",
    group: "buy_bar",
    marks: POINTS_PER_ITEM,
    description: "Add to Cart stays visible while scrolling the product page.",
  },
  {
    code: "review_videos",
    label: "Customer Review Videos",
    group: "social_proof",
    marks: POINTS_PER_ITEM,
    description: "3–4 customer review / UGC videos on the product experience.",
  },
  {
    code: "reviews_section",
    label: "Customer Reviews Section",
    group: "social_proof",
    marks: POINTS_PER_ITEM,
    description: "Reviews with star breakdown and verified-buyer signals.",
  },
  {
    code: "photo_reviews",
    label: "Photo Reviews",
    group: "social_proof",
    marks: POINTS_PER_ITEM,
    description:
      "Customer-uploaded review photos (not only studio images) — e.g. “with photos” filter or UGC gallery in reviews.",
  },
  {
    code: "rating_above_title",
    label: "Rating Above Product Title",
    group: "social_proof",
    marks: POINTS_PER_ITEM,
    description: "Star rating and social-proof text above the product title.",
  },
  {
    code: "payment_logos",
    label: "Payment Method Logos",
    group: "brand_trust",
    marks: POINTS_PER_ITEM,
    description: "Accepted payment logos shown near reviews or checkout trust area.",
  },
  {
    code: "brand_marquee",
    label: "Brand / Media Logo Marquee",
    group: "brand_trust",
    marks: POINTS_PER_ITEM,
    description: "Continuously moving brand or media logo slider.",
  },
  {
    code: "trust_benefits",
    label: "Trust Benefits Section",
    group: "brand_trust",
    marks: POINTS_PER_ITEM,
    description: "Shipping, secure payments, money-back, and support benefits.",
  },
  {
    code: "pdp_basics",
    label: "Product Page Basics",
    group: "product_clarity",
    marks: POINTS_PER_ITEM,
    description: "Title, pricing/discount, stock, category, ratings, and sales count.",
  },
  {
    code: "benefit_bullets",
    label: "Product Benefit Bullets",
    group: "product_clarity",
    marks: POINTS_PER_ITEM,
    description: "Key benefit bullets that build trust near the buy box.",
  },
  {
    code: "color_size",
    label: "Color and Size Selectors",
    group: "product_clarity",
    marks: POINTS_PER_ITEM,
    description: "Clickable color swatches and size options where applicable.",
  },
  {
    code: "product_faq",
    label: "Product Page FAQ",
    group: "product_education",
    marks: POINTS_PER_ITEM,
    description: "FAQ accordion covering product, shipping, and returns questions.",
  },
  {
    code: "comparison",
    label: "Comparison Section",
    group: "product_education",
    marks: POINTS_PER_ITEM,
    description: "Our product vs standard alternatives comparison block.",
  },
  {
    code: "how_to_use",
    label: "How-to-Use Steps",
    group: "product_education",
    marks: POINTS_PER_ITEM,
    description: "Step-by-step product usage section with images and short copy.",
  },
  {
    code: "related_products",
    label: "Related Products",
    group: "discovery",
    marks: POINTS_PER_ITEM,
    description: "You May Also Like / Frequently Bought Together style sections.",
  },
  {
    code: "wishlist",
    label: "Wishlist",
    group: "discovery",
    marks: POINTS_PER_ITEM,
    description: "Save-to-wishlist control for favourite products.",
  },
  {
    code: "cart_layout",
    label: "Cart Layout",
    group: "checkout_ease",
    marks: POINTS_PER_ITEM,
    description: "Cart shows product details, quantity, subtotal, and checkout.",
  },
  {
    code: "footer_faq",
    label: "FAQ Above Footer",
    group: "checkout_ease",
    marks: POINTS_PER_ITEM,
    description: "Site-wide FAQ section just above the footer.",
  },
  {
    code: "express_pay",
    label: "Express Pay Wallets",
    group: "checkout_ease",
    marks: POINTS_PER_ITEM,
    description:
      "One-click wallets near cart/checkout: Shop Pay, Apple Pay, Google Pay, or PayPal.",
  },
] as const;

export function groupPointCodes(group: ChecklistGroup): string[] {
  return CHECKLIST_POINTS.filter((point) => point.group === group).map(
    (point) => point.code,
  );
}

export function computeChecklistScore(presentCodes: readonly string[]): number {
  const known = new Set(CHECKLIST_POINTS.map((point) => point.code));
  const hit = presentCodes.filter((code) => known.has(code)).length;
  return Math.round((hit * 1000) / CHECKLIST_TOTAL_POINTS) / 10;
}
