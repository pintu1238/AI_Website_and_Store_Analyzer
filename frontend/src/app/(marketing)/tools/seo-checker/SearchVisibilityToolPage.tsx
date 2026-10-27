"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ClipboardList,
  FileSearch,
  Globe,
  Layers,
  Link2,
  RefreshCw,
  ScanSearch,
  Store,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { ToolFactorIcon } from "@/components/icons/ToolFactorIcons";
import { Container } from "@/components/layout/Container";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { HeroScanForm } from "@/components/marketing/HeroScanForm";
import { MarketingAuditCta } from "@/components/marketing/MarketingAuditCta";
import {
  cardAccentLine,
  cardGlowOrb,
  cardHoverArrow,
  interactiveCard,
  interactiveCardLink,
  interactiveCardSlide,
  interactiveCardSoft,
  interactiveCardStat,
} from "@/components/marketing/marketingCardStyles";
import { ToolBreadcrumbs } from "@/components/marketing/ToolBreadcrumbs";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { BLOG_POSTS, blogPostHref } from "@/data/blogPosts";
import { SEO_CHECKER_LANDING } from "@/data/toolLandings";
import { ROUTES } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const STATS = [
  { label: "On-page signals", value: "Metadata & crawl" },
  { label: "Pricing", value: "Free to start" },
  { label: "Storefronts", value: "Shopify + D2C" },
  { label: "Workspace", value: "Saved scans" },
] as const;

const HIGHLIGHTS: Array<{ icon: LucideIcon; text: string }> = [
  { icon: Globe, text: "Titles, descriptions, canonicals, and robots from live HTML" },
  { icon: Store, text: "Pair with the store scanner for Shopify conversion checks" },
  { icon: Layers, text: "Ranked findings — blockers before polish" },
];

const WORKFLOW: Array<{ step: string; title: string; body: string; Icon: LucideIcon }> = [
  {
    step: "01",
    title: "Paste a public URL",
    body: "Homepage, collection, or PDP — anything reachable without a login.",
    Icon: Link2,
  },
  {
    step: "02",
    title: "Fix blockers first",
    body: "Noindex leaks, missing titles, and broken canonicals before polish items.",
    Icon: ClipboardList,
  },
  {
    step: "03",
    title: "Rescan after deploy",
    body: "Compare scores in history after theme or merchandising changes ship.",
    Icon: RefreshCw,
  },
];

function ReportPreviewMock() {
  return (
    <div className={cn(interactiveCard, "p-5 sm:p-6")}>
      <div className={cardGlowOrb} aria-hidden />
      <p className="relative text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b7280]">
        {toHeadingCase("Sample report")}
      </p>
      <div className="relative mt-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#6b7280]">{toHeadingCase("Search visibility")}</p>
          <p className="mt-1 text-4xl font-semibold tabular-nums tracking-tight text-[#111111] transition-transform duration-500 group-hover:scale-[1.02]">
            72
            <span className="text-lg font-medium text-[#6b7280]">/100</span>
          </p>
        </div>
        <span className="rounded-full bg-[#c4f542] px-3 py-1 text-xs font-semibold text-[#111111] transition-transform duration-500 group-hover:scale-105">
          Live HTML
        </span>
      </div>
      <div className="relative mt-5 h-2 overflow-hidden rounded-full bg-[#eef6c4]">
        <div className="h-full w-[72%] rounded-full bg-[#c4f542] transition-[width] duration-700 ease-out group-hover:w-[78%]" />
      </div>
      <ul className="relative mt-5 space-y-2.5 text-sm">
        {[
          { tone: "border-[#fed7aa] bg-[#fff7ed] text-[#9a3412]", text: "Meta description short on PDP" },
          { tone: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]", text: "Duplicate title on /collections" },
          { tone: "border-[#c4f542]/40 bg-[#eef6c4] text-[#111111]", text: "Canonical present on homepage" },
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
      <p className="relative mt-4 text-[11px] text-[#6b7280]">Preview only — your scan uses real findings.</p>
      <div className={cardAccentLine} aria-hidden />
    </div>
  );
}

export function SearchVisibilityToolPage() {
  const content = SEO_CHECKER_LANDING;
  const related = content.relatedSlugs
    .map((slug) => BLOG_POSTS.find((post) => post.slug === slug))
    .filter((post): post is (typeof BLOG_POSTS)[number] => Boolean(post));

  return (
    <>
      <div className="bg-[#f4f5f3]">
        <section className="hero-mesh hero-mesh-animated relative overflow-hidden pb-16 pt-10 sm:pb-20 sm:pt-14">
          <div className="pointer-events-none absolute inset-0" aria-hidden>
            <div className="hero-orb hero-orb-1" />
            <div className="hero-orb hero-orb-2" />
          </div>
          <Container className="relative z-10">
            <ToolBreadcrumbs current={content.breadcrumb} />
            <div className="mt-8 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-12">
              <Reveal>
                <div>
                  <p className="inline-flex items-center gap-2 rounded-full border border-[#e5e7eb] bg-white/95 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#111111]">
                    <FileSearch className="h-3.5 w-3.5 text-[#c4f542]" aria-hidden />
                    {content.badge}
                  </p>
                  <h1 className="mt-5 text-4xl font-semibold tracking-tight text-[#111111] sm:text-[2.75rem] sm:leading-[1.1]">
                    {toHeadingCase(content.title)}
                  </h1>
                  <p className="mt-4 max-w-xl text-base leading-7 text-[#6b7280] sm:text-[17px]">
                    {content.intro}
                  </p>
                  <ul className="mt-6 space-y-2">
                    {HIGHLIGHTS.map(({ icon: Icon, text }) => (
                      <li
                        key={text}
                        className="group/item flex gap-3 rounded-xl border border-transparent p-2 transition-[border-color,background-color,transform] duration-300 hover:-translate-x-0.5 hover:border-[#e5e7eb] hover:bg-white/80"
                      >
                        <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#c4f542] text-[#111111] transition-[transform,background-color] duration-500 group-hover/item:scale-110 group-hover/item:-rotate-3">
                          <Icon className="h-4 w-4" aria-hidden />
                        </span>
                        <span className="leading-6 text-[#6b7280] transition-colors group-hover/item:text-[#111111]">
                          {text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>

              <Reveal delay={120} className="space-y-4">
                <div className={cn(interactiveCard, "p-6 sm:p-8")}>
                  <div className={cardGlowOrb} aria-hidden />
                  <div className="relative flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ScanSearch className="h-5 w-5 text-[#111111]" aria-hidden />
                      <h2 className="text-lg font-semibold text-[#111111]">
                        {toHeadingCase(content.scanTitle)}
                      </h2>
                    </div>
                    <span className={cardHoverArrow} aria-hidden>
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="relative mt-2 text-sm leading-6 text-[#6b7280]">{content.scanSubtitle}</p>
                  <div className="relative mt-5">
                    <HeroScanForm compact />
                  </div>
                  <div className={cardAccentLine} aria-hidden />
                </div>
                <ReportPreviewMock />
              </Reveal>
            </div>

            <dl className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {STATS.map((stat, index) => (
                <Reveal key={stat.label} delay={index * 70} className="h-full">
                  <div className={cn(interactiveCardStat, "px-4 py-4 sm:px-5")}>
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6b7280]">
                      {stat.label}
                    </dt>
                    <dd className="mt-1.5 text-sm font-semibold text-[#111111]">{stat.value}</dd>
                    <div className={cn(cardAccentLine, "mx-auto mt-3")} aria-hidden />
                  </div>
                </Reveal>
              ))}
            </dl>
          </Container>
        </section>

        <section className="border-y border-[#e5e7eb]/60 bg-white py-16 sm:py-20">
          <Container>
            <div className="grid gap-10 lg:grid-cols-[0.35fr_0.65fr] lg:items-start">
              <Reveal>
                <aside
                  className={cn(
                    "group relative overflow-hidden rounded-[1.5rem] bg-[#111111] px-6 py-8 text-[#f4f5f3]",
                    "transition-[transform,box-shadow] duration-500 hover:-translate-y-1",
                    "hover:shadow-[0_28px_56px_rgba(17,17,17,0.22)]",
                  )}
                >
                  <div
                    className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[#c4f542]/0 blur-2xl transition-[background-color,transform] duration-500 group-hover:bg-[#c4f542]/25 group-hover:scale-125"
                    aria-hidden
                  />
                  <p className="relative text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c8d4b8]">
                    Why it matters
                  </p>
                  <p className="relative mt-4 text-lg font-semibold leading-snug">
                    Crawlers read HTML — not your FigJam boards.
                  </p>
                  <div className="relative mt-6 h-0.5 w-12 rounded-full bg-[#c4f542] transition-[width] duration-700 group-hover:w-full" />
                </aside>
              </Reveal>
              <Reveal delay={100}>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280]">
                    Context
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#111111] sm:text-3xl">
                    {toHeadingCase(content.whyTitle)}
                  </h2>
                  <p className="mt-4 text-[15px] leading-7 text-[#6b7280]">{content.whyParagraphs[0]}</p>
                  <p className="mt-4 text-[15px] leading-7 text-[#6b7280]">{content.whyParagraphs[1]}</p>
                </div>
              </Reveal>
            </div>
          </Container>
        </section>

        <section className="py-16 sm:py-20">
          <Container>
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280]">
                Score inputs
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111111]">
                {toHeadingCase(content.factorsTitle)}
              </h2>
              <p className="mt-3 text-sm text-[#6b7280]">
                Four crawl-facing checks on the URL you submit — mapped to your search visibility score.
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
                    <h3 className="relative mt-5 text-lg font-semibold text-[#111111]">
                      {toHeadingCase(factor.title)}
                    </h3>
                    <p className="relative mt-2 text-sm leading-6 text-[#6b7280]">{factor.body}</p>
                    <div className={cardAccentLine} aria-hidden />
                  </article>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>

        <section className="border-t border-[#e5e7eb]/60 bg-[#f4f5f3] py-16 sm:py-20">
          <Container className="max-w-5xl">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280]">
                Playbook
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#111111] sm:text-3xl">
                {toHeadingCase(content.interpretTitle)}
              </h2>
              <p className="mt-3 max-w-2xl text-sm text-[#6b7280]">{content.interpretParagraphs[0]}</p>
            </Reveal>
            <ol className="mt-10 grid list-none gap-4 p-0 md:grid-cols-3">
              {WORKFLOW.map((item, index) => (
                <Reveal key={item.step} delay={index * 90} className="h-full">
                  <li className={interactiveCardSoft}>
                    <div className={cardGlowOrb} aria-hidden />
                    <div className="relative flex items-center justify-between gap-2">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#c4f542] text-[#111111] transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3">
                        <item.Icon className="h-5 w-5" strokeWidth={2} aria-hidden />
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6b7280]">
                        Step {item.step}
                      </span>
                    </div>
                    <h3 className="relative mt-4 font-semibold text-[#111111]">
                      {toHeadingCase(item.title)}
                    </h3>
                    <p className="relative mt-2 text-sm leading-6 text-[#6b7280]">{item.body}</p>
                    <div className={cardAccentLine} aria-hidden />
                  </li>
                </Reveal>
              ))}
            </ol>
            <Reveal delay={120}>
              <p className="mt-8 max-w-2xl text-sm leading-7 text-[#6b7280]">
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

        <section className="py-16 sm:py-20" aria-labelledby="search-tool-faq">
          <Container className="max-w-3xl">
            <Reveal className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280]">Support</p>
              <h2 id="search-tool-faq" className="mt-2 text-2xl font-semibold text-[#111111]">
                {toHeadingCase(content.faqTitle)}
              </h2>
              <p className="mt-2 text-sm text-[#6b7280]">
                {toHeadingCase("Search visibility")}, staging URLs, and rescans.
              </p>
            </Reveal>
            <Reveal delay={80}>
              <div className="group mt-8 rounded-3xl border border-[#e5e7eb] bg-white p-1 transition-[border-color,box-shadow] duration-500 hover:border-[#c4f542]/45 hover:shadow-[0_20px_44px_rgba(17,17,17,0.07)]">
                <FaqAccordion items={content.faqs} />
              </div>
            </Reveal>
          </Container>
        </section>

        <section className="border-t border-[#e5e7eb]/60 bg-white py-16 sm:py-20">
          <Container>
            <Reveal className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280]">Read next</p>
              <h2 className="mt-2 text-2xl font-semibold text-[#111111]">
                {toHeadingCase(content.relatedTitle)}
              </h2>
            </Reveal>
            <ul className="mx-auto mt-10 grid max-w-5xl gap-4 md:grid-cols-2">
              {related.map((post, index) => (
                <Reveal key={post.slug} delay={index * 80} className="h-full">
                  <li className="h-full">
                    <Link href={blogPostHref(post.slug)} className={interactiveCardLink}>
                      <div className={cardGlowOrb} aria-hidden />
                      <p className="relative text-xs font-medium uppercase tracking-wide text-[#6b7280]">
                        {post.category}
                      </p>
                      <h3 className="relative mt-2 text-lg font-semibold text-[#111111]">
                        {toHeadingCase(post.title)}
                      </h3>
                      <p className="relative mt-2 flex-1 text-sm leading-6 text-[#6b7280]">{post.excerpt}</p>
                      <span className="relative mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#111111]">
                        Read guide
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                      </span>
                      <div className={cardAccentLine} aria-hidden />
                    </Link>
                  </li>
                </Reveal>
              ))}
            </ul>
            <div className="mt-10 text-center">
              <Button href={ROUTES.tools} variant="secondary" size="md">
                All audit tools
              </Button>
            </div>
          </Container>
        </section>
      </div>

      <MarketingAuditCta title={content.ctaTitle} description={content.ctaBody} />
    </>
  );
}