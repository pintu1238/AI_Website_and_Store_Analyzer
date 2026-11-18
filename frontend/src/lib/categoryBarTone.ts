/** Progress bar + dot fill per checklist group (always distinct, even at score 0). */
const CATEGORY_BAR_FILL: Record<string, string> = {
  sale_urgency: "bg-[#dc2626]",
  stock_pressure: "bg-[#ea580c]",
  buy_bar: "bg-[#f59e0b]",
  social_proof: "bg-[#2563eb]",
  brand_trust: "bg-[#1d4ed8]",
  product_clarity: "bg-[#c4f542]",
  product_education: "bg-[#84cc16]",
  discovery: "bg-[#65a30d]",
  checkout_ease: "bg-[#637a1c]",
  urgency: "bg-[#dc2626]",
  trust: "bg-[#2563eb]",
  pdp: "bg-[#c4f542]",
  cart: "bg-[#637a1c]",
};

export function categoryBarTone(key: string, _value?: number | null): string {
  return CATEGORY_BAR_FILL[key] ?? "bg-[#6b7280]";
}
