export const AUDIT_CATEGORIES = [
  {
    key: "urgency",
    label: "Urgency",
    hrefStub: "categories/urgency",
    imageSrc: "/images/checklist-groups/urgency-sq.jpg",
    darkImageSrc: "/images/checklist-groups/urgency-sq-dark.jpg",
  },
  {
    key: "trust",
    label: "Trust",
    hrefStub: "categories/trust",
    imageSrc: "/images/checklist-groups/trust-sq.jpg",
    darkImageSrc: "/images/checklist-groups/trust-sq-dark.jpg",
  },
  {
    key: "pdp",
    label: "Product Page",
    hrefStub: "categories/pdp",
    imageSrc: "/images/checklist-groups/pdp-sq-v4.jpg",
    darkImageSrc: "/images/checklist-groups/pdp-sq-dark-v4.jpg",
  },
  {
    key: "cart",
    label: "Site & Cart",
    hrefStub: "categories/cart",
    imageSrc: "/images/checklist-groups/cart-sq.jpg",
    darkImageSrc: "/images/checklist-groups/cart-sq-dark.jpg",
  },
] as const;

export type AuditCategoryKey = (typeof AUDIT_CATEGORIES)[number]["key"];
