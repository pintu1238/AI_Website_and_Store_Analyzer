import { CHECKLIST_POINTS } from "@/constants/shopifyChecklist";

import type { ExampleCatalogEntry, PlacementRule } from "./types";
import { CART_TEMPLATES } from "./cartTemplates";
import { PDP_TEMPLATES } from "./pdpTemplates";
import { TRUST_TEMPLATES } from "./trustTemplates";
import { URGENCY_TEMPLATES } from "./urgencyTemplates";

const PLACEMENT: Record<string, PlacementRule> = {
  announcement_countdown: {
    summary: "Very top bar — above logo / nav",
    detail:
      "Full-width announcement strip. Never replace the main nav. Timer must be live or clearly updating.",
    why: "Deadline pressure lifts click-through on the active promo without cluttering the hero.",
  },
  limited_time_offer: {
    summary: "Homepage or collection — above the fold or just under hero",
    detail: "3–4 products, countdown, and a single Shop Now CTA.",
    why: "Bundles scarcity + product proof so shoppers act before the window closes.",
  },
  low_stock: {
    summary: "Product page — directly above Add to Cart",
    detail: "Honest inventory urgency only when stock is actually low.",
    why: "Real scarcity near ATC reduces hesitation on in-stock variants.",
  },
  qty_discount: {
    summary: "Product page — near buy box / quantity selector",
    detail: "Buy 1 / 2 / 3 packages with progressive savings.",
    why: "Makes the better deal obvious and raises average order value.",
  },
  sticky_atc: {
    summary: "Product page — sticky while scrolling",
    detail: "Keep ATC (+ price) visible on long PDPs without covering content badly.",
    why: "Removes scroll friction so intent can convert from any depth on the page.",
  },
  review_videos: {
    summary: "PDP mid-page — near reviews / UGC",
    detail: "3–4 short customer videos, not studio-only ads.",
    why: "Moving UGC builds authenticity faster than static claims alone.",
  },
  payment_logos: {
    summary: "Near ATC, reviews, or cart/checkout trust row",
    detail: "Accepted cards + wallets as quiet trust marks.",
    why: "Familiar pay marks reduce checkout anxiety at the decision point.",
  },
  reviews_section: {
    summary: "PDP — dedicated reviews block",
    detail: "Stars, breakdown, verified-buyer signals.",
    why: "Structured social proof answers objections before they bounce.",
  },
  photo_reviews: {
    summary: "Inside reviews — photo gallery / filter",
    detail: "Customer-uploaded photos, not only brand studio shots.",
    why: "Real photos close the gap between listing and expectation.",
  },
  rating_above_title: {
    summary: "PDP buy box — above product title",
    detail: "Average stars + review count as social proof.",
    why: "Instant credibility before shoppers even read the title.",
  },
  brand_marquee: {
    summary: "Deep homepage — Shop by brand section (~5)",
    detail:
      "Uniform brand cards (Apple, boAt, Sony…) after hero, products, story, and FAQ — never in the header or announcement bar.",
    why: "Familiar brand marks build instant trust once shoppers already have product context.",
  },
  trust_benefits: {
    summary: "Homepage hero footer or PDP under ATC",
    detail: "Shipping, secure pay, money-back, support in one clear row.",
    why: "Risk-reversal cues remove the last blockers to buy.",
  },
  pdp_basics: {
    summary: "Entire PDP buy box",
    detail: "Title, price/discount, stock, category, ratings, sales proof.",
    why: "A complete buy box answers who/what/price/stock before the scroll.",
  },
  product_faq: {
    summary: "PDP — below fold accordion",
    detail: "Product, shipping, and returns questions.",
    why: "Preempts support tickets and keeps uncertain buyers on-page.",
  },
  benefit_bullets: {
    summary: "PDP — beside / under buy box",
    detail: "3–5 concrete benefit bullets, not fluff.",
    why: "Scannable benefits beat long paragraphs for mobile shoppers.",
  },
  color_size: {
    summary: "PDP — variant selectors",
    detail: "Clear swatches and sizes; selected state obvious.",
    why: "Obvious selection reduces mis-adds and abandoned ATCs.",
  },
  comparison: {
    summary: "PDP mid-page",
    detail: "Our product vs typical alternatives — honest rows.",
    why: "Frames value against alternatives so price feels justified.",
  },
  how_to_use: {
    summary: "PDP mid/lower page",
    detail: "3–5 illustrated steps with short copy.",
    why: "Usage clarity boosts confidence for first-time buyers.",
  },
  cart_layout: {
    summary: "Cart page / drawer",
    detail: "Line items, qty, subtotal, checkout — no confusion.",
    why: "A clear cart path cuts drop-off right before payment.",
  },
  footer_faq: {
    summary: "Site-wide — just above the footer",
    detail: "Not only on PDP; storefront FAQ band above footer.",
    why: "Store-wide answers reduce exit when shoppers still have doubts.",
  },
  related_products: {
    summary: "PDP and/or cart — below main content",
    detail: "You May Also Like / FBT style grid.",
    why: "Relevant upsells lift AOV without forcing a hard sell.",
  },
  wishlist: {
    summary: "PDP — near title or ATC",
    detail: "Save-to-wishlist control, logged-in or email capture.",
    why: "Captures intent when shoppers are not ready to buy today.",
  },
  express_pay: {
    summary: "Cart / checkout — near pay CTA",
    detail: "Shop Pay, Apple Pay, Google Pay, or PayPal one-click.",
    why: "One-tap wallets shorten checkout and recover mobile abandoners.",
  },
};

function emptyEntry(
  code: string,
  label: string,
  group: ExampleCatalogEntry["group"],
): ExampleCatalogEntry {
  return {
    code,
    label,
    group,
    placement: PLACEMENT[code] ?? {
      summary: "See checklist description",
      detail: "Placement guide ships with this checklist point.",
      why: "Fixes a conversion gap called out by the audit checklist.",
    },
    templates: [],
  };
}

/** All 23 codes registered; template packs fill styles. */
export const EXAMPLE_CATALOG: Record<string, ExampleCatalogEntry> = Object.fromEntries(
  CHECKLIST_POINTS.map((point) => [
    point.code,
    emptyEntry(point.code, point.label, point.group),
  ]),
) as Record<string, ExampleCatalogEntry>;

/** Urgency 25 + Trust 35 + PDP 30 + Cart 25 = 115. */
for (const [code, templates] of Object.entries({
  ...URGENCY_TEMPLATES,
  ...TRUST_TEMPLATES,
  ...PDP_TEMPLATES,
  ...CART_TEMPLATES,
})) {
  if (EXAMPLE_CATALOG[code]) {
    EXAMPLE_CATALOG[code] = {
      ...EXAMPLE_CATALOG[code],
      templates,
    };
  }
}
