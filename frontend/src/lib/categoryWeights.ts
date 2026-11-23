import {
  CHECKLIST_GROUPS,
  CHECKLIST_POINTS,
  CHECKLIST_TOTAL_POINTS,
  type ChecklistGroup,
} from "@/constants/shopifyChecklist";

/**
 * Integer percents per checklist group that always sum to 100
 * (largest remainder method — matches backend CATEGORY_WEIGHTS).
 */
export function computeCategoryWeightPercents(): Record<ChecklistGroup, number> {
  const rows = CHECKLIST_GROUPS.map((group) => {
    const pointCount = CHECKLIST_POINTS.filter((p) => p.group === group).length;
    const exact = (pointCount / CHECKLIST_TOTAL_POINTS) * 100;
    const floor = Math.floor(exact);
    return { group, floor, remainder: exact - floor };
  });

  let assigned = rows.reduce((sum, row) => sum + row.floor, 0);
  const extra = 100 - assigned;
  const ranked = [...rows].sort((a, b) => b.remainder - a.remainder);

  const out = Object.fromEntries(
    rows.map((row) => [row.group, row.floor]),
  ) as Record<ChecklistGroup, number>;

  for (let i = 0; i < extra; i++) {
    const group = ranked[i % ranked.length].group;
    out[group] += 1;
  }

  return out;
}

export function categoryWeightLabel(group: ChecklistGroup): string {
  const percents = computeCategoryWeightPercents();
  return `${percents[group]}%`;
}

export function categoryWeightPercent(group: ChecklistGroup): number {
  return computeCategoryWeightPercents()[group];
}