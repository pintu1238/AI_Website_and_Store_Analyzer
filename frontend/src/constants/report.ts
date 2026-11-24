export const AUDIT_CATEGORIES = [
  {
    key: "sale_urgency",
    label: "Sale Urgency",
    hrefStub: "categories/sale_urgency",
    imageSrc: "/images/checklist-groups/urgency-sq.jpg",
    darkImageSrc: "/images/checklist-groups/urgency-sq-dark.jpg",
  },
  {
    key: "stock_pressure",
    label: "Stock Pressure",
    hrefStub: "categories/stock_pressure",
    imageSrc: "/images/checklist-groups/urgency-sq.jpg",
    darkImageSrc: "/images/checklist-groups/urgency-sq-dark.jpg",
  },
  {
    key: "buy_bar",
    label: "Buy Bar",
    hrefStub: "categories/buy_bar",
    imageSrc: "/images/checklist-groups/urgency-sq.jpg",
    darkImageSrc: "/images/checklist-groups/urgency-sq-dark.jpg",
  },
  {
    key: "social_proof",
    label: "Social Proof",
    hrefStub: "categories/social_proof",
    imageSrc: "/images/checklist-groups/trust-sq.jpg",
    darkImageSrc: "/images/checklist-groups/trust-sq-dark.jpg",
  },
  {
    key: "brand_trust",
    label: "Brand Trust",
    hrefStub: "categories/brand_trust",
    imageSrc: "/images/checklist-groups/trust-sq.jpg",
    darkImageSrc: "/images/checklist-groups/trust-sq-dark.jpg",
  },
  {
    key: "product_clarity",
    label: "Product Clarity",
    hrefStub: "categories/product_clarity",
    imageSrc: "/images/checklist-groups/pdp-sq-v4.jpg",
    darkImageSrc: "/images/checklist-groups/pdp-sq-dark-v4.jpg",
  },
  {
    key: "product_education",
    label: "Product Education",
    hrefStub: "categories/product_education",
    imageSrc: "/images/checklist-groups/pdp-sq-v4.jpg",
    darkImageSrc: "/images/checklist-groups/pdp-sq-dark-v4.jpg",
  },
  {
    key: "discovery",
    label: "Discovery",
    hrefStub: "categories/discovery",
    imageSrc: "/images/checklist-groups/cart-sq.jpg",
    darkImageSrc: "/images/checklist-groups/cart-sq-dark.jpg",
  },
  {
    key: "checkout_ease",
    label: "Checkout Ease",
    hrefStub: "categories/checkout_ease",
    imageSrc: "/images/checklist-groups/cart-sq.jpg",
    darkImageSrc: "/images/checklist-groups/cart-sq-dark.jpg",
  },
] as const;

export type AuditCategoryKey = (typeof AUDIT_CATEGORIES)[number]["key"];
