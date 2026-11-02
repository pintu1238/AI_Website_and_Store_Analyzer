export type ViewStoreId = "corepulse" | "auraflow";

/** Live Shopify deep-link shown in View Store (max 2 per checklist point). */
export type ViewStoreLink = {
  id: string;
  storeId: ViewStoreId;
  /** Store brand label */
  storeName: string;
  /** Where the feature appears on that page */
  where: string;
  /** Storefront path e.g. /products/foo or /pages/faq */
  path: string;
  /** Section hash including # — iframe scrolls here on load */
  hash?: string;
};

export type ViewStoreEntry = {
  code: string;
  label: string;
  links: ViewStoreLink[];
};
