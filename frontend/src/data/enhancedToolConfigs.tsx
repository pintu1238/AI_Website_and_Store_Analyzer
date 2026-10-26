import type { LucideIcon } from "lucide-react";
import {
  Accessibility,
  ClipboardList,
  Gauge,
  Layers,
  LayoutGrid,
  MousePointerClick,
  RefreshCw,
  Smartphone,
  Timer,
  TrendingDown,
  Type,
  Zap,
} from "lucide-react";
import type { ReactNode } from "react";

import type { ToolLandingContent } from "@/components/marketing/ToolLandingPage";
import {
  cardAccentLine,
  cardGlowOrb,
  interactiveCard,
} from "@/components/marketing/marketingCardStyles";
import {
  ACCESSIBILITY_CHECKER_LANDING,
  PERFORMANCE_CHECKER_LANDING,
  UI_UX_REVIEW_LANDING,
} from "@/data/toolLandings";
import { cn } from "@/lib/utils";

export type EnhancedToolPageConfig = {
  content: ToolLandingContent;
  badgeIcon: LucideIcon;
  highlights: Array<{ icon: LucideIcon; text: string }>;
  stats: readonly { label: string; value: string }[];
  workflow: Array<{ step: string; title: string; body: string; Icon: LucideIcon }>;
  whyAside: { label: string; quote: string };
  factorsKicker: string;
  factorsSubtitle: string;
  faqSubtitle: string;
  faqSectionId: string;
  interpretSecondaryLabel?: string;
  interpretSecondaryHref?: string;
  reportPreview: ReactNode;
};

function PerformanceReportPreview() {
  return (
    <div className={cn(interactiveCard, "p-5 sm:p-6")}>
      <div className={cardGlowOrb} aria-hidden />
      <p className="relative text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b7280]">
        Sample report
      </p>
      <div className="relative mt-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#6b7280]">Performance</p>
          <p className="mt-1 text-4xl font-semibold tabular-nums tracking-tight text-[#111111] transition-transform duration-500 group-hover:scale-[1.02]">
            85
            <span className="text-lg font-medium text-[#6b7280]">/100</span>
          </p>
        </div>
        <span className="rounded-full bg-[#c4f542] px-3 py-1 text-xs font-semibold text-[#111111]">Core Web Vitals</span>
      </div>
      <ul className="relative mt-5 space-y-2.5 text-sm">
        {[
          { label: "LCP", value: "2.1s", width: "78%", warn: false },
          { label: "CLS", value: "0.04", width: "88%", warn: false },
          { label: "INP", value: "280ms", width: "62%", warn: true },
        ].map((row) => (
          <li key={row.label}>
            <div className="mb-1 flex justify-between text-[12px] text-[#6b7280]">
              <span>{row.label}</span>
              <span className="font-medium text-[#111111]">{row.value}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[#eef6c4]">
              <div
                className={cn(
                  "h-full rounded-full transition-[width] duration-700 ease-out",
                  row.warn ? "bg-[#f97316]" : "bg-[#c4f542]",
                )}
                style={{ width: row.width }}
              />
            </div>
          </li>
        ))}
      </ul>
      <p className="relative mt-4 text-[11px] text-[#6b7280]">Lab snapshot — rescan after deploy to compare.</p>
      <div className={cardAccentLine} aria-hidden />
    </div>
  );
}

function AccessibilityReportPreview() {
  return (
    <div className={cn(interactiveCard, "p-5 sm:p-6")}>
      <div className={cardGlowOrb} aria-hidden />
      <p className="relative text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b7280]">
        Sample report
      </p>
      <p className="relative mt-3 text-3xl font-semibold text-[#111111]">
        12 <span className="text-base font-medium text-[#6b7280]">issues</span>
      </p>
      <ul className="relative mt-5 space-y-2 text-sm">
        {[
          { tone: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]", text: "Low contrast on sale badge" },
          { tone: "border-[#fed7aa] bg-[#fff7ed] text-[#9a3412]", text: "Product image missing alt text" },
          { tone: "border-[#e5e7eb] bg-[#f9fafb] text-[#6b7280]", text: "Skip link not first focusable" },
        ].map((item) => (
          <li
            key={item.text}
            className={cn("rounded-xl border px-3 py-2 text-[13px] leading-snug", item.tone)}
          >
            {item.text}
          </li>
        ))}
      </ul>
      <p className="relative mt-4 text-[11px] text-[#6b7280]">WCAG-oriented rules on live DOM.</p>
      <div className={cardAccentLine} aria-hidden />
    </div>
  );
}

function UiUxReportPreview() {
  return (
    <div className={cn(interactiveCard, "p-5 sm:p-6")}>
      <div className={cardGlowOrb} aria-hidden />
      <p className="relative text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b7280]">
        Sample report
      </p>
      <div className="relative mt-4 grid grid-cols-2 gap-2 text-center text-[12px]">
        {[
          { label: "Hierarchy", score: "B+" },
          { label: "Mobile", score: "A-" },
          { label: "Type scale", score: "C+" },
          { label: "Tap targets", score: "B" },
        ].map((cell) => (
          <div
            key={cell.label}
            className="rounded-xl border border-[#e5e7eb] bg-[#f9fafb] px-2 py-3 transition-colors group-hover:border-[#c4f542]/40 group-hover:bg-white"
          >
            <p className="text-[#6b7280]">{cell.label}</p>
            <p className="mt-0.5 text-lg font-semibold text-[#111111]">{cell.score}</p>
          </div>
        ))}
      </div>
      <p className="relative mt-4 text-[13px] leading-snug text-[#6b7280]">
        Primary CTA competes with secondary promos — tighten hero spacing.
      </p>
      <div className={cardAccentLine} aria-hidden />
    </div>
  );
}

export const PERFORMANCE_TOOL_CONFIG: EnhancedToolPageConfig = {
  content: PERFORMANCE_CHECKER_LANDING,
  badgeIcon: Gauge,
  highlights: [
    { icon: Zap, text: "LCP, CLS, and INP from a live lab snapshot — not guesswork" },
    { icon: Timer, text: "See which assets block paint before you trim bundles" },
    { icon: TrendingDown, text: "Rescan after deploy and compare medians in history" },
  ],
  stats: [
    { label: "Metrics", value: "LCP · CLS · INP" },
    { label: "Pricing", value: "Free to start" },
    { label: "Best for", value: "PDP & landing" },
    { label: "Workspace", value: "Saved scans" },
  ],
  workflow: [
    {
      step: "01",
      title: "Scan production URL",
      body: "Use real images, fonts, and third-party tags — not a blank template.",
      Icon: Gauge,
    },
    {
      step: "02",
      title: "Fix the slowest vital",
      body: "Usually LCP element or CLS on dynamic slots before micro-optimizations.",
      Icon: ClipboardList,
    },
    {
      step: "03",
      title: "Prove the lift",
      body: "Rescan from dashboard after theme or asset changes ship.",
      Icon: RefreshCw,
    },
  ],
  whyAside: {
    label: "Why it matters",
    quote: "Every 100ms on LCP shows up in bounce — and in conversion.",
  },
  factorsKicker: "Lab signals",
  factorsSubtitle: "Four vitals and payload checks on the URL you submit — mapped to your performance score.",
  faqSubtitle: "Lighthouse comparison, mobile runs, and what to fix first.",
  faqSectionId: "performance-tool-faq",
  interpretSecondaryLabel: "Open store scanner",
  reportPreview: <PerformanceReportPreview />,
};

export const ACCESSIBILITY_TOOL_CONFIG: EnhancedToolPageConfig = {
  content: ACCESSIBILITY_CHECKER_LANDING,
  badgeIcon: Accessibility,
  highlights: [
    { icon: Accessibility, text: "Contrast, alt text, labels, and landmarks on live HTML" },
    { icon: Smartphone, text: "Keyboard and tap issues surfaced before compliance review" },
    { icon: Layers, text: "Severity-ranked list your team can ticket in one sprint" },
  ],
  stats: [
    { label: "Standard", value: "WCAG-oriented" },
    { label: "Pricing", value: "Free to start" },
    { label: "Surfaces", value: "Store + marketing" },
    { label: "Workspace", value: "Saved scans" },
  ],
  workflow: [
    {
      step: "01",
      title: "Scan a public page",
      body: "Homepage, cart, or PDP — anything reachable without login.",
      Icon: Accessibility,
    },
    {
      step: "02",
      title: "Clear blockers",
      body: "Contrast and missing labels before cosmetic warnings.",
      Icon: ClipboardList,
    },
    {
      step: "03",
      title: "Re-check after theme",
      body: "Compare history after component library or Shopify updates.",
      Icon: RefreshCw,
    },
  ],
  whyAside: {
    label: "Why it matters",
    quote: "Automated checks catch most regressions — before users do.",
  },
  factorsKicker: "Automated checks",
  factorsSubtitle: "Four accessibility buckets on the URL you submit — ranked for fix order.",
  faqSubtitle: "WCAG scope, staging URLs, and Shopify storefront patterns.",
  faqSectionId: "a11y-tool-faq",
  reportPreview: <AccessibilityReportPreview />,
};

export const UI_UX_TOOL_CONFIG: EnhancedToolPageConfig = {
  content: UI_UX_REVIEW_LANDING,
  badgeIcon: LayoutGrid,
  highlights: [
    { icon: LayoutGrid, text: "Visual hierarchy and CTA prominence on real templates" },
    { icon: Type, text: "Type scale and line length for scan-friendly reading" },
    { icon: MousePointerClick, text: "Tap targets and spacing on narrow viewports" },
  ],
  stats: [
    { label: "Focus", value: "Layout & mobile" },
    { label: "Pricing", value: "Free to start" },
    { label: "Ideal URLs", value: "PDP · home" },
    { label: "Workspace", value: "Saved scans" },
  ],
  workflow: [
    {
      step: "01",
      title: "Review live template",
      body: "Production pages with real nav, promos, and product grids.",
      Icon: LayoutGrid,
    },
    {
      step: "02",
      title: "Group by template",
      body: "Fix PDP layout once — not per-page CSS patches.",
      Icon: ClipboardList,
    },
    {
      step: "03",
      title: "Pair with store scan",
      body: "Run the conversion checklist for merchandising + usability.",
      Icon: RefreshCw,
    },
  ],
  whyAside: {
    label: "Why it matters",
    quote: "Trust erodes when heroes shout and buttons shrink on mobile.",
  },
  factorsKicker: "UX signals",
  factorsSubtitle: "Hierarchy, mobile, typography, and interaction patterns in one report.",
  faqSubtitle: "User testing, agencies, and when to rescan after theme work.",
  faqSectionId: "uiux-tool-faq",
  interpretSecondaryLabel: "Open store scanner",
  reportPreview: <UiUxReportPreview />,
};