/** Progress bar + dot fill per checklist group (always distinct, even at score 0). */
const CATEGORY_BAR_FILL: Record<string, string> = {
  urgency: "bg-[#dc2626]",
  trust: "bg-[#2563eb]",
  pdp: "bg-[#c4f542]",
  cart: "bg-[#637a1c]",
};

export function categoryBarTone(key: string, _value?: number | null): string {
  return CATEGORY_BAR_FILL[key] ?? "bg-[#6b7280]";
}