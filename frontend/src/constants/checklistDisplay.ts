import type { ChecklistGroup } from "@/constants/shopifyChecklist";
import { CHECKLIST_POINTS } from "@/constants/shopifyChecklist";
import { normalizeExampleCode } from "@/data/exampleTemplates";

export const GROUP_LABELS: Record<ChecklistGroup | string, string> = {
  urgency: "Urgency",
  trust: "Trust",
  pdp: "Product Page",
  cart: "Site & Cart",
};

export function checklistGroupFromCode(code?: string | null): ChecklistGroup | null {
  const normalized = normalizeExampleCode(code);
  if (!normalized) return null;
  const point = CHECKLIST_POINTS.find((p) => p.code === normalized);
  return point?.group ?? null;
}

export function resolveGroupLabel(categoryOrKey?: string | null): string {
  if (!categoryOrKey) return "Checklist";
  const key = categoryOrKey.toLowerCase();
  return GROUP_LABELS[key] ?? categoryOrKey;
}