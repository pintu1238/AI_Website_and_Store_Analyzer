"use client";

import {
  BookOpen,
  Clock,
  Compass,
  CreditCard,
  Package,
  Shield,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Zap,
} from "lucide-react";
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
import { ChevronDown } from "lucide-react";

const GROUP_ICONS: Record<ChecklistGroup, LucideIcon> = {
  sale_urgency: Clock,
  stock_pressure: Zap,
  buy_bar: ShoppingCart,
  social_proof: Shield,
  brand_trust: CreditCard,
  product_clarity: ShoppingBag,
  product_education: BookOpen,
  discovery: Compass,
  checkout_ease: Package,
};

const EXAMPLE_SCORE = 74;
const EXAMPLE_BREAKDOWN: Record<ChecklistGroup, number> = {
  sale_urgency: 50,
  stock_pressure: 50,
  buy_bar: 100,
  social_proof: 75,
  brand_trust: 67,
  product_clarity: 67,
  product_education: 100,
  discovery: 50,
  checkout_ease: 33,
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
    const map = {} as Record<ChecklistGroup, typeof CHECKLIST_POINTS>;
    for (const group of CHECKLIST_GROUPS) {
      map[group] = CHECKLIST_POINTS.filter((p) => p.group === group);
    }
    return map;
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
          {toHeadingCase("Example layout — not your live score")}
        </p>

        <div className="relative mt-4 flex justify-center">
          <ScoreRing value={EXAMPLE_SCORE} label="Example score" max={100} size="sm" />
        </div>
      </div>

      <div className="space-y-2">
        {AUDIT_CATEGORY_PREVIEWS.map((group) => {
          const key = group.key as ChecklistGroup;
          const Icon = GROUP_ICONS[key];
          const score = EXAMPLE_BREAKDOWN[key];
          const theme = CHECKLIST_GROUP_THEME[key];
          const open = openGroup === key;
          const points = pointsByGroup[key] ?? [];
          return (
            <div
              key={group.key}
              className="overflow-hidden rounded-[10px] border border-[#e8ebe4] bg-white dark:border-[#2a2a2a] dark:bg-[#141414]"
            >
              <button
                type="button"
                onClick={() => setOpenGroup(open ? null : key)}
                className="flex w-full items-center gap-3 px-3 py-2.5 text-left"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#f4f5f3] dark:bg-[#1c1c1c]">
                  <Icon className="h-4 w-4 text-[#111111] dark:text-[#fafafa]" {...lucideDefaults} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
                    {toHeadingCase(group.label)}
                  </p>
                  <p className="truncate text-[11px] text-[#6b7280] dark:text-[#a1a1aa]">
                    {group.description}
                  </p>
                </div>
                <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-bold", theme.chip)}>
                  {score}
                </span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 text-[#6b7280] transition",
                    open && "rotate-180",
                  )}
                  {...lucideDefaults}
                />
              </button>
              {open ? (
                <ul className="space-y-1 border-t border-[#f0f1ef] px-3 py-2 dark:border-[#27272a]">
                  {points.map((point) => (
                    <li
                      key={point.code}
                      className="flex items-center justify-between gap-2 py-1 text-xs text-[#6b7280] dark:text-[#a1a1aa]"
                    >
                      <span className="truncate">{point.label}</span>
                      <span className="tabular-nums">{point.marks.toFixed(1)}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="px-3 pb-2.5">
                <div className="h-1 overflow-hidden rounded-full bg-[#f3f4f6] dark:bg-[#27272a]">
                  <div
                    className={cn("h-full rounded-full", theme.bar)}
                    style={{ width: `${score}%` }}
                  />
                </div>
                <p className="mt-1 text-[10px] text-[#9ca3af]">
                  Weight {group.weight} · {parseWeightPercent(group.weight)}% of overall
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
