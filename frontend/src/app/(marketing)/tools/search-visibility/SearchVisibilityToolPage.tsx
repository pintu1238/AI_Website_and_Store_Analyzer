"use client";

import { ClipboardList, Copy, FileSearch, Globe, Layers, Link2, ListTree, RefreshCw, Store, TrendingUp } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { ToolFactorIcon } from "@/components/icons/ToolFactorIcons";
import { Container } from "@/components/layout/Container";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { MarketingAuditCta } from "@/components/marketing/MarketingAuditCta";
import {
  cardAccentLine,
  cardGlowOrb,
  interactiveCardSlide,
  interactiveCardSoft,
} from "@/components/marketing/marketingCardStyles";
import { ToolLandingHero } from "@/components/marketing/ToolLandingHero";
import {
  toolReportPreviewBadgeChip,
  toolReportPreviewCard,
  toolReportPreviewScoreRow,
} from "@/components/marketing/toolReportPreviewStyles";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { SEO_CHECKER_LANDING } from "@/data/toolLandings";
import { ROUTES } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const STATS = [
  { label: "Templates", value: "Home, collection, PDP" },
  { label: "Signals", value: "Title, canonical, headings" },
  { label: "Pricing", value: "Free to start" },
  { label: "Next step", value: "Full checklist scan" },
] as const;

const HIGHLIGHTS: Array<{ icon: LucideIcon; text: string }> = [
  { icon: Globe, text: "Titles and descriptions taken from the live storefront HTML" },
  { icon: ListTree, text: "Headings in the order a shopper scans the product or collection" },
  { icon: Copy, text: "Duplicate collection titles and thin product descriptions, ranked" },
  { icon: Store, text: "Built for Shopify and D2C — same workspace as the checklist scan" },
  { icon: Layers, text: "Blockers first: noindex and missing titles before copy polish" },
  { icon: TrendingUp, text: "Rescan after a theme publish and keep the earlier score" },
];

const COVERS: Array<{ title: string; points: string[] }> = [
  {
    title: "Homepage",
    points: [
      "Store name in the title, not a leftover theme default",
      "One H1 that says what you sell",
      "A description a shopper can read without opening the site",
    ],
  },
  {
    title: "Collection",
    points: [
      "A unique title per collection, not the same line copied down the nav",
      "Canonical that stays on the collection, not a filtered variant",
      "Headings that name the edit before the product grid",
    ],
  },
  {
    title: "Product page",
    points: [
      "Product name in the title and the H1",
      "A description that states the offer, not a blank snippet",
      "One canonical when color and size URLs point at the same product",
    ],
  },
];

const WORKFLOW: Array<{ step: string; title: string; body: string; Icon: LucideIcon }> = [
  {
    step: "01",
    title: "Paste a public store URL",
    body: "Homepage, collection, or product page — any URL that opens without a password.",
    Icon: Link2,
  },
  {
    step: "02",
    title: "Ship the blockers",
    body: "Missing titles, noindex on a live template, and canonicals that split the product.",
    Icon: ClipboardList,
  },
  {
    step: "03",
    title: "Rescan, then run the checklist",
    body: "Confirm the score moved, then open the store scanner for urgency, trust, PDP, and cart.",
    Icon: RefreshCw,
  },
];

function ReportPreviewMock() {
  return (
    <div className={toolReportPreviewCard}>
      <div className={cardGlowOrb} aria-hidden />
      <p className="relative text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b7280] dark:text-[#a1a1aa]">
        {toHeadingCase("Sample report")}
      </p>
      <div className={toolReportPreviewScoreRow}>
        <div>
          <p className="text-sm font-medium text-[#6b7280] dark:text-[#d4d4d8]">
            {toHeadingCase("Search visibility")}
          </p>
          <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-[#111111] transition-transform duration-500 group-hover:scale-[1.02] dark:text-[#fafafa] sm:text-4xl">
            72
            <span className="text-base font-medium text-[#6b7280] dark:text-[#a1a1aa] sm:text-lg">
              /100
            </span>
          </p>
        </div>
        <span className={toolReportPreviewBadgeChip}>Live HTML</span>
      </div>
      <div className="relative mt-5 h-2 overflow-hidden rounded-full bg-[#e5e7eb] dark:bg-[#27272a]">
        <div className="h-full w-[72%] rounded-full bg-[#c4f542] transition-[width] duration-700 ease-out group-hover:w-[78%]" />
      </div>
      <ul className="relative mt-5 space-y-2.5 text-sm">
        {[
          {
            tone: "border-[#fed7aa] bg-[#fff7ed] text-[#9a3412] dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-200",
            text: "Product description too short to stand alone",
          },
          {
            tone: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c] dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200",
            text: "Same title on three collection URLs",
          },
          {
            tone: "border-[#c4f542]/40 bg-[#eef6c4] text-[#111111] dark:border-[rgba(196,245,66,0.35)] dark:bg-[rgba(196,245,66,0.12)] dark:text-[#d9f99d]",
            text: "Homepage canonical points at itself",
          },
        ].map((item) => (
          <li
            key={item.text}
            className={cn(
              "rounded-xl border px-3 py-2 text-[13px] leading-snug transition-transform duration-300",
              "hover:translate-x-1",
              item.tone,
            )}
          >
            {item.text}
          </li>
        ))}
      </ul>
      <p className="relative mt-4 text-[11px] text-[#6b7280] dark:text-[#a1a1aa]">
        Sample storefront — your scan uses the live URL.
      </p>
      <div className={cardAccentLine} aria-hidden />
    </div>
  );
}

export function SearchVisibilityToolPage() {
  const content = SEO_CHECKER_LANDING;
  return (
    <>
      <div className="mkt-band--black bg-[#f4f5f3] dark:bg-[#0a0a0a]">
        <ToolLandingHero
          breadcrumb={content.breadcrumb}
          badge={content.badge}
          badgeIcon={FileSearch}
          title={content.title}
          intro={content.intro}
          highlights={HIGHLIGHTS}
          staggerHighlights
          scanTitle={content.scanTitle}
          scanSubtitle={content.scanSubtitle}
          reportPreview={<ReportPreviewMock />}
          stats={STATS}
        />

        <section className="mkt-band--muted border-y border-[#e5e7eb]/60 bg-white section-y dark:border-[#333338]/60 dark:bg-[#171717]">
          <Container>
            <div className="grid gap-10 lg:grid-cols-[0.35fr_0.65fr] lg:items-start">
              <Reveal>
                <aside
                  className={cn(
                    "group relative overflow-hidden rounded-[1.5rem] bg-[#111111] px-6 py-8 text-[#f4f5f3]",
                    "dark:border dark:border-[#333338] dark:bg-[#0a0a0a]",
                    "transition-[transform,box-shadow] duration-500 hover:-translate-y-1",
                    "hover:shadow-[0_28px_56px_rgba(17,17,17,0.22)] dark:hover:shadow-[0_28px_56px_rgba(0,0,0,0.5)]",
                  )}
                >
                  <div
                    className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-transparent"
                    aria-hidden
                  />
                  <p className="relative text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c4f542]">
                    Why it matters
                  </p>
                  <p className="relative mt-4 text-lg font-semibold leading-snug">
                    A product page can convert and still be invisible.
                  </p>
                  <div className="relative mt-6 h-0.5 w-12 rounded-full bg-[#c4f542] transition-[width] duration-700 group-hover:w-full" />
                </aside>
              </Reveal>
              <Reveal delay={100}>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280] dark:text-[#a1a1aa]">
                    Context
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa] sm:text-3xl">
                    {toHeadingCase(content.whyTitle)}
                  </h2>
                  <p className="mt-4 text-[15px] leading-7 text-[#6b7280] dark:text-[#d4d4d8]">
                    {content.whyParagraphs[0]}
                  </p>
                  <p className="mt-4 text-[15px] leading-7 text-[#6b7280] dark:text-[#d4d4d8]">
                    {content.whyParagraphs[1]}
                  </p>
                </div>
              </Reveal>
            </div>
          </Container>
        </section>

        <section className="mkt-band--black section-y">
          <Container>
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280] dark:text-[#a1a1aa]">
                Templates
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
                {toHeadingCase("Three pages worth scanning first")}
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]">
                Most Shopify themes repeat the same title, canonical, and heading mistakes on these templates. Scan one of each.
              </p>
            </Reveal>
            <div className="mx-auto mt-10 grid max-w-5xl gap-4 md:grid-cols-3">
              {COVERS.map((item, index) => (
                <Reveal key={item.title} delay={index * 80} className="h-full">
                  <article className={cn(interactiveCardSoft, "h-full")}>
                    <div className={cardGlowOrb} aria-hidden />
                    <p className="relative text-[11px] font-bold uppercase tracking-[0.16em] text-[#3f6212] dark:text-[#c4f542]">
                      0{index + 1}
                    </p>
                    <h3 className="relative mt-3 text-lg font-semibold text-[#111111] dark:text-[#fafafa]">
                      {toHeadingCase(item.title)}
                    </h3>
                    <ul className="relative mt-4 space-y-3">
                      {item.points.map((point) => (
                        <li
                          key={point}
                          className="flex gap-2.5 text-sm leading-6 text-[#4b5563] dark:text-[#d4d4d8]"
                        >
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c4f542]" aria-hidden />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                    <div className={cardAccentLine} aria-hidden />
                  </article>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>

        <section className="mkt-band--muted border-y border-[#e5e7eb]/60 bg-white section-y dark:border-[#333338]/60 dark:bg-[#171717]">
          <Container>
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280] dark:text-[#a1a1aa]">
                Score inputs
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
                {toHeadingCase(content.factorsTitle)}
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]">
                Four signals on the URL you paste. They are the same discovery checks SignalCart uses before the conversion checklist.
              </p>
            </Reveal>
            <div className="mx-auto mt-10 grid max-w-5xl gap-4 sm:grid-cols-2">
              {content.factors.map((factor, index) => (
                <Reveal key={factor.key} delay={index * 80} className="h-full">
                  <article
                    className={cn(
                      interactiveCardSlide,
                      index % 2 === 1 && "hover:-rotate-[0.35deg]",
                    )}
                  >
                    <div className={cardGlowOrb} aria-hidden />
                    <ToolFactorIcon set={content.factorSet} factor={factor.key} styleIndex={index} />
                    <h3 className="relative mt-5 text-lg font-semibold text-[#111111] dark:text-[#fafafa]">
                      {toHeadingCase(factor.title)}
                    </h3>
                    <p className="relative mt-2 text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]">
                      {factor.body}
                    </p>
                    <div className={cardAccentLine} aria-hidden />
                  </article>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>

        <section className="mkt-band--black section-y">
          <Container className="max-w-5xl">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280] dark:text-[#a1a1aa]">
                Playbook
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa] sm:text-3xl">
                {toHeadingCase(content.interpretTitle)}
              </h2>
              <p className="mt-3 max-w-2xl text-sm text-[#6b7280] dark:text-[#d4d4d8]">
                {content.interpretParagraphs[0]}
              </p>
            </Reveal>
            <ol className="mt-10 grid list-none gap-4 p-0 md:grid-cols-3">
              {WORKFLOW.map((item, index) => (
                <Reveal key={item.step} delay={index * 90} className="h-full">
                  <li className={interactiveCardSoft}>
                    <div className={cardGlowOrb} aria-hidden />
                    <div className="relative flex items-center justify-between gap-2">
                      <span className="icon-chip inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#c4f542] text-[#0a0a0a] transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3">
                        <item.Icon className="h-5 w-5" strokeWidth={2} aria-hidden />
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6b7280] dark:text-[#a1a1aa]">
                        Step {item.step}
                      </span>
                    </div>
                    <h3 className="relative mt-4 font-semibold text-[#111111] dark:text-[#fafafa]">
                      {toHeadingCase(item.title)}
                    </h3>
                    <p className="relative mt-2 text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]">
                      {item.body}
                    </p>
                    <div className={cardAccentLine} aria-hidden />
                  </li>
                </Reveal>
              ))}
            </ol>
            <Reveal delay={120}>
              <p className="mt-8 max-w-2xl text-sm leading-7 text-[#6b7280] dark:text-[#d4d4d8]">
                {content.interpretParagraphs[1]}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href={ROUTES.signup} size="md">
                  Create free account
                </Button>
                <Button href={ROUTES.scanner} variant="secondary" size="md">
                  Open store scanner
                </Button>
              </div>
            </Reveal>
          </Container>
        </section>

        <section className="mkt-band--black section-y" aria-labelledby="search-tool-faq">
          <Container className="max-w-3xl">
            <Reveal className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280] dark:text-[#a1a1aa]">
                Support
              </p>
              <h2
                id="search-tool-faq"
                className="mt-2 text-2xl font-semibold text-[#111111] dark:text-[#fafafa]"
              >
                {toHeadingCase(content.faqTitle)}
              </h2>
              <p className="mt-2 text-sm text-[#6b7280] dark:text-[#d4d4d8]">
                Theme access, which URLs to paste, and how this sits next to the checklist scan.
              </p>
            </Reveal>
            <Reveal delay={80}>
              <div className="group mt-8 rounded-3xl border border-[#e5e7eb] bg-white p-1 transition-[border-color,box-shadow] duration-500 hover:border-[#d4d4d8] hover:shadow-[0_20px_44px_rgba(17,17,17,0.07)] dark:border-[#333338] dark:bg-[#171717] dark:hover:border-[#3f3f46] dark:hover:shadow-[0_20px_44px_rgba(0,0,0,0.45)]">
                <FaqAccordion items={content.faqs} />
              </div>
            </Reveal>
          </Container>
        </section>
      </div>

      <MarketingAuditCta title={content.ctaTitle} description={content.ctaBody} />
    </>
  );
}