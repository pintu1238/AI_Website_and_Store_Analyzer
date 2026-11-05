export type CompareGuideSlug = "lighthouse" | "pagespeed" | "wave";

export type CompareGuide = {
  slug: CompareGuideSlug;
  competitor: string;
  title: string;
  eyebrow: string;
  intro: string;
  summary: string;
  points: string[];
  rows: Array<{ label: string; competitor: string; analyzer: string }>;
  bestFor: string;
  ctaTitle: string;
  ctaBody: string;
};

export const COMPARE_GUIDES: Record<CompareGuideSlug, CompareGuide> = {
  lighthouse: {
    slug: "lighthouse",
    competitor: "Google Lighthouse",
    title: "Analyzer vs Google Lighthouse",
    eyebrow: "Chrome DevTools comparison",
    intro:
      "Lighthouse is excellent for lab performance and accessibility snapshots inside Chrome. Analyzer wraps those signals into a 5-pillar storefront audit with ranked fixes you can save and rescan.",
    summary:
      "Compare Chrome DevTools lab profiling with a unified 5-pillar audit, on-page search checks, and prioritized remediation.",
    points: [
      "5-pillar scan vs isolated audit tabs",
      "Canonical, robots, and metadata depth",
      "Prioritized remediation instead of scores only",
    ],
    rows: [
      {
        label: "Primary focus",
        competitor: "Performance, a11y, best practices, SEO tabs",
        analyzer: "Search, speed, a11y, UI/UX, and security together",
      },
      {
        label: "Workflow",
        competitor: "DevTools / CI lab run",
        analyzer: "Paste URL → scored report → ranked fixes",
      },
      {
        label: "Storefront depth",
        competitor: "Generic page audit",
        analyzer: "On-page crawl readiness + conversion UX signals",
      },
      {
        label: "Follow-up",
        competitor: "Export / re-run locally",
        analyzer: "Saved reports, history, and rescans in one workspace",
      },
    ],
    bestFor:
      "Teams that already use Lighthouse in DevTools but need one place for search visibility, UX, and security alongside speed scores.",
    ctaTitle: "Run a Lighthouse-style audit — plus four more pillars",
    ctaBody: "Paste a storefront URL and get a unified Analyzer report with ranked next steps.",
  },
  pagespeed: {
    slug: "pagespeed",
    competitor: "Google PageSpeed Insights",
    title: "Analyzer vs Google PageSpeed Insights",
    eyebrow: "Field & lab speed comparison",
    intro:
      "PageSpeed Insights is built around Core Web Vitals and field data. Analyzer adds search visibility, accessibility, UI/UX, and security so pre-launch checks are not speed-only.",
    summary:
      "Compare field-style speed snapshots with an instant lab audit that also covers search visibility, accessibility, and security.",
    points: [
      "Instant pre-deployment testing",
      "Multi-pillar search and accessibility analysis",
      "Saved reports in your workspace",
    ],
    rows: [
      {
        label: "Primary focus",
        competitor: "Core Web Vitals + lab speed",
        analyzer: "Speed plus four additional audit pillars",
      },
      {
        label: "Audience",
        competitor: "SEO / performance specialists",
        analyzer: "Product, growth, and engineering teams together",
      },
      {
        label: "Output",
        competitor: "Score + opportunity list for speed",
        analyzer: "Cross-pillar findings ranked by impact",
      },
      {
        label: "History",
        competitor: "One-off URL checks",
        analyzer: "Workspace history and rescan comparisons",
      },
    ],
    bestFor:
      "Release gates where speed matters, but you also need crawl, a11y, and UX checks before shipping a theme or campaign page.",
    ctaTitle: "Go beyond a PageSpeed score",
    ctaBody: "Run Analyzer for speed, search visibility, accessibility, UI/UX, and security in one pass.",
  },
  wave: {
    slug: "wave",
    competitor: "WebAIM WAVE",
    title: "Analyzer vs WebAIM WAVE",
    eyebrow: "Accessibility overlay comparison",
    intro:
      "WAVE is a strong visual accessibility overlay for spotting contrast and structure issues. Analyzer pairs automated a11y checks with Core Web Vitals, crawl readiness, and security so accessibility is not a silo.",
    summary:
      "Compare visual accessibility overlays with automated checks plus Core Web Vitals, technical crawl readiness, and security signals.",
    points: [
      "Accessibility plus four additional pillars",
      "Issue list with category and severity",
      "Workflow that lives next to your other audits",
    ],
    rows: [
      {
        label: "Primary focus",
        competitor: "Visual a11y overlays & icons",
        analyzer: "Automated a11y plus search, speed, UX, security",
      },
      {
        label: "Review style",
        competitor: "Page overlay while browsing",
        analyzer: "Scored report with prioritized findings",
      },
      {
        label: "Coverage",
        competitor: "Accessibility-first",
        analyzer: "Five pillars in a single storefront scan",
      },
      {
        label: "Team handoff",
        competitor: "Manual notes from overlays",
        analyzer: "Shareable report + history in the dashboard",
      },
    ],
    bestFor:
      "Accessibility-minded teams that still need performance, SEO, and security signals in the same audit workflow.",
    ctaTitle: "Accessibility checks that ship with the rest of your audit",
    ctaBody: "Scan a URL once and review a11y findings alongside search, speed, UI/UX, and security.",
  },
};

export const COMPARE_GUIDE_LIST = Object.values(COMPARE_GUIDES);

export function getCompareGuide(slug: string): CompareGuide | undefined {
  return COMPARE_GUIDES[slug as CompareGuideSlug];
}

export function isCompareGuideSlug(slug: string): slug is CompareGuideSlug {
  return slug in COMPARE_GUIDES;
}
