"use client";

import { ChevronDown, Clock, Shield, ShoppingBag, ShoppingCart } from "lucide-react";
import { useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";

import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { Button } from "@/components/ui/Button";
import { AUDIT_CATEGORY_PREVIEWS } from "@/data/auditCategories";
import {
  CHECKLIST_POINTS,
  CHECKLIST_TOTAL_POINTS,
  type ChecklistGroup,
} from "@/constants/shopifyChecklist";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

const GROUP_ICONS: Record<ChecklistGroup, LucideIcon> = {
  urgency: Clock,
  trust: Shield,
  pdp: ShoppingBag,
  cart: ShoppingCart,
};

const EXAMPLE_SCORE = 74;
const EXAMPLE_BREAKDOWN: Record<ChecklistGroup, number> = {
  urgency: 72,
  trust: 68,
  pdp: 81,
  cart: 65,
};

function parseWeightPercent(weight: string): number {
  const n = Number.parseInt(weight.replace("%", ""), 10);
  return Number.isFinite(n) ? n : 0;
}

export function ScannerChecklistAside() {
  const [openGroup, setOpenGroup] = useState<ChecklistGroup | null>("urgency");

  const pointsByGroup = useMemo(
    () => ({
      urgency: CHECKLIST_POINTS.filter((p) => p.group === "urgency"),
      trust: CHECKLIST_POINTS.filter((p) => p.group === "trust"),
      pdp: CHECKLIST_POINTS.filter((p) => p.group === "pdp"),
      cart: CHECKLIST_POINTS.filter((p) => p.group === "cart"),
    }),
    [],
  );

  return (
    <aside className="dash-in dash-d3 space-y-6 border border-[#e5e7eb] bg-white p-6 sm:p-7">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[#6b7280]">After scan</p>
        <p className="mt-0.5 text-sm text-[#6b7280]">
          <span className="font-medium text-[#111111]">Example layout</span> — not a live score
        </p>
        <div className="mt-4 flex justify-center">
          <ScoreRing
            size="sm"
            label="Checklist score"
            value={EXAMPLE_SCORE}
            max={100}
            caption={`Out of 100 · ${CHECKLIST_TOTAL_POINTS} points`}
          />
        </div>
        <ul className="mt-5 space-y-2.5">
          {AUDIT_CATEGORY_PREVIEWS.map((group) => {
            const g = group.key as ChecklistGroup;
            const pct = EXAMPLE_BREAKDOWN[g];
            const weight = parseWeightPercent(group.weight);
            return (
              <li key={group.key}>
                <div className="mb-1 flex justify-between text-[12px]">
                  <span className="font-medium text-[#111111]">{group.label}</span>
                  <span className="text-[#6b7280]">
                    {pct} <span className="text-[#9ca3af]">· wt {weight}%</span>
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-[#eef6c4]">
                  <div
                    className="h-full rounded-full bg-[#c4f542] transition-[width] duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[#6b7280]">
          {CHECKLIST_TOTAL_POINTS} checklist points
        </p>
        <ul className="mt-3 space-y-2">
          {AUDIT_CATEGORY_PREVIEWS.map((group) => {
            const g = group.key as ChecklistGroup;
            const Icon = GROUP_ICONS[g];
            const isOpen = openGroup === g;
            const items = pointsByGroup[g];
            return (
              <li
                key={group.key}
                className="overflow-hidden rounded-xl border border-[#e5e7eb] bg-[#f4f5f3]/50 transition-colors hover:border-[#111111]/10 hover:bg-white"
              >
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-3 py-2.5 text-left"
                  onClick={() => setOpenGroup(isOpen ? null : g)}
                  aria-expanded={isOpen}
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#c4f542] text-[#111111]">
                    <Icon className="h-4 w-4" {...lucideDefaults} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-[#111111]">{group.label}</span>
                    <span className="block text-[12px] text-[#6b7280]">
                      {items.length} checks · {group.weight}
                    </span>
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-[#6b7280] transition-transform duration-300",
                      isOpen && "rotate-180",
                    )}
                    {...lucideDefaults}
                  />
                </button>
                {isOpen && (
                  <ul className="border-t border-[#e5e7eb] bg-white px-3 py-2">
                    {items.map((item) => (
                      <li
                        key={item.code}
                        className="border-b border-[#f3f4f6] py-2 last:border-0"
                      >
                        <p className="text-[13px] font-medium text-[#111111]">{item.label}</p>
                        <p className="mt-0.5 text-[12px] leading-snug text-[#6b7280]">{item.description}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="rounded-xl border border-[#e5e7eb] bg-[#f4f5f3]/80 px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#6b7280]">Tips</p>
        <ul className="mt-2 space-y-1.5 text-sm leading-6 text-[#6b7280]">
          <li>Focus on home, PDP, and cart templates</li>
          <li>Each missing item includes a fix hint</li>
          <li>Re-scan after theme or merchandising updates</li>
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button href={ROUTES.history} variant="secondary" size="sm">
            Audit history
          </Button>
          <Button href={ROUTES.websites} variant="secondary" size="sm">
            Saved stores
          </Button>
        </div>
      </div>
    </aside>
  );
}