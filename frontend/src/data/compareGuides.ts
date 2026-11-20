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
    title: "SignalCart vs Google Lighthouse",
    eyebrow: "Lab audit vs storefront checklist",
    intro:
      "Lighthouse profiles one page inside Chrome: performance, accessibility, and best practices. SignalCart reads the public Shopify storefront and scores urgency, trust, product page, and cart, then ranks the next fix.",
    summary:
      "Lighthouse profiles one page in Chrome. SignalCart scores the public site across search, speed, accessibility, and UI/UX in one report.",
    points: [
      "Four checklist groups, not isolated lab tabs",
      "Shopper-facing gaps, not a score alone",
      "A ranked next fix you can open again",
    ],
    rows: [
      {
        label: "Primary focus",
        competitor: "Performance, accessibility, and best-practice tabs",
        analyzer: "Urgency, trust, product page, and cart",
      },
      {
        label: "Workflow",
        competitor: "Run in Chrome DevTools on one page",
        analyzer: "Paste a public store URL and open the checklist",
      },
      {
        label: "Storefront depth",
        competitor: "A generic page audit",
        analyzer: "What a shopper can actually see and act on",
      },
      {
        label: "Follow-up",
        competitor: "Re-run the lab profile locally",
        analyzer: "Saved report, history, and a rescan in the workspace",
      },
    ],
    bestFor:
      "Teams that already run Lighthouse, and still need one brief for the conversion gaps on a Shopify storefront.",
    ctaTitle: "Score the storefront Lighthouse does not rank",
    ctaBody:
      "Paste a public Shopify URL. SignalCart returns urgency, trust, product page, and cart with the next fix ranked.",
  },
  pagespeed: {
    slug: "pagespeed",
    competitor: "Google PageSpeed Insights",
    title: "SignalCart vs Google PageSpeed Insights",
    eyebrow: "Speed score vs conversion checklist",
    intro:
      "PageSpeed Insights tells you how fast a URL loads, in the lab and in the field. SignalCart asks a different question: does the public storefront give a shopper a reason to trust it, feel the offer, and move through product page and cart.",
    summary:
      "PageSpeed answers how fast the URL loads. SignalCart answers what to fix first across the whole public site.",
    points: [
      "A conversion checklist beside the speed score",
      "Trust, urgency, and cart in one report",
      "Scans saved in the workspace",
    ],
    rows: [
      {
        label: "Primary focus",
        competitor: "Core Web Vitals and lab speed",
        analyzer: "Urgency, trust, product page, and cart",
      },
      {
        label: "Audience",
        competitor: "People tuning load time",
        analyzer: "Founders, design, and engineering on one brief",
      },
      {
        label: "Output",
        competitor: "A speed score and a list of opportunities",
        analyzer: "Checklist gaps ranked by what to ship next",
      },
      {
        label: "History",
        competitor: "A fresh check each time you open the URL",
        analyzer: "Workspace history and a rescan you can compare",
      },
    ],
    bestFor:
      "Teams who already watch PageSpeed, and need to know if the product page and cart still fail the shopper.",
    ctaTitle: "Keep the speed score. Add the checklist.",
    ctaBody:
      "Run SignalCart when the question is the storefront, not only how fast the first page arrives.",
  },
  wave: {
    slug: "wave",
    competitor: "WebAIM WAVE",
    title: "SignalCart vs WebAIM WAVE",
    eyebrow: "Overlay vs ranked checklist",
    intro:
      "WAVE is a visual pass for contrast, labels, and structure while you browse. SignalCart does not replace that review. It scores the public Shopify storefront on urgency, trust, product page, and cart so the rest of the buying path has a report too.",
    summary:
      "WAVE flags contrast and structure on the page you are viewing. SignalCart turns the same URL into a multi-pillar ranked report.",
    points: [
      "A scored report instead of an overlay",
      "Four groups, not accessibility alone",
      "A brief the whole team can open",
    ],
    rows: [
      {
        label: "Primary focus",
        competitor: "Contrast, labels, and page structure",
        analyzer: "Urgency, trust, product page, and cart",
      },
      {
        label: "Review style",
        competitor: "Icons on the page while you browse",
        analyzer: "A checklist with the next fix written out",
      },
      {
        label: "Coverage",
        competitor: "The page open in the browser",
        analyzer: "The public storefront a shopper can reach",
      },
      {
        label: "Team handoff",
        competitor: "Notes taken from the overlay",
        analyzer: "One report in the workspace, ready to share",
      },
    ],
    bestFor:
      "Teams who use WAVE for accessibility, and still need trust, urgency, and cart called out in the same pass.",
    ctaTitle: "Keep the overlay. Add the storefront brief.",
    ctaBody:
      "Scan a public Shopify URL and read urgency, trust, product page, and cart without leaving the checklist.",
  },
};

export const COMPARE_GUIDE_LIST = Object.values(COMPARE_GUIDES);

export function getCompareGuide(slug: string): CompareGuide | undefined {
  return COMPARE_GUIDES[slug as CompareGuideSlug];
}

export function isCompareGuideSlug(slug: string): slug is CompareGuideSlug {
  return slug in COMPARE_GUIDES;
}
