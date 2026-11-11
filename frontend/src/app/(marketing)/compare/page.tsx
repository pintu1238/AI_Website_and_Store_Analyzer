import type { Metadata } from "next";

import { Container } from "@/components/layout/Container";
import { MarketingAuditCta } from "@/components/marketing/MarketingAuditCta";
import { MarketingCompareGrid } from "@/components/marketing/MarketingCompareGrid";
import { APP_NAME } from "@/constants/app";
import { toHeadingCase } from "@/lib/headingCase";

export const metadata: Metadata = {
  title: `Compare audit tools | ${APP_NAME}`,
  description: `${APP_NAME} scores a public Shopify storefront on one conversion checklist. See how that differs from Google Lighthouse, PageSpeed Insights, and WebAIM WAVE.`,
};

const BOUNDARIES = [
  {
    title: "Google Lighthouse",
    body: "A lab pass inside Chrome for performance, accessibility, and best practices on one page. It does not rank trust, urgency, or cart gaps the way a shopper meets them.",
  },
  {
    title: "PageSpeed Insights",
    body: "Core Web Vitals and field speed for a URL. Use it when the question is load time. It will not say whether the product page states shipping, reviews, or a reason to buy now.",
  },
  {
    title: "WebAIM WAVE",
    body: "A visual pass for contrast, labels, and structure. Keep it for accessibility review, then pair it with a checklist when the rest of the storefront still needs a score.",
  },
];

export default function ComparePage() {
  return (
    <>
      <section className="mkt-band--black hero-mesh hero-mesh-animated relative overflow-hidden section-y">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="hero-orb hero-orb-1" />
          <div className="hero-orb hero-orb-2" />
        </div>
        <Container className="relative z-10">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6b7280]">
              {toHeadingCase("Tool comparisons")}
            </p>
            <h1 className="home-title !mt-3 text-4xl sm:text-5xl">
              {toHeadingCase("Compare the checklist")}
            </h1>
            <p className="home-lede">
              {APP_NAME} scores a public Shopify storefront on one conversion checklist. Urgency,
              trust, product page, and cart land in the same report, with the next fix already
              ranked.
            </p>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#6b7280] sm:text-base">
              Google Lighthouse, PageSpeed Insights, and WebAIM WAVE each cover a slice of that
              work. The guides below show the difference in focus, output, and follow-up, so a team
              can keep a specialist tool and still know what {APP_NAME} is for.
            </p>
          </div>

          <MarketingCompareGrid />
        </Container>
      </section>

      <section className="mkt-band--muted section-y border-y border-[#e5e7eb] bg-[#f4f5f3]">
        <Container>
          <div className="mx-auto max-w-3xl">
            <h2 className="text-3xl font-semibold tracking-tight text-[#111111]">
              {toHeadingCase("Why these comparisons exist")}
            </h2>
            <p className="mt-4 text-base leading-7 text-[#6b7280]">
              A speed score, an accessibility overlay, and a storefront checklist answer different
              questions. Treating them as substitutes is how a team misses the gap that actually
              blocks a purchase. Read the boundary first, then open the guide for the tool you
              already run.
            </p>
            <p className="mt-4 text-base leading-7 text-[#6b7280]">
              Each guide uses the same four rows: what the tool is built for, how the workflow
              runs, how deep it goes on a storefront, and what happens after the first result.
              Nothing here is a feature dump. It is the difference you would notice on a real
              Shopify URL.
            </p>
          </div>

          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {BOUNDARIES.map((item) => (
              <article
                key={item.title}
                className="home-surface rounded-[1.25rem] border border-[#e5e7eb] bg-white p-6"
              >
                <h3 className="text-lg font-semibold text-[#111111]">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[#6b7280]">{item.body}</p>
              </article>
            ))}
          </div>

          <div className="home-surface mx-auto mt-8 max-w-3xl rounded-[1.25rem] border border-[#e5e7eb] bg-white p-6 sm:p-8">
            <h2 className="text-xl font-semibold tracking-tight text-[#111111]">
              {toHeadingCase("What stays with the specialist tool")}
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#6b7280] sm:text-base">
              {APP_NAME} does not replace Lighthouse, PageSpeed Insights, or WAVE. Keep them when
              you need their depth: a DevTools lab run, field Core Web Vitals, or a visual
              accessibility pass while you browse. Those jobs stay with the tool that was built
              for them.
            </p>
            <p className="mt-4 text-sm leading-7 text-[#6b7280] sm:text-base">
              Use {APP_NAME} when the question is the storefront itself. One scan reads urgency,
              trust, product page, and cart from the public page. Findings stay attached to the
              gap, the four groups share one score, and the report is something a founder and an
              engineer can open without exporting four tabs.
            </p>
          </div>
        </Container>
      </section>

      <MarketingAuditCta
        title="Score the storefront, then ship the next fix"
        description={`${APP_NAME} reads a public Shopify URL and returns urgency, trust, product page, and cart on one checklist.`}
      />
    </>
  );
}