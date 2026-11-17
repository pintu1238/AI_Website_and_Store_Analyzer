import type { LucideIcon } from "lucide-react";
import {
  Accessibility,
  ClipboardList,
  Code2,
  FileSearch,
  Gauge,
  Image,
  Layers,
  LayoutGrid,
  MousePointerClick,
  RefreshCw,
  Rocket,
  Server,
  ShieldCheck,
  Smartphone,
  Store,
  Timer,
  TrendingDown,
  Type,
  Zap,
} from "lucide-react";
import type { ReactNode } from "react";

import type { ToolLandingContent } from "@/components/marketing/ToolLandingPage";
import { toHeadingCase } from "@/lib/headingCase";
import { cardAccentLine, cardGlowOrb } from "@/components/marketing/marketingCardStyles";
import {
  toolReportPreviewBadgeChip,
  toolReportPreviewCard,
  toolReportPreviewScoreRow,
} from "@/components/marketing/toolReportPreviewStyles";
import {
  ACCESSIBILITY_CHECKER_LANDING,
  JS_SEO_LANDING,
  PERFORMANCE_CHECKER_LANDING,
  PRE_DEPLOY_SEO_LANDING,
  UI_UX_REVIEW_LANDING,
} from "@/data/toolLandings";
import { ROUTES } from "@/constants/routes";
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
  staggerHighlights?: boolean;
};

function PerformanceReportPreview() {
  return (
    <div className={toolReportPreviewCard}>
      <div className={cardGlowOrb} aria-hidden />
      <p className="relative text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b7280] dark:text-[#a1a1aa]">
        {toHeadingCase("Sample report")}
      </p>
      <div className={toolReportPreviewScoreRow}>
        <div>
          <p className="text-sm font-medium text-[#6b7280] dark:text-[#d4d4d8]">Performance</p>
          <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-[#111111] transition-transform duration-500 group-hover:scale-[1.02] dark:text-[#fafafa] sm:text-4xl">
            85
            <span className="text-base font-medium text-[#6b7280] dark:text-[#a1a1aa] sm:text-lg">
              /100
            </span>
          </p>
        </div>
        <span className={toolReportPreviewBadgeChip}>Core Web Vitals</span>
      </div>
      <ul className="relative mt-5 space-y-2.5 text-sm">
        {[
          { label: "LCP", value: "2.1s", width: "78%", warn: false },
          { label: "CLS", value: "0.04", width: "88%", warn: false },
          { label: "INP", value: "280ms", width: "62%", warn: true },
        ].map((row) => (
          <li key={row.label}>
            <div className="mb-1 flex justify-between text-[12px] text-[#6b7280] dark:text-[#a1a1aa]">
              <span>{row.label}</span>
              <span className="font-medium text-[#111111] dark:text-[#fafafa]">{row.value}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[#e5e7eb] dark:bg-[#27272a]">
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
      <p className="relative mt-4 text-[11px] text-[#6b7280] dark:text-[#a1a1aa]">
        Lab snapshot — rescan after deploy to compare.
      </p>
      <div className={cardAccentLine} aria-hidden />
    </div>
  );
}

function AccessibilityReportPreview() {
  return (
    <div className={toolReportPreviewCard}>
      <div className={cardGlowOrb} aria-hidden />
      <p className="relative text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b7280]">
        {toHeadingCase("Sample report")}
      </p>
      <p className="relative mt-3 text-2xl font-semibold text-[#111111] sm:text-3xl">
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

function PreDeployReportPreview() {
  const rows = [
    { label: "Meta robots", status: "pass", detail: "index, follow" },
    { label: "Canonical", status: "pass", detail: "Self-referencing" },
    { label: "robots.txt", status: "warn", detail: "Disallow: /cart" },
    { label: "Title / description", status: "fail", detail: "Missing on /collections/new" },
  ] as const;

  const tone = {
    pass: "border-[#d9f99d] bg-[#f7fee7] text-[#3f6212]",
    warn: "border-[#fed7aa] bg-[#fff7ed] text-[#9a3412]",
    fail: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]",
  };

  return (
    <div className={cn(toolReportPreviewCard, "group/preview")}>
      <div className={cardGlowOrb} aria-hidden />
      <p className="relative text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b7280]">
        Sample gate
      </p>
      <div className={cn(toolReportPreviewScoreRow, "items-start sm:items-center")}>
        <p className="text-xl font-semibold text-[#111111] transition-transform duration-500 group-hover/preview:scale-[1.02] sm:text-2xl">
          1 blocker
        </p>
        <span className="inline-flex w-fit rounded-full border border-[#fecaca] bg-[#fef2f2] px-3 py-1 text-[11px] font-semibold text-[#b91c1c] sm:text-xs">
          Hold deploy
        </span>
      </div>
      <ul className="relative mt-5 space-y-2">
        {rows.map((row) => (
          <li
            key={row.label}
            className={cn(
              "flex flex-col gap-1 rounded-xl border px-3 py-2 text-[13px] transition-[transform,box-shadow] duration-300 sm:flex-row sm:items-center sm:justify-between sm:gap-2",
              tone[row.status],
              "hover:-translate-y-0.5 hover:shadow-sm",
            )}
          >
            <span className="font-medium">{row.label}</span>
            <span className="text-[12px] leading-snug opacity-90 sm:text-right">{row.detail}</span>
          </li>
        ))}
      </ul>
      <p className="relative mt-4 text-[11px] text-[#6b7280]">Pre-prod URL — re-scan after CMS publish.</p>
      <div className={cardAccentLine} aria-hidden />
    </div>
  );
}

function JsSeoReportPreview() {
  return (
    <div className={cn(toolReportPreviewCard, "group/preview")}>
      <div className={cardGlowOrb} aria-hidden />
      <p className="relative text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b7280]">
        Crawl snapshot
      </p>
      <div className="relative mt-4 grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
        <div className="rounded-xl border border-[#e5e7eb] bg-[#f9fafb] px-3 py-3 transition-all duration-300 group-hover/preview:border-[#f97316]/50 group-hover/preview:bg-white">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[#6b7280]">Initial HTML</p>
          <p className="mt-1 text-lg font-semibold tabular-nums text-[#f97316]">412</p>
          <p className="text-[11px] text-[#6b7280]">words visible</p>
        </div>
        <div className="rounded-xl border border-[#e5e7eb] bg-[#f9fafb] px-3 py-3 transition-all duration-300 group-hover/preview:border-[#c4f542]/50 group-hover/preview:bg-white">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-[#6b7280]">After hydration</p>
          <p className="mt-1 text-lg font-semibold tabular-nums text-[#111111]">2.8k</p>
          <p className="text-[11px] text-[#6b7280]">words in DOM</p>
        </div>
      </div>
      <ul className="relative mt-4 space-y-2 text-[13px]">
        {[
          "Title only in client bundle",
          "3 nav links missing href in HTML",
        ].map((line) => (
          <li
            key={line}
            className="rounded-lg border border-[#e5e7eb] bg-white px-3 py-2 text-[#6b7280] transition-all duration-300 hover:border-[#c4f542]/40 hover:text-[#111111]"
          >
            {line}
          </li>
        ))}
      </ul>
      <p className="relative mt-4 text-[11px] text-[#6b7280]">SSR gap — move metadata server-side.</p>
      <div className={cardAccentLine} aria-hidden />
    </div>
  );
}

function UiUxReportPreview() {
  return (
    <div className={toolReportPreviewCard}>
      <div className={cardGlowOrb} aria-hidden />
      <p className="relative text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b7280] dark:text-[#a1a1aa]">
        {toHeadingCase("Sample report")}
      </p>
      <div className="relative mt-4 grid grid-cols-2 gap-2 text-center text-[11px] sm:text-[12px]">
        {[
          { label: "Hierarchy", score: "B+" },
          { label: "Mobile", score: "A-" },
          { label: "Type scale", score: "C+" },
          { label: "Tap targets", score: "B" },
        ].map((cell) => (
          <div
            key={cell.label}
            className="rounded-xl border border-[#e5e7eb] bg-[#f9fafb] px-2 py-3 transition-colors group-hover:border-[#c4f542]/40 group-hover:bg-white dark:border-[#3f3f46] dark:bg-[#141416] dark:group-hover:border-[rgba(196,245,66,0.35)] dark:group-hover:bg-[#1c1c1f]"
          >
            <p className="text-[#6b7280] dark:text-[#a1a1aa]">{cell.label}</p>
            <p className="mt-0.5 text-lg font-semibold text-[#111111] dark:text-[#fafafa]">
              {cell.score}
            </p>
          </div>
        ))}
      </div>
      <p className="relative mt-4 text-[13px] leading-snug text-[#6b7280] dark:text-[#d4d4d8]">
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
    { icon: Image, text: "Hero image and web-font delay called out before tiny CSS tweaks" },
    { icon: Timer, text: "See which assets block paint before you trim bundles" },
    { icon: Smartphone, text: "Layout shift from banners and late slots ranked on the live page" },
    { icon: TrendingDown, text: "Rescan after deploy and compare medians in history" },
    { icon: Store, text: "Speed score sits with the store scanner so slow paint and conversion gaps share one workspace" },
  ],
  staggerHighlights: true,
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
    { icon: Smartphone, text: "Buy button and price stay readable above promo noise on mobile" },
    { icon: Type, text: "Type scale and line length for scan-friendly reading" },
    { icon: Layers, text: "Findings grouped by PDP, cart, and collection so the theme is fixed once" },
    { icon: MousePointerClick, text: "Tap targets and spacing on narrow viewports" },
    { icon: Store, text: "UX review sits with the store scanner so merchandising and usability share one workspace" },
  ],
  staggerHighlights: true,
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

export const PRE_DEPLOY_TOOL_CONFIG: EnhancedToolPageConfig = {
  content: PRE_DEPLOY_SEO_LANDING,
  badgeIcon: Rocket,
  highlights: [
    { icon: ShieldCheck, text: "Robots, canonical, and noindex mistakes before DNS cutover" },
    { icon: FileSearch, text: "Live HTTP response — not just static templates in CI" },
    { icon: RefreshCw, text: "Rescan the same staging URL until the gate is green" },
  ],
  stats: [
    { label: "When", value: "Pre-launch" },
    { label: "Pricing", value: "Free to start" },
    { label: "Surfaces", value: "Staging · prod" },
    { label: "Workspace", value: "Saved scans" },
  ],
  workflow: [
    {
      step: "01",
      title: "Scan release candidate",
      body: "Public staging or canary — the URL you are about to ship.",
      Icon: Rocket,
    },
    {
      step: "02",
      title: "Block on critical reds",
      body: "Indexing and canonical failures stay in the deploy checklist.",
      Icon: ShieldCheck,
    },
    {
      step: "03",
      title: "Document in history",
      body: "Prove the gate passed before marketing flips traffic.",
      Icon: ClipboardList,
    },
  ],
  whyAside: {
    label: "Why it matters",
    quote: "One stray noindex can silence a launch for weeks.",
  },
  factorsKicker: "Release checks",
  factorsSubtitle: "Environment hygiene, robots, sitemap paths, and template metadata on the URL you gate.",
  faqSubtitle: "Staging access, redirects, CI vs live fetch, and protected builds.",
  faqSectionId: "predeploy-tool-faq",
  interpretSecondaryHref: ROUTES.tools + "/seo-checker",
  interpretSecondaryLabel: "On-page search checker",
  reportPreview: <PreDeployReportPreview />,
};

export const JS_SEO_TOOL_CONFIG: EnhancedToolPageConfig = {
  content: JS_SEO_LANDING,
  badgeIcon: Code2,
  highlights: [
    { icon: Server, text: "See whether titles and copy exist before bundles run" },
    { icon: Code2, text: "Hydration gaps and thin initial HTML on SPA routes" },
    { icon: RefreshCw, text: "Re-audit after routing or lazy-load changes ship" },
  ],
  stats: [
    { label: "Stacks", value: "React · Next · Vue" },
    { label: "Pricing", value: "Free to start" },
    { label: "Signals", value: "HTML + links" },
    { label: "Workspace", value: "Saved scans" },
  ],
  workflow: [
    {
      step: "01",
      title: "Audit production URL",
      body: "Category, blog, or landing route — where JS owns the layout.",
      Icon: Code2,
    },
    {
      step: "02",
      title: "SSR search-critical fields",
      body: "Title, description, canonical, and primary copy in server HTML.",
      Icon: Server,
    },
    {
      step: "03",
      title: "Pair with on-page check",
      body: "Validate lengths and duplicates after crawl risk is clear.",
      Icon: FileSearch,
    },
  ],
  whyAside: {
    label: "Why it matters",
    quote: "Crawlers meet your HTML first — not your hydration event.",
  },
  factorsKicker: "Crawl signals",
  factorsSubtitle: "Server render, hydration, crawlable links, and indexable metadata on the URL you submit.",
  faqSubtitle: "Google rendering, App Router, Hydrogen, and rescan cadence.",
  faqSectionId: "jsseo-tool-faq",
  interpretSecondaryHref: ROUTES.tools + "/seo-checker",
  interpretSecondaryLabel: "On-page search checker",
  reportPreview: <JsSeoReportPreview />,
};