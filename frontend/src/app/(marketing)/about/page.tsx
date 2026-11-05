import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { APP_NAME } from "@/constants/app";
import { ROUTES } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";

export const metadata: Metadata = {
  title: "About Us | SignalCart",
  description:
    "SignalCart scores public Shopify storefronts on a conversion checklist so teams know which trust, urgency, and product-page fixes to ship first.",
};

const pillars = [
  {
    title: "Search visibility",
    body: "Metadata, headings, canonicals, and crawl issues ranked in one pass.",
  },
  {
    title: "Performance",
    body: "Core Web Vitals and blocking resources that slow the first view.",
  },
  {
    title: "Accessibility",
    body: "Contrast, alt text, landmarks, and ARIA a screen reader will fail.",
  },
  {
    title: "UI and UX",
    body: "Viewport, type, and hierarchy problems a shopper hits on mobile.",
  },
  {
    title: "Trust and security",
    body: "HTTPS, mixed content, and headers that decide if a browser trusts the page.",
  },
  {
    title: "What to ship",
    body: "A short list of the highest-impact fixes, with a next step you can copy.",
  },
];

const beliefs = [
  {
    title: "Public pages only",
    body: "A scan reads the same HTML, headers, and assets any shopper can already open. Logins and private admin screens stay out of scope.",
  },
  {
    title: "One score, then the work",
    body: "Teams do not need another raw dump. SignalCart leads with a health mark, then the findings worth a sprint.",
  },
  {
    title: "Free to start",
    body: "Create an account and run audits without a paid plan. The report is yours to share with the people who will fix it.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="hero-mesh hero-mesh-animated relative overflow-hidden pb-16 pt-16 sm:pb-20 sm:pt-20">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <p className="inline-flex items-center rounded-full bg-[#c4f542] px-3.5 py-1.5 text-xs font-semibold text-[#111111]">
              Company
            </p>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight text-[#111111] sm:text-5xl">
              {toHeadingCase("About us")}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#6b7280]">
              {APP_NAME} helps storefront teams scan once and ship the highest-impact fixes first.
              We score public Shopify pages for urgency, trust, product detail, and cart — then
              rank what is actually worth changing.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button href={ROUTES.home + "#analyze"}>Analyze a storefront</Button>
              <Button href={ROUTES.contact} variant="secondary">
                Contact us
              </Button>
            </div>
          </div>
        </Container>
      </section>

      <section className="section-y bg-white">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#6b7280]">Why we built it</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#111111]">
              {toHeadingCase("A checklist, not a pile of charts")}
            </h2>
            <p className="mt-4 text-base leading-7 text-[#6b7280]">
              Most audits stop at a score. Store teams still have to guess which missing trust
              signal, slow image, or thin product page is costing the next order. {APP_NAME} is
              the short version: what is broken, how serious it is, and what to ship next.
            </p>
          </div>

          <div className="mx-auto mt-12 grid max-w-5xl gap-4 md:grid-cols-3">
            {beliefs.map((item) => (
              <article
                key={item.title}
                className="rounded-[1.5rem] border border-[#e5e7eb] bg-[#f4f5f3] p-6"
              >
                <h3 className="text-lg font-semibold tracking-tight text-[#111111]">
                  {toHeadingCase(item.title)}
                </h3>
                <p className="mt-3 text-sm leading-6 text-[#6b7280]">{item.body}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="section-y bg-[#f4f5f3]">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-xl">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#6b7280]">
                What a scan covers
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#111111]">
                {toHeadingCase("Six checks, one report")}
              </h2>
            </div>
            <Link
              href={ROUTES.tools}
              className="text-sm font-semibold text-[#111111] underline decoration-[#c4f542] decoration-2 underline-offset-4"
            >
              Browse the tools
            </Link>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pillars.map((item, index) => (
              <article
                key={item.title}
                className="rounded-[1.5rem] border border-[#e5e7eb] bg-white p-6"
              >
                <p className="text-xs font-bold tracking-[0.14em] text-[#6b7280]">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-3 text-lg font-semibold tracking-tight text-[#111111]">
                  {toHeadingCase(item.title)}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#6b7280]">{item.body}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="section-y bg-white">
        <Container>
          <div className="overflow-hidden rounded-[2rem] bg-[#111111] px-8 py-12 text-white sm:px-12">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#c4f542]">Who it is for</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight">
              {toHeadingCase("Teams who ship storefronts fast")}
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">
              Founders, designers, and developers use the same report. One person pastes the URL.
              The rest of the team gets a shareable brief: the health mark, the four findings that
              matter, and a next step that does not require a lab session.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href={ROUTES.signup}>Get started</Button>
              <Button href={ROUTES.sampleReport} variant="secondary">
                View a sample report
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
