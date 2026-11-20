"use client";

import { Gauge, Layers, ScanSearch, Wrench } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { ROUTES } from "@/constants/routes";
import type { CompareGuideSlug } from "@/data/compareGuides";
import { formatAuditNarrative } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

type Chip = {
  label: string;
  hint: string;
  Icon: LucideIcon;
  slug?: CompareGuideSlug;
  scrollId?: string;
};

const CHIPS: Chip[] = [
  {
    label: "Speed & Core Web Vitals",
    hint: "PageSpeed guide",
    Icon: Gauge,
    slug: "pagespeed",
  },
  {
    label: "Accessibility review",
    hint: "WAVE guide",
    Icon: ScanSearch,
    slug: "wave",
  },
  {
    label: "Chrome lab profile",
    hint: "Lighthouse guide",
    Icon: Wrench,
    slug: "lighthouse",
  },
  {
    label: "Full website audit",
    hint: "Run a scan",
    Icon: Layers,
    scrollId: "compare-audit-cta",
  },
];

function scrollToTarget(slug?: CompareGuideSlug, scrollId?: string) {
  if (slug) {
    const el = document.getElementById(`compare-card-${slug}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
  }
  if (scrollId) {
    document.getElementById(scrollId)?.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  window.location.href = ROUTES.scanner;
}

export function CompareDecisionChips() {
  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
      <span className="sr-only">{formatAuditNarrative("Pick a scenario")}</span>
      {CHIPS.map((chip) => (
        <button
          key={chip.label}
          type="button"
          onClick={() => scrollToTarget(chip.slug, chip.scrollId)}
          className={cn(
            "group/chip inline-flex items-center gap-2 rounded-full border border-[#e5e7eb] bg-white/90 px-3.5 py-2 text-left text-[12px] font-semibold text-[#111111]",
            "transition-[transform,background-color,border-color,box-shadow] duration-300",
            "hover:-translate-y-0.5 hover:border-[#c4f542] hover:bg-[#eef6c4] hover:shadow-[0_8px_22px_rgba(196,245,66,0.2)]",
            "dark:border-[#333338] dark:bg-[#141416] dark:text-[#fafafa]",
            "dark:hover:border-[rgba(196,245,66,0.55)] dark:hover:bg-[#1c2218] dark:hover:text-[#c4f542]",
            "dark:hover:shadow-[0_8px_24px_rgba(196,245,66,0.12)]",
          )}
        >
          <chip.Icon
            className="h-3.5 w-3.5 shrink-0 text-[#6b7280] transition-colors duration-300 group-hover/chip:text-[#3f6212] dark:text-[#a1a1aa] dark:group-hover/chip:text-[#c4f542]"
            strokeWidth={2.25}
            aria-hidden
          />
          <span>{formatAuditNarrative(chip.label)}</span>
        </button>
      ))}
    </div>
  );
}