"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import {
  AuditModuleIcon,
  type AuditModuleIconKey,
} from "@/components/icons/AuditModuleIcons";
import { cardAccentLine } from "@/components/marketing/marketingCardStyles";
import { NAV_TOOL_LINKS } from "@/constants/routes";
import { formatAuditNarrative } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const TOOL_META: Record<
  string,
  { body: string; tags: string[]; icon: AuditModuleIconKey; title: string }
> = {
  "/tools/ui-ux-review": {
    title: "AI-powered UI/UX website review",
    body: "Nine SignalCart checklist groups on a live storefront — urgency, proof, buy bar, PDP, and cart — same scores as Dashboard and Audit.",
    tags: ["9 groups", "23-point checklist", "Store scanner"],
    icon: "ui-ux",
  },
  "/tools/performance-checker": {
    title: "Website speed & Core Web Vitals checker",
    body: "Benchmark loading, visual stability, and interactivity on a live URL.",
    tags: ["LCP", "CLS", "INP"],
    icon: "performance",
  },
  "/tools/search-visibility": {
    title: "Search visibility for Shopify storefronts",
    body: "Titles, descriptions, canonicals, and headings on a public homepage, collection, or product page — ranked before theme polish.",
    tags: ["Title & description", "Canonicals", "Headings"],
    icon: "seo",
  },
};

const tools = NAV_TOOL_LINKS.filter((link) => link.href !== "/tools").map((link) => {
  const meta = TOOL_META[link.href];
  return {
    href: link.href,
    title: meta?.title ?? link.label,
    body: meta?.body ?? link.hint,
    tags: meta?.tags ?? [link.hint],
    icon: meta?.icon ?? ("seo" as AuditModuleIconKey),
  };
});

const toolCardShell = cn(
  "group relative flex h-full flex-col overflow-hidden rounded-[1.35rem] p-6",
  "border border-[rgba(196,245,66,0.45)] bg-white shadow-[0_16px_40px_rgba(17,17,17,0.06)]",
  "dark:border-[rgba(196,245,66,0.45)] dark:bg-[#0a0a0a] dark:shadow-[0_12px_32px_rgba(0,0,0,0.35)]",
  "transition-[transform,box-shadow,border-color,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
  "hover:-translate-y-2 hover:border-[rgba(196,245,66,0.75)] hover:shadow-[0_24px_48px_rgba(17,17,17,0.08)]",
  "dark:hover:border-[rgba(196,245,66,0.55)] dark:hover:bg-[#141416] dark:hover:shadow-[0_20px_40px_rgba(0,0,0,0.45)]",
  "before:pointer-events-none before:absolute before:bottom-0 before:left-0 before:top-0 before:z-10 before:w-1 before:origin-left before:scale-x-0 before:bg-[#c4f542] before:transition-transform before:duration-500 hover:before:scale-x-100",
);

export function MarketingToolsGrid() {
  return (
    <div className="home-surface mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {tools.map((tool) => (
        <Link key={tool.href} href={tool.href} className={toolCardShell}>
          <div className="relative flex items-start justify-between gap-3">
            <span
              className={cn(
                  "icon-chip icon-chip--dark-hover inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl",
                "bg-[#c4f542] text-[#111111] ring-1 ring-inset ring-[rgba(196,245,66,0.45)]",
                "transition-[transform,background-color,color,box-shadow] duration-500",
                "group-hover:scale-[1.03] group-hover:bg-[#0a0a0a] group-hover:text-[#c4f542]",
                "group-hover:shadow-[0_0_0_1px_rgba(196,245,66,0.55),0_8px_24px_rgba(196,245,66,0.18)]",
              )}
            >
              <AuditModuleIcon
                name={tool.icon}
                  className="h-7 w-7 text-inherit transition-colors duration-300"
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
            {formatAuditNarrative(tool.title)}
          </h2>
          <p className="relative mt-2 text-sm leading-6 text-[#6b7280] transition-colors duration-300 dark:text-[#d4d4d8] dark:group-hover:text-[#e4e4e7]">
            {formatAuditNarrative(tool.body)}
          </p>
          <div className="relative mt-4 flex flex-wrap gap-2">
            {tool.tags.map((tag) => (
              <span
                key={tag}
                className={cn(
                  "rounded-full border border-transparent bg-[#f4f5f3] px-2.5 py-1 text-[11px] font-medium text-[#111111]",
                  "transition-[background-color,border-color,color] duration-300",
                  "group-hover:border-[rgba(196,245,66,0.4)] group-hover:bg-white",
                  "dark:bg-[#27272a] dark:text-[#e4e4e7]",
                  "dark:group-hover:border-[rgba(196,245,66,0.35)] dark:group-hover:bg-[#1c2218]",
                )}
              >
                {formatAuditNarrative(tag)}
              </span>
            ))}
          </div>
          <p className="relative mt-5 text-sm font-semibold text-[#111111] transition-colors duration-300 group-hover:text-[#3f6212] dark:text-[#fafafa] dark:group-hover:text-[#c4f542]">
            {formatAuditNarrative("Launch tool")} →
          </p>
          <div className={cn(cardAccentLine, "relative shrink-0")} aria-hidden />
        </Link>
      ))}
    </div>
  );
}