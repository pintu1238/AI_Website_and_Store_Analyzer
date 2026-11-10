import {
  CHECKLIST_POINTS,
  CHECKLIST_TOTAL_POINTS,
  computeChecklistScore,
  type ChecklistGroup,
} from "@/constants/shopifyChecklist";
import type { ChecklistRow } from "@/components/audit/ChecklistPanel";

/** Demo Shopify teardown — static, no login / API. */
export const SAMPLE_REPORT = {
  storeName: "Northwind Supply Co.",
  domain: "northwind-demo.myshopify.com",
  url: "https://northwind-demo.myshopify.com/",
  formulaVersion: "0.5.0-shopify-checklist",
  summary:
    "Demo teardown: solid trust signals on the product page, but urgency and cart helpers are thin — the highest-leverage fixes sit above the fold.",
  pagesFetched: 3,
  pagesCount: 3,
  strengths: [
    "Star rating sits above the product title",
    "Payment logos visible near the buy box",
    "Product FAQ accordion is present",
    "Cart layout shows quantity and subtotal clearly",
  ],
  weaknesses: [
    "No announcement-bar countdown",
    "Low-stock urgency missing above Add to Cart",
    "No free-shipping progress cue in cart",
    "Wishlist control not detected",
  ],
  /** Present checklist codes for a believable mid-score store. */
  presentCodes: [
    "sticky_atc",
    "payment_logos",
    "reviews_section",
    "rating_above_title",
    "trust_benefits",
    "pdp_basics",
    "product_faq",
    "benefit_bullets",
    "color_size",
    "cart_layout",
    "footer_faq",
    "related_products",
  ] as const,
} as const;

const PRESENT = new Set<string>(SAMPLE_REPORT.presentCodes);

export const SAMPLE_OVERALL_SCORE = computeChecklistScore([
  ...SAMPLE_REPORT.presentCodes,
]);

export function sampleChecklistRows(group?: ChecklistGroup): ChecklistRow[] {
  const points = group
    ? CHECKLIST_POINTS.filter((p) => p.group === group)
    : [...CHECKLIST_POINTS];
  return points.map((point) => {
    const present = PRESENT.has(point.code);
    return {
      code: point.code,
      label: point.label,
      present,
      description: point.description,
      marks: point.marks,
      finding_code: present ? null : `missing_${point.code}`,
      detail: present
        ? null
        : `Not detected on the demo crawl — add this to lift ${point.group} score.`,
    };
  });
}

export function sampleGroupScore(group: ChecklistGroup): number {
  const codes = CHECKLIST_POINTS.filter((p) => p.group === group).map(
    (p) => p.code,
  );
  const hit = codes.filter((code) => PRESENT.has(code)).length;
  if (codes.length === 0) return 0;
  return Math.round((hit * 1000) / codes.length) / 10;
}

export const SAMPLE_GROUP_SCORES: Record<ChecklistGroup, number> = {
  sale_urgency: sampleGroupScore("sale_urgency"),
  stock_pressure: sampleGroupScore("stock_pressure"),
  buy_bar: sampleGroupScore("buy_bar"),
  social_proof: sampleGroupScore("social_proof"),
  brand_trust: sampleGroupScore("brand_trust"),
  product_clarity: sampleGroupScore("product_clarity"),
  product_education: sampleGroupScore("product_education"),
  discovery: sampleGroupScore("discovery"),
  checkout_ease: sampleGroupScore("checkout_ease"),
};

export const SAMPLE_PRESENT_COUNT = SAMPLE_REPORT.presentCodes.length;
export const SAMPLE_TOTAL_POINTS = CHECKLIST_TOTAL_POINTS;
