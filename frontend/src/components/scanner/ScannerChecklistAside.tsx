"use client";

import { ChevronDown, Clock, Shield, ShoppingBag, ShoppingCart, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";

import { CHECKLIST_GROUP_THEME } from "@/components/scanner/scannerChecklistTheme";
import { scannerTheme } from "@/components/scanner/scannerTheme";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { AUDIT_CATEGORY_PREVIEWS } from "@/data/auditCategories";
import {
  CHECKLIST_GROUPS,
  CHECKLIST_POINTS,
  type ChecklistGroup,
} from "@/constants/shopifyChecklist";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const GROUP_ICONS: Record<ChecklistGroup, LucideIcon> = {
  sale_urgency: Clock,
  stock_pressure: Clock,
  buy_bar: Sparkles,
  social_proof: Shield,
  brand_trust: Shield,
  product_clarity: ShoppingBag,
  product_education: ShoppingBag,
  discovery: ShoppingCart,
  checkout_ease: ShoppingCart,
};

const EXAMPLE_SCORE = 74;
const EXAMPLE_BREAKDOWN: Record<ChecklistGroup, number> = {
  sale_urgency: 50,
  stock_pressure: 50,
  buy_bar: 100,
  social_proof: 50,
  brand_trust: 67,
  product_clarity: 67,
  product_education: 67,
  discovery: 50,
  checkout_ease: 67,
};

function parseWeightPercent(weight: string): number {
  const n = Number.parseInt(weight.replace("%", ""), 10);
  return Number.isFinite(n) ? n : 0;
}

export function ScannerChecklistAside({
  className,
  embedded,
}: {
  className?: string;
  embedded?: boolean;
}) {
  const [openGroup, setOpenGroup] = useState<ChecklistGroup | null>("sale_urgency");

  const pointsByGroup = useMemo(() => {
    const next = {} as Record<ChecklistGroup, typeof CHECKLIST_POINTS>;
    for (const group of CHECKLIST_GROUPS) {
      next[group] = CHECKLIST_POINTS.filter((p) => p.group === group);
    }
    return next;
  }, []);

  return (
    <aside
      className={cn(
        "flex min-h-0 flex-col gap-4 p-4 sm:gap-5 sm:p-5 md:p-6 xl:sticky xl:top-24 xl:self-start",
        embedded ? "border-0" : "rounded-[10px] border-0 bg-white shadow-sm dark:bg-[#171717]",
        className,
      )}
    >
      <div className={cn(scannerTheme.shell, "p-4 text-center sm:p-5")}>
        <div className={scannerTheme.glowOrb} aria-hidden />
        <p
          className={cn(
            "relative inline-flex items-center justify-center gap-1.5",
            scannerTheme.eyebrow,
          )}
        >
          <Sparkles className="h-3.5 w-3.5 text-[#637a1c] dark:text-[#c4f542]" {...lucideDefaults} />
          {toHeadingCase("Preview report")}
        </p>
        <p className="relative mt-1 text-xs text-[#6b7280] dark:text-[#a1a1aa]">
          Example layout — not your live score
        </p>

        {/* Tablet (stacked): ring + bars side by side. Desktop aside: stacked. */}
        <div className="relative mt-4 flex flex-col items-center gap-4 md:flex-row md:items-start md:gap-5 md:text-left xl:flex-col xl:items-center xl:text-center">
          <div className="shrink-0">
            <ScoreRing
              size="sm"
              label="Checklist score"
              value={EXAMPLE_SCORE}
              max={100}
              caption="Out of 100"
            />
          </div>
          <ul
            className={cn(
              "relative w-full min-w-0 space-y-3 p-3.5 text-left sm:p-4",
              scannerTheme.inset,
            )}
          >
            {AUDIT_CATEGORY_PREVIEWS.map((group) => {
              const g = group.key as ChecklistGroup;
              const pct = EXAMPLE_BREAKDOWN[g];
              const theme = CHECKLIST_GROUP_THEME[g];
              const weight = parseWeightPercent(group.weight);
              return (
                <li key={group.key}>
                  <div className="mb-1.5 flex justify-between gap-2 text-[12px]">
                    <span className="min-w-0 truncate font-semibold text-[#111111] dark:text-[#fafafa]">
                      {group.label}
                    </span>
                    <span className="shrink-0 tabular-nums text-[#505b3b] dark:text-[#a1a1aa]">
                      {pct}
                      <span className="text-[#9ca3af]"> · wt {weight}%</span>
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[#e5e7eb]/80 dark:bg-[#27272a]">
                    <div
                      className={cn("h-full rounded-full transition-[width] duration-500", theme.bar)}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="min-h-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6b7280] dark:text-[#a1a1aa]">
          {toHeadingCase("Checklist groups")}
        </p>
        <ul className="mt-3 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-1">
          {AUDIT_CATEGORY_PREVIEWS.map((group) => {
            const g = group.key as ChecklistGroup;
            const Icon = GROUP_ICONS[g];
            const isOpen = openGroup === g;
            const items = pointsByGroup[g];
            return (
              <li
                key={group.key}
                className={cn(
                  "overflow-hidden rounded-[10px] border bg-white transition-[box-shadow,border-color] duration-300 dark:bg-[#171717]",
                  isOpen
                    ? "border-[#111111]/12 shadow-[0_12px_28px_rgba(17,17,17,0.06)] dark:border-[rgba(196,245,66,0.28)] dark:shadow-none sm:col-span-2 xl:col-span-1"
                    : "border-[#e5e7eb] shadow-sm hover:border-[#111111]/10 dark:border-[#333338]",
                )}
              >
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-3.5 py-3 text-left"
                  onClick={() => setOpenGroup(isOpen ? null : g)}
                  aria-expanded={isOpen}
                >
                  <span className={cn("h-10 w-10 shrink-0 rounded-[10px]", scannerTheme.iconBadge)}>
                    <Icon className="h-4 w-4" {...lucideDefaults} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
                      {group.label}
                    </span>
                    <span className="block text-[12px] text-[#6b7280] dark:text-[#a1a1aa]">
                      {items.length} checks · {group.weight}
                    </span>
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-[#6b7280] transition-transform duration-300 dark:text-[#a1a1aa]",
                      isOpen && "rotate-180",
                    )}
                    {...lucideDefaults}
                  />
                </button>
                {isOpen ? (
                  <ul className="divide-y divide-[#e5e7eb] border-t border-[#e5e7eb] bg-[#fafaf9] dark:divide-[#27272a] dark:border-[#27272a] dark:bg-[#141416]">
                    {items.map((item) => (
                      <li key={item.code} className="px-4 py-2.5">
                        <p className="text-[13px] font-semibold text-[#111111] dark:text-[#fafafa]">
                          {toHeadingCase(item.label)}
                        </p>
                        <p className="mt-0.5 text-[12px] leading-snug text-[#6b7280] dark:text-[#a1a1aa]">
                          {item.description}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}