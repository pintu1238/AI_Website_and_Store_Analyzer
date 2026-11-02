"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import {
  AuditModuleIcon,
  type AuditModuleIconKey,
} from "@/components/icons/AuditModuleIcons";
import { cardAccentLine } from "@/components/marketing/marketingCardStyles";
import { NAV_TOOL_LINKS } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const TOOL_META: Record<
  string,
  { body: string; tags: string[]; icon: AuditModuleIconKey; title: string }
> = {
  "/tools/ui-ux-review": {
    title: "AI-powered UI/UX website review",
    body: "Review visual hierarchy, typography, mobile viewport, and tap targets.",
    tags: ["Visual hierarchy", "Mobile ergonomics", "Typography"],
    icon: "ui-ux",
  },
  "/tools/performance-checker": {
    title: "Website speed & Core Web Vitals checker",
    body: "Benchmark loading, visual stability, and interactivity on a live URL.",
    tags: ["LCP", "CLS", "INP"],
    icon: "performance",
  },
  "/tools/seo-checker": {
    title: "Free on-page search visibility checker",
    body: "Audit metadata, canonicals, robots directives, and heading structure with prioritized recommendations.",
    tags: ["Title & meta", "Canonical tags", "Crawlability"],
    icon: "seo",
  },
};

/** Same tools as the header Tools dropdown (excluding All Tools). */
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

export function MarketingToolsGrid() {
  return (
    <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {tools.map((tool, index) => (
        <Link
          key={tool.href}
          href={tool.href}
          className={cn(
            "group relative flex h-full flex-col overflow-hidden rounded-[1.35rem] border border-[#e5e7eb] bg-white p-6",
            "dark:border-[#333338] dark:bg-[#18181b]",
            "transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            "hover:-translate-y-1.5 hover:border-[#111111]/18 hover:shadow-[0_22px_48px_rgba(17,17,17,0.09)]",
            "dark:hover:border-[rgba(196,245,66,0.35)] dark:hover:shadow-[0_16px_36px_rgba(0,0,0,0.45)]",
            index % 3 === 1 && "hover:-rotate-[0.35deg]",
          )}
        >
          <div className="relative flex items-start justify-between">
            <span className="icon-chip inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#c4f542] text-[#0a0a0a] ring-1 ring-[#c4f542]/35 transition-transform duration-500 group-hover:scale-105">
              <AuditModuleIcon name={tool.icon} className="h-7 w-7 text-[#0a0a0a]" />
            </span>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e5e7eb] text-[#6b7280] opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:border-[#111111] group-hover:bg-[#111111] group-hover:text-[#c4f542] dark:border-[#3f3f46] dark:text-[#a1a1aa] dark:group-hover:border-[#c4f542] dark:group-hover:bg-[#c4f542] dark:group-hover:text-[#0a0a0a]">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <h2 className="relative mt-4 text-lg font-semibold text-[#111111] dark:text-[#fafafa]">
            {toHeadingCase(tool.title)}
          </h2>
          <p className="relative mt-2 text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]">
            {tool.body}
          </p>
          <div className="relative mt-4 flex flex-wrap gap-2">
            {tool.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-transparent bg-[#f4f5f3] px-2.5 py-1 text-[11px] font-medium text-[#111111] transition-[background-color,border-color] duration-300 group-hover:border-[#e5e7eb] group-hover:bg-white dark:bg-[#27272a] dark:text-[#e4e4e7] dark:group-hover:border-[#3f3f46] dark:group-hover:bg-[#1c1c1f]"
              >
                {tag}
              </span>
            ))}
          </div>
          <p className="relative mt-5 text-sm font-semibold text-[#111111] transition-colors duration-300 group-hover:text-[#3f6212] dark:text-[#fafafa] dark:group-hover:text-[#c4f542]">
            Launch tool →
          </p>
          <div className={cardAccentLine} aria-hidden />
        </Link>
      ))}
    </div>
  );
}
