"use client";

import { ChevronDown, Clock, Shield, ShoppingBag, ShoppingCart, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";

import { CHECKLIST_GROUP_THEME } from "@/components/scanner/scannerChecklistTheme";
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
import { toHeadingCase } from "@/lib/headingCase";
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

export function ScannerChecklistAside({
  className,
  embedded,
}: {
  className?: string;
  embedded?: boolean;
}) {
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
    <aside
      className={cn(
        "flex h-full min-h-0 flex-col gap-5 p-5 sm:p-6 lg:sticky lg:top-24 lg:self-stretch",
        embedded ? "border-0" : "app-scanner-aside",
        className,
      )}
    >
      <div className="relative overflow-hidden rounded-2xl border border-[#c4f542]/25 bg-gradient-to-br from-[#eef6c4] via-[#f8faf3] to-white p-5 text-center shadow-[0_12px_32px_rgba(17,17,17,0.05)]">
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#c4f542]/35 blur-3xl"
          aria-hidden
        />
        <p className="relative inline-flex items-center justify-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#505b3b]">
          <Sparkles className="h-3.5 w-3.5 text-[#637a1c]" {...lucideDefaults} />
          {toHeadingCase("Preview report")}
        </p>
        <p className="relative mt-1 text-xs text-[#6b7280]">Example layout — not your live score</p>
        <div className="relative mt-4 flex justify-center">
          <ScoreRing
            size="sm"
            label="Checklist score"
            value={EXAMPLE_SCORE}
            max={100}
            caption={`Out of 100 · ${CHECKLIST_TOTAL_POINTS} points`}
          />
        </div>
        <ul className="relative mt-5 space-y-3 rounded-xl border border-[#c4f542]/20 bg-white/70 p-4 text-left backdrop-blur-sm">
          {AUDIT_CATEGORY_PREVIEWS.map((group) => {
            const g = group.key as ChecklistGroup;
            const pct = EXAMPLE_BREAKDOWN[g];
            const theme = CHECKLIST_GROUP_THEME[g];
            const weight = parseWeightPercent(group.weight);
            return (
              <li key={group.key}>
                <div className="mb-1.5 flex justify-between text-[12px]">
                  <span className="font-semibold text-[#111111]">{group.label}</span>
                  <span className="tabular-nums text-[#505b3b]">
                    {pct}
                    <span className="text-[#9ca3af]"> · wt {weight}%</span>
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-[#e5e7eb]/80">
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

      <div className="min-h-0 flex-1">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6b7280]">
          {CHECKLIST_TOTAL_POINTS} {toHeadingCase("checklist points")}
        </p>
        <ul className="mt-3 space-y-2.5">
          {AUDIT_CATEGORY_PREVIEWS.map((group) => {
            const g = group.key as ChecklistGroup;
            const Icon = GROUP_ICONS[g];
            const isOpen = openGroup === g;
            const items = pointsByGroup[g];
            return (
              <li
                key={group.key}
                className={cn(
                  "overflow-hidden rounded-[1.1rem] border bg-white transition-[box-shadow,border-color] duration-300",
                  isOpen
                    ? "border-[#111111]/12 shadow-[0_12px_28px_rgba(17,17,17,0.06)]"
                    : "border-[#e5e7eb] shadow-sm hover:border-[#111111]/10",
                )}
              >
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-3.5 py-3 text-left"
                  onClick={() => setOpenGroup(isOpen ? null : g)}
                  aria-expanded={isOpen}
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#111111] text-[#c4f542]">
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
                {isOpen ? (
                  <ul className="divide-y divide-[#e5e7eb] border-t border-[#e5e7eb] bg-[#fafaf9]">
                    {items.map((item) => (
                      <li key={item.code} className="px-4 py-2.5">
                        <p className="text-[13px] font-semibold text-[#111111]">{item.label}</p>
                        <p className="mt-0.5 text-[12px] leading-snug text-[#6b7280]">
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

      <div className="rounded-2xl border border-[#e5e7eb] bg-gradient-to-br from-[#eef6c4]/60 to-white px-4 py-4 shadow-sm">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6b7280]">Tips</p>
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