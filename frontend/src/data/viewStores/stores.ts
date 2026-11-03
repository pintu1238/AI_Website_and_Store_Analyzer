/**
 * Legacy live Shopify targets for /store-embed (removed Day 9).
 * Kept so the proxy route still typechecks until cutover.
 */
export type LegacyShopifyStoreId = "corepulse" | "auraflow";

export type LiveStoreMeta = {
  id: LegacyShopifyStoreId;
  name: string;
  origin: string;
};

export const LIVE_STORES: Record<LegacyShopifyStoreId, LiveStoreMeta> = {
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

export function isViewStoreId(raw: string): raw is LegacyShopifyStoreId {
  return raw === "corepulse" || raw === "auraflow";
}

export function storeEmbedPath(
  storeId: LegacyShopifyStoreId,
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
