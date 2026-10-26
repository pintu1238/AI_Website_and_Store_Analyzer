import Link from "next/link";
import {
  ArrowRight,
  FileSearch,
  Globe,
  Layers,
  ScanSearch,
  Store,
} from "lucide-react";

import { ToolFactorIcon } from "@/components/icons/ToolFactorIcons";
import { Container } from "@/components/layout/Container";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { HeroScanForm } from "@/components/marketing/HeroScanForm";
import { MarketingAuditCta } from "@/components/marketing/MarketingAuditCta";
import { ToolBreadcrumbs } from "@/components/marketing/ToolBreadcrumbs";
import { Button } from "@/components/ui/Button";
import { BLOG_POSTS, blogPostHref } from "@/data/blogPosts";
import { SEO_CHECKER_LANDING } from "@/data/toolLandings";
import { ROUTES } from "@/constants/routes";

const STATS = [
  { label: "On-page signals", value: "Metadata & crawl" },
  { label: "Pricing", value: "Free to start" },
  { label: "Storefronts", value: "Shopify + D2C" },
  { label: "Workspace", value: "Saved scans" },
] as const;

const WORKFLOW = [
  {
    step: "01",
    title: "Paste a public URL",
    body: "Homepage, collection, or PDP — anything reachable without a login.",
  },
  {
    step: "02",
    title: "Fix blockers first",
    body: "Noindex leaks, missing titles, and broken canonicals before polish items.",
  },
  {
    step: "03",
    title: "Rescan after deploy",
    body: "Compare scores in history after theme or merchandising changes ship.",
  },
] as const;

function ReportPreviewMock() {
  return (
    <div
      aria-hidden
      className="relative overflow-hidden rounded-[1.5rem] border border-[#1b211814] bg-white p-5 sm:p-6"
    >
      <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-[#505b3b]/12 blur-2xl" />
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#687064]">
        Sample report
      </p>
      <div className="mt-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#687064]">Search visibility</p>
          <p className="mt-1 text-4xl font-semibold tabular-nums tracking-tight text-[#1b2118]">
            72
            <span className="text-lg font-medium text-[#687064]">/100</span>
          </p>
        </div>
        <span className="rounded-full bg-[#f3f6ea] px-3 py-1 text-xs font-semibold text-[#505b3b]">
          Live HTML
        </span>
      </div>
      <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#f3f6ea]">
        <div className="h-full w-[72%] rounded-full bg-[#505b3b]" />
      </div>
      <ul className="mt-5 space-y-2.5 text-sm">
        {[
          { tone: "text-amber-800 bg-amber-50 border-amber-200", text: "Meta description short on PDP" },
          { tone: "text-rose-800 bg-rose-50 border-rose-200", text: "Duplicate title on /collections" },
          { tone: "text-emerald-800 bg-emerald-50 border-emerald-200", text: "Canonical present on homepage" },
        ].map((item) => (
          <li
            key={item.text}
            className={`rounded-xl border px-3 py-2 text-[13px] leading-snug ${item.tone}`}
          >
            {item.text}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[11px] text-[#687064]">Preview only — your scan uses real findings.</p>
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
    <div className="bg-[#f7f9f4]">
      <section className="hero-mesh overflow-hidden pb-16 pt-10 sm:pb-20 sm:pt-14">
        <Container>
          <ToolBreadcrumbs current={content.breadcrumb} />
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-12">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-[#1b211814] bg-white/95 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#505b3b]">
                <FileSearch className="h-3.5 w-3.5" aria-hidden />
                {content.badge}
              </p>
              <h1 className="mt-5 text-4xl font-semibold tracking-tight text-[#1b2118] sm:text-[2.75rem] sm:leading-[1.1]">
                {content.title}
              </h1>
              <p className="mt-4 max-w-xl text-base leading-7 text-[#687064] sm:text-[17px]">
                {content.intro}
              </p>
              <ul className="mt-6 space-y-3 text-sm text-[#1b2118]">
                {[
                  { icon: Globe, text: "Titles, descriptions, canonicals, and robots from live HTML" },
                  { icon: Store, text: "Pair with the store scanner for Shopify conversion checks" },
                  { icon: Layers, text: "Ranked findings — blockers before polish" },
                ].map(({ icon: Icon, text }) => (
                  <li key={text} className="flex gap-3">
                    <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#505b3b] text-[#f7f9f4]">
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="leading-6 text-[#687064]">{text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-4">
              <div className="rounded-[1.75rem] border border-[#1b211814] bg-white p-6 sm:p-8">
                <div className="flex items-center gap-2">
                  <ScanSearch className="h-5 w-5 text-[#505b3b]" aria-hidden />
                  <h2 className="text-lg font-semibold text-[#1b2118]">{content.scanTitle}</h2>
                </div>
                <p className="mt-2 text-sm leading-6 text-[#687064]">{content.scanSubtitle}</p>
                <div className="mt-5">
                  <HeroScanForm compact />
                </div>
              </div>
              <ReportPreviewMock />
            </div>
          </div>

          <dl className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#1b211814] bg-white/90 px-4 py-4 text-center sm:px-5"
              >
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#687064]">
                  {stat.label}
                </dt>
                <dd className="mt-1.5 text-sm font-semibold text-[#1b2118]">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="border-y border-[#1b211814]/60 bg-white py-16 sm:py-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.35fr_0.65fr] lg:items-start">
            <aside className="rounded-[1.5rem] bg-[#1b2118] px-6 py-8 text-[#f7f9f4]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c8d4b8]">
                Why it matters
              </p>
              <p className="mt-4 text-lg font-semibold leading-snug">
                Crawlers read HTML — not your FigJam boards.
              </p>
            </aside>
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-[#1b2118] sm:text-3xl">
                {content.whyTitle}
              </h2>
              <p className="mt-4 text-[15px] leading-7 text-[#687064]">{content.whyParagraphs[0]}</p>
              <p className="mt-4 text-[15px] leading-7 text-[#687064]">{content.whyParagraphs[1]}</p>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#1b2118]">{content.factorsTitle}</h2>
            <p className="mt-3 text-sm text-[#687064]">
              Four crawl-facing checks on the URL you submit — mapped to your search visibility score.
            </p>
          </div>
          <div className="mx-auto mt-10 grid max-w-5xl gap-4 sm:grid-cols-2">
            {content.factors.map((factor, index) => (
              <article
                key={factor.key}
                className="group rounded-[1.5rem] border border-[#1b211814] bg-white p-7 transition hover:border-[#505b3b]/45"
              >
                <ToolFactorIcon set={content.factorSet} factor={factor.key} styleIndex={index} />
                <h3 className="mt-5 text-lg font-semibold text-[#1b2118]">{factor.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#687064]">{factor.body}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-t border-[#1b211814]/60 bg-white py-16 sm:py-20">
        <Container className="max-w-5xl">
          <h2 className="text-2xl font-semibold tracking-tight text-[#1b2118] sm:text-3xl">
            {content.interpretTitle}
          </h2>
          <p className="mt-3 max-w-2xl text-sm text-[#687064]">{content.interpretParagraphs[0]}</p>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {WORKFLOW.map((item) => (
              <li
                key={item.step}
                className="rounded-[1.35rem] border border-[#1b211814] bg-[#f7f9f4] p-5"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#505b3b] text-xs font-bold text-[#f7f9f4]">
                  {item.step}
                </span>
                <h3 className="mt-4 font-semibold text-[#1b2118]">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#687064]">{item.body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 max-w-2xl text-sm leading-7 text-[#687064]">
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
        </Container>
      </section>

      <section className="py-16 sm:py-20" aria-labelledby="search-tool-faq">
        <Container className="max-w-3xl">
          <h2 id="search-tool-faq" className="text-center text-2xl font-semibold text-[#1b2118]">
            {content.faqTitle}
          </h2>
          <p className="mt-2 text-center text-sm text-[#687064]">Search visibility, staging URLs, and rescans.</p>
          <div className="mt-8">
            <FaqAccordion items={content.faqs} />
          </div>
        </Container>
      </section>

      <section className="border-t border-[#1b211814]/60 bg-white py-16 sm:py-20">
        <Container>
          <h2 className="text-center text-2xl font-semibold text-[#1b2118]">{content.relatedTitle}</h2>
          <ul className="mx-auto mt-10 grid max-w-5xl gap-4 md:grid-cols-2">
            {related.map((post) => (
              <li key={post.slug}>
                <Link
                  href={blogPostHref(post.slug)}
                  className="group flex h-full flex-col rounded-[1.5rem] border border-[#1b211814] bg-[#f7f9f4] p-6 transition hover:border-[#505b3b]/40 hover:bg-white"
                >
                  <p className="text-xs font-medium uppercase tracking-wide text-[#505b3b]">{post.category}</p>
                  <h3 className="mt-2 text-lg font-semibold text-[#1b2118] group-hover:text-[#505b3b]">
                    {post.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-[#687064]">{post.excerpt}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#1b2118]">
                    Read guide
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </span>
                </Link>
              </li>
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