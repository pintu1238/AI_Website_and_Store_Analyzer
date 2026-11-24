"use client";

import { ArrowUpRight, Gauge, Radar, Waves } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";

import { cardAccentLine } from "@/components/marketing/marketingCardStyles";
import { Reveal } from "@/components/motion/Reveal";
import { ROUTES } from "@/constants/routes";
import { COMPARE_GUIDE_LIST, type CompareGuideSlug } from "@/data/compareGuides";
import { formatAuditNarrative } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const ICONS: Record<CompareGuideSlug, LucideIcon> = {
  lighthouse: Radar,
  pagespeed: Gauge,
  wave: Waves,
};

const cardShell = cn(
  "group relative flex h-full flex-col overflow-hidden rounded-[1.35rem] p-6",
  "border border-[rgba(196,245,66,0.45)] bg-white shadow-[0_16px_40px_rgba(17,17,17,0.06)]",
  "dark:border-[rgba(196,245,66,0.45)] dark:bg-[#0a0a0a] dark:shadow-[0_12px_32px_rgba(0,0,0,0.35)]",
  "transition-[transform,box-shadow,border-color,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
  "hover:-translate-y-2 hover:border-[rgba(196,245,66,0.75)] hover:shadow-[0_24px_48px_rgba(17,17,17,0.08)]",
  "dark:hover:border-[rgba(196,245,66,0.55)] dark:hover:bg-[#141416] dark:hover:shadow-[0_20px_40px_rgba(0,0,0,0.45)]",
  "before:pointer-events-none before:absolute before:bottom-0 before:left-0 before:top-0 before:z-10 before:w-1 before:origin-left before:scale-x-0 before:bg-[#c4f542] before:transition-transform before:duration-500 hover:before:scale-x-100",
);

export function MarketingCompareGrid() {
  return (
    <div id="compare-guides" className="mt-12 scroll-mt-28">
      <p className="text-center text-xs font-semibold uppercase tracking-[0.16em] text-[#6b7280] dark:text-[#a1a1aa]">
        {formatAuditNarrative("Deep-dive guides")}
      </p>
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {COMPARE_GUIDE_LIST.map((item, index) => {
          const Icon = ICONS[item.slug];
          return (
            <Reveal key={item.slug} delay={index * 90} className="h-full">
              <Link
                id={`compare-card-${item.slug}`}
                href={`${ROUTES.compare}/${item.slug}`}
                className={cn(cardShell, "scroll-mt-32")}
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={cn(
                      "icon-chip icon-chip--dark-hover inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl",
                      "bg-[#c4f542] text-[#111111] ring-1 ring-inset ring-[rgba(196,245,66,0.45)]",
                      "transition-[transform,background-color,box-shadow] duration-500",
                      "group-hover:scale-[1.03] group-hover:bg-[#0a0a0a] group-hover:text-[#c4f542]",
                      "group-hover:shadow-[0_0_0_1px_rgba(196,245,66,0.55),0_8px_24px_rgba(196,245,66,0.18)]",
                    )}
                  >
                    <Icon
                      className="h-6 w-6 transition-colors duration-300 group-hover:text-[#c4f542]"
                      strokeWidth={2}
                      aria-hidden
                    />
                  </span>
                  <span
                    className={cn(
                      "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
                      "border border-[#c4f542] bg-[#0a0a0a] text-[#c4f542]",
                      "transition-transform duration-300 ease-out",
                      "group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
                    )}
                  >
                    <ArrowUpRight className="h-4 w-4" strokeWidth={2.25} aria-hidden />
                  </span>
                </div>
                <h2 className="relative mt-4 text-lg font-semibold text-[#111111] transition-colors duration-300 group-hover:text-[#0a0a0a] dark:text-[#fafafa] dark:group-hover:text-white">
                  {formatAuditNarrative(item.title)}
                </h2>
                <p className="relative mt-3 text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]">
                  {item.summary}
                </p>
                <p className="relative mt-5 text-xs font-semibold uppercase tracking-wide text-[#6b7280] dark:text-[#a1a1aa]">
                  {formatAuditNarrative("Key differences")}
                </p>
                <ul className="relative mt-2 space-y-2 text-sm text-[#111111] dark:text-[#e4e4e7]">
                  {item.points.map((point) => (
                    <li key={point} className="flex gap-2">
                      <span className="text-[#c4f542]" aria-hidden>
                        •
                      </span>
                      {formatAuditNarrative(point)}
                    </li>
                  ))}
                </ul>
                <p className="relative mt-5 text-sm font-semibold text-[#111111] transition-colors duration-300 group-hover:text-[#3f6212] dark:text-[#fafafa] dark:group-hover:text-[#c4f542]">
                  {formatAuditNarrative("Read full comparison")} →
                </p>
                <div className={cn(cardAccentLine, "relative shrink-0")} aria-hidden />
              </Link>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}