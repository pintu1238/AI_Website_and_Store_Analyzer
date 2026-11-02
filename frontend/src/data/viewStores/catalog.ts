import { CHECKLIST_POINTS } from "@/constants/shopifyChecklist";

import { storeEmbedPath } from "./stores";
import type { ViewStoreEntry, ViewStoreId, ViewStoreLink } from "./types";

/** Max live stores shown per checklist point */
export const VIEW_STORE_MAX = 2;

/** COREPULSE (creatine) — y9yn6k-me */
const COREPULSE_PDP = "/products/super-micronized-creatine-monohydrate";

/** AURAFLOW (earbuds) — 6cr3ph-it */
const AURAFLOW_PDP = "/products/eb-mp-catalog-001";

/**
 * Stable section-key hashes. Live Shopify ids look like
 * `shopify-section-template--123__tc_mp_marquee` — the embed scroll
 * script matches by `__{key}` suffix.
 */
const HASH = {
  countdown: "#shopify-section-ls_announcement",
  faq: "#shopify-section-flytek_faq",
  reviews: "#shopify-section-flytek_reviews",
  marquee: "#shopify-section-tc_mp_marquee",
  trust: "#shopify-section-eb_mp_trust_bar",
  related: "#shopify-section-flytek_you_may_also_like",
  watch: "#shopify-section-flytek_watch_shop",
  safeCheckout: "#shopify-section-ls_safe_checkout",
  promo: "#shopify-section-eb_mp_promo_bento",
  main: "#shopify-section-main",
  header: "#shopify-section-tc_mp_header",
  pdpTrust: "#shopify-section-ls_pdp_trust_row",
} as const;

const STORE_NAME: Record<ViewStoreId, string> = {
  corepulse: "COREPULSE",
  auraflow: "AURAFLOW",
};

type LinkInput = {
  storeId: ViewStoreId;
  where: string;
  path: string;
  hash?: string;
};

/** Build 1–2 links — only stores that actually ship this section. */
function links(code: string, items: LinkInput[]): ViewStoreLink[] {
  return items.slice(0, VIEW_STORE_MAX).map((item) => ({
    id: `${code}_${item.storeId}`,
    storeId: item.storeId,
    storeName: STORE_NAME[item.storeId],
    where: item.where,
    path: item.path,
    hash: item.hash,
  }));
}

/**
 * ONLY checklist codes that exist on at least one of the two live demo stores.
 * If a section is missing on both COREPULSE and AURAFLOW → omit the key entirely
 * so View Store button does not render (no creatine, no earbuds).
 *
 * Theme evidence:
 * - brand_marquee / related / wishlist → AURAFLOW only
 * - footer FAQ page / qty bundles / how-to / safe checkout → COREPULSE only
 * - sticky ATC / comparison / color-size / low-stock / express pay → not in
 *   published templates for either demo → no View Store
 */
const LINKS: Record<string, ViewStoreLink[]> = {
  announcement_countdown: links("announcement_countdown", [
    {
      storeId: "corepulse",
      where: "Top announcement bar — live countdown timer",
      path: "/",
      hash: HASH.countdown,
    },
    {
      storeId: "auraflow",
      where: "Top announcement bar — countdown timer",
      path: "/",
      hash: HASH.countdown,
    },
  ]),

  limited_time_offer: links("limited_time_offer", [
    {
      storeId: "corepulse",
      where: "Homepage — Deals of the Day band",
      path: "/",
    },
    {
      storeId: "auraflow",
      where: "Homepage — promo bento under hero",
      path: "/",
      hash: HASH.promo,
    },
  ]),

  qty_discount: links("qty_discount", [
    {
      storeId: "corepulse",
      where: "PDP — 1 / 2 / 3 tub volume bundles",
      path: COREPULSE_PDP,
      hash: HASH.main,
    },
  ]),

  review_videos: links("review_videos", [
    {
      storeId: "corepulse",
      where: "Watch & shop / UGC video strip",
      path: "/",
      hash: HASH.watch,
    },
    {
      storeId: "auraflow",
      where: "Watch & shop video strip",
      path: "/",
      hash: HASH.watch,
    },
  ]),

  payment_logos: links("payment_logos", [
    {
      storeId: "corepulse",
      where: "Footer — Guaranteed Safe Checkout logos",
      path: "/",
      hash: HASH.safeCheckout,
    },
  ]),

  reviews_section: links("reviews_section", [
    {
      storeId: "corepulse",
      where: "PDP — Customer reviews block",
      path: COREPULSE_PDP,
      hash: HASH.reviews,
    },
    {
      storeId: "auraflow",
      where: "PDP — reviews with star breakdown",
      path: AURAFLOW_PDP,
      hash: HASH.reviews,
    },
  ]),

  photo_reviews: links("photo_reviews", [
    {
      storeId: "corepulse",
      where: "PDP reviews — customer photo gallery",
      path: COREPULSE_PDP,
      hash: HASH.reviews,
    },
    {
      storeId: "auraflow",
      where: "PDP reviews — photo UGC",
      path: AURAFLOW_PDP,
      hash: HASH.reviews,
    },
  ]),

  rating_above_title: links("rating_above_title", [
    {
      storeId: "corepulse",
      where: "PDP — stars + sold count above title",
      path: COREPULSE_PDP,
      hash: HASH.main,
    },
    {
      storeId: "auraflow",
      where: "PDP buy box — rating above title",
      path: AURAFLOW_PDP,
      hash: HASH.main,
    },
  ]),

  brand_marquee: links("brand_marquee", [
    {
      storeId: "auraflow",
      where: "Homepage — scrolling brand / media logo marquee",
      path: "/",
      hash: HASH.marquee,
    },
  ]),

  trust_benefits: links("trust_benefits", [
    {
      storeId: "auraflow",
      where: "Homepage — trust bar",
      path: "/",
      hash: HASH.trust,
    },
    {
      storeId: "corepulse",
      where: "PDP — trust row under buy box",
      path: COREPULSE_PDP,
      hash: HASH.pdpTrust,
    },
  ]),

  pdp_basics: links("pdp_basics", [
    {
      storeId: "corepulse",
      where: "Full PDP buy box — title, price, stock, proof",
      path: COREPULSE_PDP,
      hash: HASH.main,
    },
    {
      storeId: "auraflow",
      where: "Product page basics",
      path: AURAFLOW_PDP,
      hash: HASH.main,
    },
  ]),

  product_faq: links("product_faq", [
    {
      storeId: "corepulse",
      where: "PDP — FAQs accordion",
      path: COREPULSE_PDP,
      hash: HASH.faq,
    },
    {
      storeId: "auraflow",
      where: "PDP — product FAQ section",
      path: AURAFLOW_PDP,
      hash: HASH.faq,
    },
  ]),

  benefit_bullets: links("benefit_bullets", [
    {
      storeId: "corepulse",
      where: "PDP buy box — benefit bullets under price",
      path: COREPULSE_PDP,
      hash: HASH.main,
    },
    {
      storeId: "auraflow",
      where: "PDP — key benefit list near ATC",
      path: AURAFLOW_PDP,
      hash: HASH.main,
    },
  ]),

  how_to_use: links("how_to_use", [
    {
      storeId: "corepulse",
      where: "PDP accordion — How It Works / Serving steps",
      path: COREPULSE_PDP,
      hash: HASH.main,
    },
  ]),

  cart_layout: links("cart_layout", [
    {
      storeId: "corepulse",
      where: "Cart — lines, qty, subtotal, checkout",
      path: "/cart",
    },
    {
      storeId: "auraflow",
      where: "Cart layout",
      path: "/cart",
    },
  ]),

  footer_faq: links("footer_faq", [
    {
      storeId: "corepulse",
      where: "FAQ page — site-wide questions above footer",
      path: "/pages/faq",
    },
  ]),

  related_products: links("related_products", [
    {
      storeId: "auraflow",
      where: "PDP — You may also like strip",
      path: AURAFLOW_PDP,
      hash: HASH.related,
    },
  ]),

  wishlist: links("wishlist", [
    {
      storeId: "auraflow",
      where: "Header wishlist + wishlist page",
      path: "/pages/wishlist",
      hash: HASH.header,
    },
  ]),
};

/** Codes with no demo on either store — View Store stays hidden. */
const NO_DEMO_CODES = [
  "low_stock",
  "sticky_atc",
  "color_size",
  "comparison",
  "express_pay",
] as const;

const LABEL_BY_CODE = Object.fromEntries(
  CHECKLIST_POINTS.map((p) => [p.code, p.label]),
) as Record<string, string>;

export function normalizeViewStoreCode(raw?: string | null): string | null {
  if (!raw) return null;
  const code = raw.trim().toLowerCase();
  if (code in LINKS && (LINKS[code]?.length ?? 0) > 0) return code;
  return null;
}

export function getViewStoreEntry(raw?: string | null): ViewStoreEntry | null {
  const code = normalizeViewStoreCode(raw);
  if (!code) return null;
  const mapped = LINKS[code]?.slice(0, VIEW_STORE_MAX) ?? [];
  if (mapped.length === 0) return null;
  return {
    code,
    label: LABEL_BY_CODE[code] ?? code,
    links: mapped,
  };
}

export function hasViewStoreLinks(raw?: string | null): boolean {
  return Boolean(getViewStoreEntry(raw)?.links.length);
}

/** True when neither demo store has this section. */
export function viewStoreUnavailable(raw?: string | null): boolean {
  if (!raw) return true;
  const code = raw.trim().toLowerCase();
  if ((NO_DEMO_CODES as readonly string[]).includes(code)) return true;
  return !(code in LINKS) || (LINKS[code]?.length ?? 0) === 0;
}

export function viewStoreHref(code: string, storeId?: string): string {
  const q = storeId ? `?store=${encodeURIComponent(storeId)}` : "";
  return `/view-store/${encodeURIComponent(code)}${q}`;
}

export function embedSrcForLink(link: ViewStoreLink): string {
  return storeEmbedPath(link.storeId, link.path, link.hash);
}
