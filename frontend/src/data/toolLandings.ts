import type { ToolLandingContent } from "@/components/marketing/ToolLandingPage";

export const SEO_CHECKER_LANDING: ToolLandingContent = {
  breadcrumb: "Search visibility",
  badge: "SignalCart · discovery",
  title: "Search visibility for your Shopify storefront",
  intro:
    "SignalCart reads the public HTML on a homepage, collection, or product page — titles, descriptions, canonicals, and headings — then ranks what keeps that URL from being found. Fix discovery before you polish the theme.",
  scanTitle: "Check a live store URL",
  scanSubtitle:
    "Paste a public homepage, collection, or product page. No theme login. The score and the missing signals land in your workspace.",
  whyTitle: "Shoppers cannot buy a page search cannot name",
  whyParagraphs: [
    "A product page can look finished in the theme editor and still ship with a duplicate title, a thin description, or a canonical that points at the wrong variant. Collections copy the same headline across dozens of URLs. Crawlers and shoppers both read that HTML first.",
    "This scan uses the same SignalCart pass as the conversion checklist: one public URL, a score out of 100, and findings ranked so the team ships blockers before copy polish. Pair it with the store scanner when you want urgency, trust, product page, and cart in the same workspace.",
  ],
  factorsTitle: "What the search visibility score checks",
  factorSet: "seo",
  factors: [
    {
      key: "meta",
      title: "Title and description",
      body: "Whether the storefront names the product or collection clearly, and whether the snippet is long enough to stand alone in search.",
    },
    {
      key: "canonical",
      title: "Canonical and duplicates",
      body: "One URL for the product. Color, size, and filter variants that split the same page are called out before they dilute the listing.",
    },
    {
      key: "crawl",
      title: "Crawl access",
      body: "Noindex on a live collection, a robots tag that blocks the PDP, and links a crawler cannot follow from the page you scanned.",
    },
    {
      key: "headings",
      title: "Heading outline",
      body: "One clear H1, then H2 and H3 in the order a shopper scans the page — product name, proof, and offer, without skipped levels.",
    },
  ],
  interpretTitle: "How to use the score",
  interpretParagraphs: [
    "Start at the top of the findings list. A missing title or a noindex on production is a blocker. A short description is polish. The score moves when those HTML signals change, not when the hero image is swapped.",
    "Save the store in your workspace and rescan after the theme or a collection template ships. When discovery is clean, run the full checklist so urgency, trust, the product page, and cart sit next to this score.",
  ],
  faqTitle: "Search visibility questions",
  faqs: [
    {
      question: "Do I install anything on the Shopify theme?",
      answer:
        "No. Paste a public URL. SignalCart fetches the page the way a shopper or crawler would and reads the HTML. No app embed and no tag snippet.",
    },
    {
      question: "Which URLs should I scan?",
      answer:
        "Start with the homepage, your highest-traffic collection, and one hero product page. Those three templates usually share the title, canonical, and heading mistakes.",
    },
    {
      question: "Does this replace the full store scan?",
      answer:
        "No. Search visibility is one module. The store scanner runs the Shopify conversion checklist across urgency, trust, the product page, and cart. Use both when you want discovery and conversion in the same workspace.",
    },
    {
      question: "Can I scan a password page or a draft theme?",
      answer:
        "Only if the URL is public. Password pages, preview themes, and VPN-only staging are not fetched. Open the URL in a private window first, then paste it here.",
    },
    {
      question: "When should I rescan?",
      answer:
        "After a theme publish, a new collection template, or a bulk title change. The workspace keeps the earlier score so you can see what moved.",
    },
  ],
  relatedTitle: "Related storefront checks",
  relatedSlugs: [
    "technical-seo-audit-checklist",
    "title-meta-length-2026",
    "canonical-urls-duplicate-content",
    "accessibility-fixes-that-ship",
  ],
  ctaTitle: "Check search visibility on a live store URL",
  ctaBody:
    "Paste a homepage, collection, or product page. The score is free to start, and the workspace keeps it next to your checklist scans.",
};

export const PERFORMANCE_CHECKER_LANDING: ToolLandingContent = {
  breadcrumb: "Performance checker",
  badge: "Storefront speed",
  title: "See how fast your Shopify store feels",
  intro:
    "SignalCart checks loading, layout stability, and tap delay on a live store URL. The brief names the hero, product image, theme app, or banner that is holding the sale back — next to the same workspace as your conversion checklist.",
  scanTitle: "Check a live store URL",
  scanSubtitle:
    "Use the public storefront. Real product photos, the announcement bar, and installed theme apps all count.",
  whyTitle: "Speed is part of the sale",
  whyParagraphs: [
    "A store can show urgency, trust, and a clear product page and still lose the shopper who waits on the first image. On Shopify, that wait is usually the homepage hero, the product photo, or a stack of apps loading before the buy box.",
    "This check sits with the nine conversion groups. The checklist scores what the page says. The performance check scores how long that page takes to become usable. Both land in one saved scan.",
  ],
  factorsTitle: "What the speed brief measures",
  factorSet: "performance",
  factors: [
    {
      key: "lcp",
      title: "Largest Contentful Paint",
      body: "The largest thing the shopper waits on — usually the hero or the product image — and whether fonts or the server are the reason it is late.",
    },
    {
      key: "cls",
      title: "Layout stability",
      body: "Jumps from countdown bars, review widgets, late images, and sticky bars that shove the add-to-cart button after the page appears.",
    },
    {
      key: "inp",
      title: "Tap delay",
      body: "How long a tap on size, quantity, or add to cart waits because theme apps and the cart drawer are still busy.",
    },
    {
      key: "weight",
      title: "Page weight",
      body: "Oversized media, render-blocking scripts, and app tags that download before the offer is readable.",
    },
  ],
  interpretTitle: "How to use the result",
  interpretParagraphs: [
    "Start with the slowest number. On a product page that is usually the main image. On the homepage it is often the hero or a slideshow. Fix that element before you trim unrelated code.",
    "Run the check again after the theme or app change ships. History keeps the earlier score so you can see whether the store actually got faster, not only whether the file size dropped.",
  ],
  faqTitle: "Performance checker questions",
  faqs: [
    {
      question: "Is this the same as the conversion checklist?",
      answer:
        "No. The checklist scores urgency, trust, product clarity, and checkout content. This page scores how fast that storefront loads and responds. Both belong in the same SignalCart workspace.",
    },
    {
      question: "Do I install anything on the theme?",
      answer:
        "No snippet. Paste a public Shopify URL. SignalCart requests the page the way a shopper would and reads the lab snapshot.",
    },
    {
      question: "Which URL should I paste?",
      answer:
        "The live homepage, a real product page, or the cart. Staging only works when the URL is public and does not sit behind a password.",
    },
    {
      question: "Why does the score move between runs?",
      answer:
        "CDN cache, apps, and the network change the numbers. Scan the same URL more than once and compare the saved history instead of one lucky run.",
    },
    {
      question: "What should we fix first?",
      answer:
        "The element named as largest paint, then anything that shifts the buy box, then scripts that delay the first tap. Compressing a logo while the product image is still late will not move the score.",
    },
  ],
  relatedTitle: "Keep going",
  relatedSlugs: [
    "core-web-vitals-for-product-teams",
    "lcp-optimization-guide",
    "technical-seo-audit-checklist",
    "title-meta-length-2026",
  ],
  ctaTitle: "Check your store speed",
  ctaBody:
    "Paste a public Shopify URL. The speed brief is saved with your scans, ready to compare after the next theme release.",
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
  badge: "SignalCart · conversion UI",
  title: "AI-powered UI/UX website review",
  intro:
    "SignalCart scores how a live Shopify storefront looks and works across the same nine checklist groups as the store scanner — sale urgency, social proof, buy bar, checkout ease, and the rest. Twenty-three conversion points become one ranked report your theme team can act on.",
  scanTitle: "Scan a public storefront",
  scanSubtitle:
    "Homepage, product page, and cart where available. Same checklist groups and scores you see in Dashboard and Audit.",
  whyTitle: "Conversion UI is merchandising, not just brand polish",
  whyParagraphs: [
    "A PDP can ship with strong photography and still hide reviews, bury the sticky add-to-cart, or scatter trust badges below the fold. A cart without express pay or a clear subtotal reads unfinished even when the offer is right.",
    "SignalCart groups every finding under nine equal-weight categories — from countdown and low-stock cues to related products and cart layout. Designers, growth, and dev share one score out of 100 and the same point-level fixes after every scan.",
  ],
  factorsTitle: "Five lenses on the storefront checklist",
  factorSet: "ui-ux",
  factors: [
    {
      key: "urgency_buy",
      title: "Urgency and buy bar",
      body: "Sale urgency, stock pressure, and sticky add-to-cart — countdowns, low-stock cues, and a buy bar that stays visible on mobile scroll.",
    },
    {
      key: "trust_proof",
      title: "Trust and social proof",
      body: "Reviews, photo proof, ratings above the title, payment logos, brand marquees, and trust benefit rows before checkout.",
    },
    {
      key: "product_page",
      title: "Product page UI",
      body: "PDP basics, variants, benefit bullets, FAQ, comparison, and how-to blocks — clarity and education on one template.",
    },
    {
      key: "discovery_cart",
      title: "Discovery and checkout",
      body: "Related products, wishlist, cart layout, footer FAQ, and express pay on the path from browse to buy.",
    },
    {
      key: "checklist_map",
      title: "Nine groups, one score",
      body: "Every lens rolls into nine equal-weight checklist groups and 23 points — the same breakdown in Dashboard, Audit, and History.",
    },
  ],
  interpretTitle: "Ship theme fixes from the checklist",
  interpretParagraphs: [
    "Open the category that scored lowest — urgency, trust, or checkout — and fix the missing points in the theme once. Each row ties to a checklist code so design and dev are not guessing from screenshots alone.",
    "Rescan from the store scanner or this URL check after a theme publish. History keeps the earlier nine-group breakdown so you can prove the PDP got clearer and the cart got faster to trust.",
  ],
  faqTitle: "UI/UX review FAQ",
  faqs: [
    {
      question: "Are these the same nine groups as the dashboard audit?",
      answer:
        "Yes. Sale urgency, stock pressure, buy bar, social proof, brand trust, product clarity, product education, discovery, and checkout ease — each with checklist points and an equal-weight score out of 100.",
    },
    {
      question: "Does this replace a full store scan?",
      answer:
        "This page explains the UI side of the checklist and lets you paste a URL for a focused read. For home, product, and cart together with findings and recommendations, use the store scanner in your workspace.",
    },
    {
      question: "Does it judge fonts and brand colors?",
      answer:
        "It scores whether conversion blocks exist and sit where shoppers look — buy bar, proof, trust marks, and cart helpers — not subjective taste or art direction.",
    },
    {
      question: "Which URLs should I paste?",
      answer:
        "A live homepage, a hero product page with variants, or any public URL you want scored. Password shops and empty staging themes are not crawled.",
    },
    {
      question: "When should we rescan?",
      answer:
        "After OS 2.0 section moves, a new cart drawer, seasonal urgency modules, or review widget changes. Compare the new nine-group scores with the run saved in History.",
    },
  ],
  relatedTitle: "Store quality reads",
  relatedSlugs: [
    "accessibility-fixes-that-ship",
    "core-web-vitals-for-product-teams",
    "technical-seo-audit-checklist",
    "lcp-optimization-guide",
  ],
  ctaTitle: "Run the conversion checklist",
  ctaBody:
    "Create a free workspace, scan your storefront, and see all nine groups with missing points ranked — same layout as Dashboard and Audit.",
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