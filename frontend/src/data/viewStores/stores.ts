import type { ViewStoreId } from "./types";

export type LiveStoreMeta = {
  id: ViewStoreId;
  name: string;
  /** Public myshopify origin (proxy target only — never open in a new tab from UI) */
  origin: string;
};

export const LIVE_STORES: Record<ViewStoreId, LiveStoreMeta> = {
  corepulse: {
    id: "corepulse",
    name: "COREPULSE",
    origin: "https://y9yn6k-me.myshopify.com",
  },
  auraflow: {
    id: "auraflow",
    name: "AURAFLOW",
    origin: "https://6cr3ph-it.myshopify.com",
  },
};

export const LIVE_STORE_LIST = Object.values(LIVE_STORES);

export function isViewStoreId(raw: string): raw is ViewStoreId {
  return raw === "corepulse" || raw === "auraflow";
}

/** Same-origin embed URL so the store renders inside our app (Shopify blocks direct iframes). */
export function storeEmbedPath(
  storeId: ViewStoreId,
  path = "/",
  hash?: string,
): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  const base =
    clean === "/"
      ? `/store-embed/${storeId}`
      : `/store-embed/${storeId}${clean}`;
  return hash ? `${base}${hash.startsWith("#") ? hash : `#${hash}`}` : base;
}
