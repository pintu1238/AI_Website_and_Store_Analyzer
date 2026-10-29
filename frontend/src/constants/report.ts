export const AUDIT_CATEGORIES = [
  { key: "urgency", label: "Urgency", hrefStub: "categories/urgency" },
  { key: "trust", label: "Trust", hrefStub: "categories/trust" },
  { key: "pdp", label: "Product Page", hrefStub: "categories/pdp" },
  { key: "cart", label: "Site & Cart", hrefStub: "categories/cart" },
] as const;

export type AuditCategoryKey = (typeof AUDIT_CATEGORIES)[number]["key"];
