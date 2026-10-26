/** Shopify store conversion checklist — mirrors backend `constants/shopify_checklist.py`. */

export const CHECKLIST_GROUPS = ["urgency", "trust", "pdp", "cart"] as const;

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
    label: "Announcement bar countdown",
    group: "urgency",
    marks: POINTS_PER_ITEM,
    description: "Limited-time offer countdown in the announcement bar.",
  },
  {
    code: "limited_time_offer",
    label: "Limited-time offer section",
    group: "urgency",
    marks: POINTS_PER_ITEM,
    description: "Sale section with 3–4 products, countdown, and Shop Now.",
  },
  {
    code: "low_stock",
    label: "Low-stock notification",
    group: "urgency",
    marks: POINTS_PER_ITEM,
    description: "Low-stock urgency message above Add to Cart.",
  },
  {
    code: "qty_discount",
    label: "Quantity-based discounts",
    group: "urgency",
    marks: POINTS_PER_ITEM,
    description: "Buy 1 / 2 / 3 package pricing with progressive discounts.",
  },
  {
    code: "sticky_atc",
    label: "Sticky Add to Cart",
    group: "urgency",
    marks: POINTS_PER_ITEM,
    description: "Add to Cart stays visible while scrolling the product page.",
  },
  {
    code: "review_videos",
    label: "Customer review videos",
    group: "trust",
    marks: POINTS_PER_ITEM,
    description: "3–4 customer review / UGC videos on the product experience.",
  },
  {
    code: "payment_logos",
    label: "Payment method logos",
    group: "trust",
    marks: POINTS_PER_ITEM,
    description: "Accepted payment logos shown near reviews or checkout trust area.",
  },
  {
    code: "reviews_section",
    label: "Customer reviews section",
    group: "trust",
    marks: POINTS_PER_ITEM,
    description: "Reviews with star breakdown and verified-buyer signals.",
  },
  {
    code: "photo_reviews",
    label: "Photo reviews",
    group: "trust",
    marks: POINTS_PER_ITEM,
    description:
      "Customer-uploaded review photos (not only studio images) — e.g. “with photos” filter or UGC gallery in reviews.",
  },
  {
    code: "rating_above_title",
    label: "Rating above product title",
    group: "trust",
    marks: POINTS_PER_ITEM,
    description: "Star rating and social-proof text above the product title.",
  },
  {
    code: "brand_marquee",
    label: "Brand / media logo marquee",
    group: "trust",
    marks: POINTS_PER_ITEM,
    description: "Continuously moving brand or media logo slider.",
  },
  {
    code: "trust_benefits",
    label: "Trust benefits section",
    group: "trust",
    marks: POINTS_PER_ITEM,
    description: "Shipping, secure payments, money-back, and support benefits.",
  },
  {
    code: "pdp_basics",
    label: "Product page basics",
    group: "pdp",
    marks: POINTS_PER_ITEM,
    description: "Title, pricing/discount, stock, category, ratings, and sales count.",
  },
  {
    code: "product_faq",
    label: "Product page FAQ",
    group: "pdp",
    marks: POINTS_PER_ITEM,
    description: "FAQ accordion covering product, shipping, and returns questions.",
  },
  {
    code: "benefit_bullets",
    label: "Product benefit bullets",
    group: "pdp",
    marks: POINTS_PER_ITEM,
    description: "Key benefit bullets that build trust near the buy box.",
  },
  {
    code: "color_size",
    label: "Color and size selectors",
    group: "pdp",
    marks: POINTS_PER_ITEM,
    description: "Clickable color swatches and size options where applicable.",
  },
  {
    code: "comparison",
    label: "Comparison section",
    group: "pdp",
    marks: POINTS_PER_ITEM,
    description: "Our product vs standard alternatives comparison block.",
  },
  {
    code: "how_to_use",
    label: "How-to-use steps",
    group: "pdp",
    marks: POINTS_PER_ITEM,
    description: "Step-by-step product usage section with images and short copy.",
  },
  {
    code: "cart_layout",
    label: "Cart layout",
    group: "cart",
    marks: POINTS_PER_ITEM,
    description: "Cart shows product details, quantity, subtotal, and checkout.",
  },
  {
    code: "footer_faq",
    label: "FAQ above footer",
    group: "cart",
    marks: POINTS_PER_ITEM,
    description: "Site-wide FAQ section just above the footer.",
  },
  {
    code: "related_products",
    label: "Related products",
    group: "cart",
    marks: POINTS_PER_ITEM,
    description: "You May Also Like / Frequently Bought Together style sections.",
  },
  {
    code: "wishlist",
    label: "Wishlist",
    group: "cart",
    marks: POINTS_PER_ITEM,
    description: "Save-to-wishlist control for favourite products.",
  },
  {
    code: "express_pay",
    label: "Express pay wallets",
    group: "cart",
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
