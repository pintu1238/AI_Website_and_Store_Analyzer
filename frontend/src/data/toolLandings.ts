import type { ToolLandingContent } from "@/components/marketing/ToolLandingPage";

export const SEO_CHECKER_LANDING: ToolLandingContent = {
  breadcrumb: "Search visibility checker",
  badge: "On-page search signals",
  title: "Free on-page search visibility checker",
  intro:
    "Audit title tags, meta descriptions, canonicals, robots directives, and heading structure on any public URL. Analyzer surfaces prioritized fixes you can ship in the next sprint — no generic spam scores.",
  scanTitle: "Audit your on-page search signals now",
  scanSubtitle: "Paste a homepage or key landing URL. Results include scores, issues, and recommended next steps.",
  whyTitle: "Why on-page search signals still win traffic",
  whyParagraphs: [
    "Search engines still lean on crawlable HTML: titles, descriptions, canonical tags, and a logical heading outline tell them what each page is about. Small mistakes — duplicate titles, missing descriptions, or blocked pages — compound across an entire site.",
    "Analyzer fetches the public HTML your visitors see, checks the signals that matter for discovery, and ranks issues so your team fixes high-impact metadata and structure before chasing long-tail tweaks.",
  ],
  factorsTitle: "Key on-page factors we inspect",
  factorSet: "seo",
  factors: [
    {
      key: "meta",
      title: "Title & meta description",
      body: "Length, uniqueness, and whether snippets match what users see on the page.",
    },
    {
      key: "canonical",
      title: "Canonical & duplicates",
      body: "rel=canonical, parameter variants, and href patterns that split ranking signals.",
    },
    {
      key: "crawl",
      title: "Crawlability",
      body: "Robots meta, noindex leaks, and links that bots can follow from the scanned URL.",
    },
    {
      key: "headings",
      title: "Heading outline",
      body: "H1–H3 hierarchy and keyword placement without stuffing or skipped levels.",
    },
  ],
  interpretTitle: "How to read your search visibility results",
  interpretParagraphs: [
    "Each scan produces category scores plus a short list of findings with severity. Start with blockers (noindex on production, missing titles) before polish items like description length.",
    "Save the site in your dashboard to compare scores after deploys. For Shopify storefronts, pair this with the conversion checklist scan to cover merchandising and trust blocks too.",
  ],
  faqTitle: "Search visibility checker FAQ",
  faqs: [
    {
      question: "Do I need to install anything on my site?",
      answer:
        "No. Paste a public URL. Analyzer requests the page like a visitor and inspects the HTML response — no tag manager snippet required for V1.",
    },
    {
      question: "Does this replace Google Search Console?",
      answer:
        "No. Use Search Console for index coverage and queries. Analyzer is a fast technical on-page check before or after you ship changes.",
    },
    {
      question: "Can I scan staging URLs?",
      answer:
        "Only if the URL is reachable on the public internet without VPN or IP allowlists. Use pre-deployment checks before you open staging to the world.",
    },
    {
      question: "How often should I rescan?",
      answer:
        "After every meaningful deploy — theme updates, new collections, or CMS template changes — and monthly on top traffic landing pages.",
    },
    {
      question: "Is JavaScript rendering supported?",
      answer:
        "V1 analyzes the HTML returned on the first fetch. For heavy client-rendered apps, use the JavaScript crawl audit tool and verify critical metadata in server-rendered HTML.",
    },
  ],
  relatedTitle: "Related search readiness guides",
  relatedSlugs: [
    "technical-seo-audit-checklist",
    "title-meta-length-2026",
    "canonical-urls-duplicate-content",
    "accessibility-fixes-that-ship",
  ],
  ctaTitle: "Run a free on-page search visibility audit",
  ctaBody: "Paste your URL — signup is free and keeps history so you can prove fixes moved the score.",
};

export const PERFORMANCE_CHECKER_LANDING: ToolLandingContent = {
  breadcrumb: "Performance checker",
  badge: "Core Web Vitals",
  title: "Website speed & Core Web Vitals checker",
  intro:
    "Measure how fast your page feels: loading, visual stability, and interaction readiness. See which assets and layout shifts drag scores down so performance work targets real user pain, not vanity metrics.",
  scanTitle: "Benchmark your page speed",
  scanSubtitle: "Use a production URL with real content — hero images, fonts, and third-party scripts included.",
  whyTitle: "Why speed is a product metric",
  whyParagraphs: [
    "Slow pages bleed conversion. Largest Contentful Paint, layout shift, and interaction delay correlate with bounce on storefronts and signup flows alike.",
    "Analyzer captures lab-style signals from the live page, highlights heavy resources, and ties results back to your workspace history so you can prove LCP improved after image or font changes.",
  ],
  factorsTitle: "Performance factors in your report",
  factorSet: "performance",
  factors: [
    {
      key: "lcp",
      title: "Largest Contentful Paint",
      body: "Which element paints last and whether images, fonts, or server delay dominate.",
    },
    {
      key: "cls",
      title: "Layout stability",
      body: "Unexpected shifts from ads, web fonts, or dynamic content injection.",
    },
    {
      key: "inp",
      title: "Interaction readiness",
      body: "How long input feels blocked after the page appears interactive.",
    },
    {
      key: "weight",
      title: "Payload & blocking",
      body: "Oversized assets, render-blocking scripts, and compression gaps.",
    },
  ],
  interpretTitle: "Interpreting performance results",
  interpretParagraphs: [
    "Focus on the slowest metric first — usually LCP on marketing pages or CLS on content-heavy templates. Fix the specific element Analyzer names before micro-optimizing unrelated bundles.",
    "Rescan from the dashboard after deploy. For Shopify themes, combine this with the store checklist to catch large hero assets and script tags on PDP templates.",
  ],
  faqTitle: "Performance checker FAQ",
  faqs: [
    {
      question: "Is this a full Lighthouse run?",
      answer:
        "Analyzer uses an automated lab snapshot suited for quick comparisons, not a full local Lighthouse CI profile. Use it to catch regressions between scans.",
    },
    {
      question: "Do I need RUM data?",
      answer: "No npm install or snippet is required on this page. Paste a URL and review the lab snapshot.",
    },
    {
      question: "Why do scores vary between runs?",
      answer:
        "Network, CDN cache, and third-party ads introduce noise. Run multiple scans and compare medians in history.",
    },
    {
      question: "Mobile or desktop?",
      answer:
        "The scan reflects Analyzer’s current mobile-oriented configuration. Compare the same URL over time rather than against unrelated tools.",
    },
    {
      question: "What should I fix first?",
      answer: "Optimize the LCP element, defer non-critical JS, and reserve space for images and embeds to cut CLS.",
    },
  ],
  relatedTitle: "Performance guides",
  relatedSlugs: [
    "core-web-vitals-for-product-teams",
    "lcp-optimization-guide",
    "technical-seo-audit-checklist",
    "title-meta-length-2026",
  ],
  ctaTitle: "Check your Core Web Vitals",
  ctaBody: "Free scans with saved history — ideal before a launch window or theme release.",
};

export const ACCESSIBILITY_CHECKER_LANDING: ToolLandingContent = {
  breadcrumb: "Accessibility checker",
  badge: "WCAG oriented",
  title: "Web accessibility checker",
  intro:
    "Find contrast failures, missing alternative text, weak labels, and landmark issues before they reach customers or compliance review. Fixes are ranked so designers and engineers know what to tackle in one sprint.",
  scanTitle: "Run an accessibility scan",
  scanSubtitle: "Works on any public page — marketing sites, app shells, and Shopify storefronts.",
  whyTitle: "Accessibility is baseline quality",
  whyParagraphs: [
    "WCAG issues block real users — keyboard-only shoppers, low-vision readers, and assistive tech users. Many failures are automatic to detect: color contrast, image alt text, and form labels.",
    "Analyzer lists violations with context so you can fix them without running a separate axe tab on every release. Saved scans prove progress for stakeholders.",
  ],
  factorsTitle: "What we check automatically",
  factorSet: "accessibility",
  factors: [
    {
      key: "contrast",
      title: "Color contrast",
      body: "Text and UI controls against backgrounds for readable AA-oriented thresholds.",
    },
    {
      key: "alt",
      title: "Images & alt text",
      body: "Decorative vs informative images and empty alt attributes on product media.",
    },
    {
      key: "labels",
      title: "Forms & labels",
      body: "Inputs tied to visible labels, placeholders that replace labels, and error association.",
    },
    {
      key: "landmarks",
      title: "Landmarks & structure",
      body: "Main, nav, and heading order so screen readers can skim efficiently.",
    },
  ],
  interpretTitle: "Using accessibility findings",
  interpretParagraphs: [
    "Tackle critical issues first — controls users cannot operate with a keyboard or text they cannot read. Cosmetic warnings can follow once blockers are cleared.",
    "Pair automated scans with a quick manual pass on checkout and account flows. Re-run after theme or component library updates.",
  ],
  faqTitle: "Accessibility FAQ",
  faqs: [
    {
      question: "Does this guarantee WCAG compliance?",
      answer:
        "Automated checks catch a subset of WCAG success criteria. They are necessary but not sufficient for a full conformance claim.",
    },
    {
      question: "Can it scan logged-in pages?",
      answer: "Only URLs reachable without authentication. Test gated flows separately in your app.",
    },
    {
      question: "How is this different from browser extensions?",
      answer: "Analyzer stores results per URL in your workspace so teams share one history of fixes.",
    },
    {
      question: "Do you test with screen readers?",
      answer: "V1 is rules-based on the fetched DOM. Manual screen reader smoke tests are still recommended for releases.",
    },
    {
      question: "What about Shopify themes?",
      answer:
        "Storefronts benefit from alt text on product grids, contrast on sale badges, and labeled cart inputs — all common automated findings.",
    },
  ],
  relatedTitle: "Accessibility guides",
  relatedSlugs: [
    "accessibility-fixes-that-ship",
    "core-web-vitals-for-product-teams",
    "technical-seo-audit-checklist",
    "canonical-urls-duplicate-content",
  ],
  ctaTitle: "Scan for accessibility issues",
  ctaBody: "Ship inclusive experiences — start with a free URL scan and track fixes in history.",
};

export const UI_UX_REVIEW_LANDING: ToolLandingContent = {
  breadcrumb: "UI/UX review",
  badge: "Design quality",
  title: "AI-assisted UI/UX website review",
  intro:
    "Evaluate visual hierarchy, mobile viewport behavior, typography rhythm, and tap targets on public pages. Get practical feedback merchandisers and designers can act on without a full redesign phase.",
  scanTitle: "Review your page UX",
  scanSubtitle: "Best for homepages, product detail templates, and high-traffic landing pages.",
  whyTitle: "UX problems hide in plain sight",
  whyParagraphs: [
    "Cluttered heroes, tiny mobile buttons, and inconsistent type scales erode trust — especially on ecommerce where scanning speed matters.",
    "Analyzer combines layout heuristics with your scan history so you can compare before/after theme changes and prove readability improved.",
  ],
  factorsTitle: "UX signals in the report",
  factorSet: "ui-ux",
  factors: [
    {
      key: "hierarchy",
      title: "Visual hierarchy",
      body: "Whether primary CTAs, pricing, and value props stand out above secondary noise.",
    },
    {
      key: "mobile",
      title: "Mobile viewport",
      body: "Readable type, spacing, and tap areas on narrow screens.",
    },
    {
      key: "typography",
      title: "Typography & rhythm",
      body: "Font sizes, line length, and consistent heading levels across sections.",
    },
    {
      key: "interaction",
      title: "Interaction design",
      body: "Buttons, links, and forms that look and behave like one system.",
    },
  ],
  interpretTitle: "Turning UX feedback into tickets",
  interpretParagraphs: [
    "Group findings by template — PDP, cart, collection — so theme developers fix root layout issues once. Avoid one-off CSS patches per page.",
    "For Shopify stores, run the conversion checklist scan alongside this review to align merchandising blocks with usability fixes.",
  ],
  faqTitle: "UI/UX review FAQ",
  faqs: [
    {
      question: "Is this a substitute for user testing?",
      answer: "No. Automated layout review complements — not replaces — sessions with real shoppers.",
    },
    {
      question: "Does it critique brand visuals?",
      answer: "It focuses on usability patterns: hierarchy, spacing, and mobile ergonomics, not subjective taste.",
    },
    {
      question: "Can agencies use it for client sites?",
      answer: "Yes. Save scans per client domain in your workspace and export talking points from history.",
    },
    {
      question: "What URLs work best?",
      answer: "Live production pages with real products and navigation — not empty staging shells.",
    },
    {
      question: "How often should we review?",
      answer: "After major theme releases, seasonal campaigns, and quarterly on top entry pages.",
    },
  ],
  relatedTitle: "Design & quality reads",
  relatedSlugs: [
    "accessibility-fixes-that-ship",
    "core-web-vitals-for-product-teams",
    "lcp-optimization-guide",
    "technical-seo-audit-checklist",
  ],
  ctaTitle: "Get a UI/UX snapshot",
  ctaBody: "Paste a URL for structured UX feedback — free account keeps your iteration history.",
};

export const PRE_DEPLOY_SEO_LANDING: ToolLandingContent = {
  breadcrumb: "Pre-deployment search check",
  badge: "Release gate",
  title: "Pre-deployment search visibility check",
  intro:
    "Catch robots.txt leaks, staging noindex mistakes, broken canonicals, and sitemap gaps before traffic hits production. Treat every release like a checklist, not a panic search console review.",
  scanTitle: "Gate your next release",
  scanSubtitle: "Point at staging or pre-prod only when it is intentionally public for QA.",
  whyTitle: "Launch week indexation failures are expensive",
  whyParagraphs: [
    "A single noindex on production, an accidental disallow, or a missing canonical on a new template can suppress entire sections from search for weeks.",
    "Run this check after build, before DNS cutover. Analyzer highlights release-risk metadata so engineering and growth share the same pass/fail list.",
  ],
  factorsTitle: "Pre-launch checks",
  factorSet: "predeploy",
  factors: [
    {
      key: "staging",
      title: "Environment hygiene",
      body: "Staging banners, auth walls, and environment headers that should not ship.",
    },
    {
      key: "robots",
      title: "Robots & indexing",
      body: "Meta robots, X-Robots-Tag, and robots.txt rules that block launch URLs.",
    },
    {
      key: "sitemap",
      title: "Sitemap & discovery",
      body: "Whether new routes are discoverable and linked from crawl paths.",
    },
    {
      key: "meta",
      title: "Template metadata",
      body: "Per-template titles and descriptions on new routes before go-live.",
    },
  ],
  interpretTitle: "Release workflow",
  interpretParagraphs: [
    "Block the deploy if critical indexing issues appear. Re-scan after the fix on the same URL to confirm green metadata.",
    "Document the scan in history so retrospectives show what slipped last quarter — common on headless and Shopify Online Store 2.0 migrations.",
  ],
  faqTitle: "Pre-deployment FAQ",
  faqs: [
    {
      question: "Should I scan production or staging?",
      answer:
        "Scan the environment you are about to ship. Staging must be publicly reachable; otherwise validate on a production canary URL.",
    },
    {
      question: "Does this validate redirects?",
      answer: "V1 focuses on HTML metadata and crawl signals on the scanned URL. Test redirect maps separately.",
    },
    {
      question: "How is this different from CI lint?",
      answer: "It exercises the live HTTP response, catching CMS or theme mistakes unit tests miss.",
    },
    {
      question: "Can I automate it?",
      answer: "Save the URL in Analyzer and re-run from the dashboard after each build until launch.",
    },
    {
      question: "What about password-protected staging?",
      answer: "Protected URLs cannot be fetched. Open a temporary QA window or use a mirror with production data.",
    },
  ],
  relatedTitle: "Launch readiness",
  relatedSlugs: [
    "technical-seo-audit-checklist",
    "canonical-urls-duplicate-content",
    "title-meta-length-2026",
    "core-web-vitals-for-product-teams",
  ],
  ctaTitle: "Run a pre-launch search gate",
  ctaBody: "One URL, one checklist — ship without surprise deindexing.",
};

export const JS_SEO_LANDING: ToolLandingContent = {
  breadcrumb: "JavaScript crawl audit",
  badge: "Modern stacks",
  title: "JavaScript crawl audit tool",
  intro:
    "Single-page apps and hybrid frameworks can hide titles, links, and body copy from crawlers. Compare what Analyzer receives in the initial HTML against what users need indexed.",
  scanTitle: "Audit JS rendering risk",
  scanSubtitle: "Ideal for React, Next.js, Vue, and Shopify headless storefronts.",
  whyTitle: "Crawlers still start with HTML",
  whyParagraphs: [
    "If critical content loads only after hydration, search engines may see an empty shell. That hurts category pages, blogs, and programmatic landing routes.",
    "This audit flags thin initial HTML, missing internal links, and metadata that only appears client-side — so you can move search-critical fields into server render.",
  ],
  factorsTitle: "JavaScript crawl factors",
  factorSet: "jsseo",
  factors: [
    {
      key: "render",
      title: "Server-rendered content",
      body: "Whether meaningful text and links exist before client bundles execute.",
    },
    {
      key: "hydrate",
      title: "Hydration gaps",
      body: "Mismatches between HTML snapshot and post-hydration DOM on key fields.",
    },
    {
      key: "crawl",
      title: "Crawlable navigation",
      body: "Internal links present in HTML — not only via click handlers.",
    },
    {
      key: "index",
      title: "Indexable metadata",
      body: "Title, description, and canonical available without waiting on JS.",
    },
  ],
  interpretTitle: "Fixing JavaScript crawl issues",
  interpretParagraphs: [
    "Move titles, descriptions, and primary body copy into SSR or SSG. Defer non-essential widgets after paint, not before metadata renders.",
    "Re-scan after deploy and compare HTML source view to Analyzer findings. Pair with the on-page search visibility checker for metadata length validation.",
  ],
  faqTitle: "JavaScript crawl FAQ",
  faqs: [
    {
      question: "Do you execute JavaScript like Google?",
      answer:
        "V1 inspects the initial response and DOM signals Analyzer can fetch. For full rendering parity, verify with Search Console URL inspection.",
    },
    {
      question: "Is Next.js App Router supported?",
      answer: "Any public URL works. Ensure RSC routes emit metadata server-side for best results.",
    },
    {
      question: "What about Shopify Hydrogen?",
      answer: "Scan production storefront URLs and confirm collection copy appears in view-source.",
    },
    {
      question: "Can this fix hydration for me?",
      answer: "No — it lists risks. Engineering moves search metadata fields into server render and fixes link components.",
    },
    {
      question: "How often should SPAs rescan?",
      answer: "After routing changes, new lazy routes, or marketing pages built as client-only components.",
    },
  ],
  relatedTitle: "Technical search readiness for apps",
  relatedSlugs: [
    "technical-seo-audit-checklist",
    "canonical-urls-duplicate-content",
    "title-meta-length-2026",
    "lcp-optimization-guide",
  ],
  ctaTitle: "Audit JavaScript crawl risk",
  ctaBody: "Paste your app URL — see what crawlers get before hydration.",
};