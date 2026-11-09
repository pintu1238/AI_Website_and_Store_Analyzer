/**
 * Map missing Shopify checklist codes → sticky markers on a homepage frame.
 * Positions are % of the viewport mock (not pixel-perfect DOM — creative teardown).
 */

import { toHeadingCase } from "@/lib/headingCase";

export type AnnotationMarker = {
  id: string;
  code: string;
  label: string;
  /** 0–100 from left */
  x: number;
  /** 0–100 from top */
  y: number;
  tone: "urgency" | "trust" | "pdp" | "cart";
};

type MarkerDef = Omit<AnnotationMarker, "id"> & { priority: number };

/** Prefer these when many items are missing (max ~5 on screen). */
const MARKER_DEFS: Record<string, MarkerDef> = {
  announcement_countdown: {
    code: "announcement_countdown",
    label: "Urgency missing here — no countdown bar",
    x: 50,
    y: 6,
    tone: "urgency",
    priority: 1,
  },
  limited_time_offer: {
    code: "limited_time_offer",
    label: "No limited-time offer block above the fold",
    x: 28,
    y: 22,
    tone: "urgency",
    priority: 2,
  },
  low_stock: {
    code: "low_stock",
    label: "Low-stock cue missing near Add to Cart",
    x: 78,
    y: 48,
    tone: "urgency",
    priority: 1,
  },
  sticky_atc: {
    code: "sticky_atc",
    label: "Sticky ATC not detected",
    x: 82,
    y: 62,
    tone: "urgency",
    priority: 4,
  },
  qty_discount: {
    code: "qty_discount",
    label: "No quantity-discount packages",
    x: 72,
    y: 40,
    tone: "urgency",
    priority: 5,
  },
  payment_logos: {
    code: "payment_logos",
    label: "Trust gap — payment logos missing near ATC",
    x: 74,
    y: 56,
    tone: "trust",
    priority: 1,
  },
  rating_above_title: {
    code: "rating_above_title",
    label: "Stars missing above the product title",
    x: 70,
    y: 32,
    tone: "trust",
    priority: 2,
  },
  reviews_section: {
    code: "reviews_section",
    label: "Reviews / social proof thin here",
    x: 35,
    y: 72,
    tone: "trust",
    priority: 3,
  },
  photo_reviews: {
    code: "photo_reviews",
    label: "Photo reviews missing — add customer UGC images",
    x: 42,
    y: 76,
    tone: "trust",
    priority: 2,
  },
  trust_benefits: {
    code: "trust_benefits",
    label: "Shipping / money-back trust row missing",
    x: 50,
    y: 68,
    tone: "trust",
    priority: 3,
  },
  brand_marquee: {
    code: "brand_marquee",
    label: "No brand / media logo strip",
    x: 50,
    y: 18,
    tone: "trust",
    priority: 6,
  },
  benefit_bullets: {
    code: "benefit_bullets",
    label: "Benefit bullets missing near buy box",
    x: 76,
    y: 44,
    tone: "pdp",
    priority: 4,
  },
  product_faq: {
    code: "product_faq",
    label: "PDP FAQ not found below the fold",
    x: 40,
    y: 78,
    tone: "pdp",
    priority: 5,
  },
  related_products: {
    code: "related_products",
    label: "Related products / upsells missing",
    x: 50,
    y: 88,
    tone: "cart",
    priority: 4,
  },
  wishlist: {
    code: "wishlist",
    label: "Wishlist control not detected",
    x: 88,
    y: 34,
    tone: "cart",
    priority: 6,
  },
  express_pay: {
    code: "express_pay",
    label: "Express pay missing — add Shop Pay / Apple Pay / PayPal",
    x: 78,
    y: 84,
    tone: "cart",
    priority: 2,
  },
};

const MAX_MARKERS = 5;

export function missingCodesFromFindings(
  findings: { code?: string | null }[],
): string[] {
  const out: string[] = [];
  for (const f of findings) {
    const code = (f.code || "").trim();
    if (!code.startsWith("missing_")) continue;
    out.push(code.slice("missing_".length));
  }
  return out;
}

export function buildScreenshotAnnotations(
  missingCodes: readonly string[],
  limit = MAX_MARKERS,
): AnnotationMarker[] {
  const unique = [...new Set(missingCodes.filter(Boolean))];
  const ranked = unique
    .map((code) => MARKER_DEFS[code])
    .filter((d): d is MarkerDef => Boolean(d))
    .sort((a, b) => a.priority - b.priority)
    .slice(0, limit);

  return ranked.map((def) => ({
    id: def.code,
    code: def.code,
    label: toHeadingCase(def.label),
    x: def.x,
    y: def.y,
    tone: def.tone,
  }));
}

export const TONE_CLASS: Record<AnnotationMarker["tone"], string> = {
  urgency: "border-rose-400 bg-rose-500 text-white",
  trust: "border-amber-400 bg-amber-500 text-white",
  pdp: "border-sky-400 bg-sky-600 text-white",
  cart: "border-violet-400 bg-violet-600 text-white",
};
