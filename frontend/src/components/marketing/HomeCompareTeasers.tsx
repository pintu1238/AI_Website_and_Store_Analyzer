"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { cardAccentLine } from "@/components/marketing/marketingCardStyles";
import { ROUTES } from "@/constants/routes";
import { formatAuditNarrative } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const teasers = [
  {
    href: ROUTES.compareLighthouse,
    title: "SignalCart vs Google Lighthouse",
    body: "Lighthouse profiles one page in Chrome. SignalCart scores urgency, trust, product page, and cart.",
  },
  {
    href: ROUTES.compareWave,
    title: "SignalCart vs WebAIM WAVE",
    body: "WAVE flags contrast and structure. SignalCart turns the public storefront into a ranked checklist.",
  },
];

const cardShell = cn(
  "group relative flex h-full min-h-[12.75rem] flex-col overflow-hidden rounded-[1.35rem] p-6",
  "border border-[rgba(196,245,66,0.45)] bg-white shadow-[0_16px_40px_rgba(17,17,17,0.06)]",
  "dark:border-[rgba(196,245,66,0.45)] dark:bg-[#0a0a0a] dark:shadow-[0_12px_32px_rgba(0,0,0,0.35)]",
  "transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
  "hover:-translate-y-2 hover:border-[rgba(196,245,66,0.75)] hover:shadow-[0_24px_48px_rgba(17,17,17,0.08)]",
  "dark:hover:border-[#3f3f46] dark:hover:shadow-[0_20px_40px_rgba(0,0,0,0.45)]",
);

const innerRing = cn(
  "rounded-xl bg-white p-3 ring-1 ring-inset ring-[rgba(196,245,66,0.45)] transition-[ring-color] duration-500 dark:bg-[#0a0a0a]",
  "group-hover:ring-[rgba(196,245,66,0.65)] dark:group-hover:ring-[rgba(196,245,66,0.5)]",
);

export function HomeCompareTeasers() {
  return (
    <div className="mt-8 grid grid-rows-[auto_auto] gap-4 md:grid-cols-2 md:grid-rows-none md:items-stretch">
      {teasers.map((item) => (
        <Link key={item.title} href={item.href} className={cardShell}>
          <div className={cn(innerRing, "flex items-start justify-between gap-3")}>
            <h3 className="font-semibold text-[#111111] transition-colors duration-300 group-hover:text-[#0a0a0a] dark:text-[#fafafa] dark:group-hover:text-white">
              {formatAuditNarrative(item.title)}
            </h3>
            <span
              className={cn(
                "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
                "border border-[#c4f542] bg-[#0a0a0a] text-[#c4f542]",
                "transition-transform duration-300 ease-out",
              )}
            >
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
          <div className={cn(innerRing, "mt-3 flex-1 ring-[rgba(196,245,66,0.35)]")}>
            <p className="text-sm leading-6 text-[#6b7280] transition-colors duration-300 dark:text-[#d4d4d8] dark:group-hover:text-[#e4e4e7]">
              {formatAuditNarrative(item.body)}
            </p>
          </div>
          <div className={cn(cardAccentLine, "mt-auto shrink-0")} aria-hidden />
        </Link>
      ))}
    </div>
  );
}