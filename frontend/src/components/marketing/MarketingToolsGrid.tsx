"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import {
  AuditModuleIcon,
  type AuditModuleIconKey,
} from "@/components/icons/AuditModuleIcons";
import {
  cardAccentLine,
  cardGlowOrb,
  interactiveCardLink,
} from "@/components/marketing/marketingCardStyles";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const tools: Array<{
  href: string;
  title: string;
  body: string;
  tags: string[];
  icon: AuditModuleIconKey;
}> = [
  {
    href: "/tools/seo-checker",
    title: "Free on-page search visibility checker",
    body: "Audit metadata, canonicals, robots directives, and heading structure with prioritized recommendations.",
    tags: ["Title & meta", "Canonical tags", "Crawlability"],
    icon: "seo",
  },
  {
    href: "/tools/performance-checker",
    title: "Website speed & Core Web Vitals checker",
    body: "Benchmark loading, visual stability, and interactivity on a live URL.",
    tags: ["LCP", "CLS", "INP"],
    icon: "performance",
  },
  {
    href: "/tools/accessibility-checker",
    title: "Web accessibility checker",
    body: "Detect contrast, alt text, labels, and landmark issues before users do.",
    tags: ["WCAG 2.1 AA", "Contrast", "Keyboard access"],
    icon: "accessibility",
  },
  {
    href: "/tools/ui-ux-review",
    title: "AI-powered UI/UX website review",
    body: "Review visual hierarchy, typography, mobile viewport, and tap targets.",
    tags: ["Visual hierarchy", "Mobile ergonomics", "Typography"],
    icon: "ui-ux",
  },
  {
    href: "/tools/pre-deployment-seo-check",
    title: "Pre-deployment search check tool",
    body: "Catch robots leaks, sitemap gaps, and metadata regressions before launch.",
    tags: ["Release gate", "Staging QA", "Index safety"],
    icon: "seo",
  },
  {
    href: "/tools/javascript-seo-audit",
    title: "JavaScript crawl audit tool",
    body: "Check SPAs and hybrid apps for crawlable HTML, links, and indexable metadata.",
    tags: ["React / Next.js", "SSR crawlability"],
    icon: "code",
  },
];

export function MarketingToolsGrid() {
  return (
    <div className="mt-10 grid gap-4 md:grid-cols-2">
      {tools.map((tool, index) => (
        <Link
          key={tool.href}
          href={tool.href}
          className={cn(
            interactiveCardLink,
            index % 3 === 1 && "hover:-rotate-[0.4deg]",
          )}
        >
          <div className={cardGlowOrb} aria-hidden />
          <div className="relative flex items-start justify-between">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef6c4] text-[#111111] ring-1 ring-[#c4f542]/40 transition-[transform,background-color] duration-500 group-hover:scale-110 group-hover:bg-[#c4f542]">
              <AuditModuleIcon name={tool.icon} className="h-7 w-7" />
            </span>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e5e7eb] text-[#6b7280] opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:border-[#c4f542]/40 group-hover:bg-[#c4f542] group-hover:text-[#111111]">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <h2 className="relative mt-4 text-lg font-semibold text-[#111111]">
            {toHeadingCase(tool.title)}
          </h2>
          <p className="relative mt-2 text-sm leading-6 text-[#6b7280]">{tool.body}</p>
          <div className="relative mt-4 flex flex-wrap gap-2">
            {tool.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[#f4f5f3] px-2.5 py-1 text-[11px] font-medium text-[#111111] transition-colors group-hover:bg-[#eef6c4]"
              >
                {tag}
              </span>
            ))}
          </div>
          <p className="relative mt-5 text-sm font-semibold text-[#111111]">Launch tool →</p>
          <div className={cardAccentLine} aria-hidden />
        </Link>
      ))}
    </div>
  );
}