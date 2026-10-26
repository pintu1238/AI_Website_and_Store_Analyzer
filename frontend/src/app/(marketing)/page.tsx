import { Check, Sparkles } from "lucide-react";
import Link from "next/link";

import {
  AuditModuleIcon,
  type AuditModuleIconKey,
} from "@/components/icons/AuditModuleIcons";
import { HeroAuditMock } from "@/components/marketing/HeroAuditMock";
import { HeroScanForm } from "@/components/marketing/HeroScanForm";
import { MarketingAuditCta } from "@/components/marketing/MarketingAuditCta";
import { FaqList } from "@/components/marketing/FaqList";
import { Container } from "@/components/layout/Container";
import { Reveal, RevealHero } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";

const pillars = [
  { kicker: "5 pillars", title: "Full-stack analysis", body: "Search visibility, performance, accessibility, UI/UX, and security in one pass." },
  { kicker: "Standards-based", title: "OWASP & WCAG 2.1", body: "Checks mapped to the same quality bars teams already use." },
  { kicker: "Automated", title: "Fast analysis pipeline", body: "Paste a URL and get scores, issues, and next steps." },
  { kicker: "Free to start", title: "No credit card", body: "Create an account and run audits without a paid plan." },
];

const problems = [
  {
    title: "Invisible to search engines",
    body: "Missing meta tags, weak headings, and crawl issues keep pages out of search results.",
  },
  {
    title: "Slow load times drive users away",
    body: "Heavy assets and poor Core Web Vitals raise bounce rates and hurt visibility.",
  },
  {
    title: "Accessibility issues exclude users",
    body: "Low contrast, missing alt text, and keyboard traps lock people out of your product.",
  },
  {
    title: "No clear path to improvement",
    body: "Raw data dumps do not tell you what to fix first. Analyzer ranks issues by impact.",
  },
];

const steps = [
  {
    title: "Enter your website URL",
    body: "Paste any public URL into the analyzer. Guests can start from the homepage and continue after signup.",
  },
  {
    title: "AI scans your page",
    body: "The engine inspects search visibility, performance, accessibility, UI/UX, and security signals on the public homepage.",
  },
  {
    title: "Get a prioritized action plan",
    body: "Review scored categories, issues, and recommendations ranked so the highest-impact work comes first.",
  },
  {
    title: "Fix, rescan, improve",
    body: "Ship the changes, run another audit, and watch scores move in your dashboard history.",
  },
];

const modules: Array<{ title: string; body: string; icon: AuditModuleIconKey }> = [
  {
    icon: "seo",
    title: "Search visibility",
    body: "On-page metadata, headings, canonicals, schema, and crawlability checks.",
  },
  {
    icon: "performance",
    title: "Performance & Core Web Vitals",
    body: "Speed signals, blocking resources, and the metrics that shape user experience.",
  },
  {
    icon: "accessibility",
    title: "Accessibility compliance",
    body: "Automated WCAG-oriented checks for contrast, alt text, landmarks, and ARIA.",
  },
  {
    icon: "ui-ux",
    title: "UI/UX review",
    body: "Layout, typography, mobile viewport, and visual hierarchy feedback.",
  },
  {
    icon: "code",
    title: "Code quality checks",
    body: "Broken markup, missing doctype, and technical issues that quietly hurt performance.",
  },
  {
    icon: "security",
    title: "Security scan",
    body: "HTTPS, mixed content, and common header signals that affect trust.",
  },
];

const comparison = [
  ["Search, performance, accessibility & UI/UX in one scan", "Yes", "No", "Partial"],
  ["AI-powered prioritized recommendations", "Yes", "No", "No"],
  ["Automated multi-pillar analysis", "Yes", "No", "Partial"],
  ["Core Web Vitals analysis", "Yes", "Partial", "Partial"],
  ["WCAG accessibility checks", "Yes", "Partial", "No"],
  ["No technical expertise required", "Yes", "No", "Yes"],
  ["Actionable fix instructions", "Yes", "No", "Partial"],
  ["Free to start", "Yes", "Yes", "Partial"],
];

const engines = [
  {
    title: "Page speed diagnostics",
    body: "Measures loading, interactivity, and layout stability signals that affect ranking and bounce rate.",
  },
  {
    title: "Accessibility engine",
    body: "Looks for contrast failures, missing labels, and screen-reader issues on public pages.",
  },
  {
    title: "Rendered page inspection",
    body: "Reads the live document so metadata, landmarks, and content structure are scored from what users see.",
  },
  {
    title: "AI remediation layer",
    body: "Turns raw findings into ranked recommendations your team can actually ship.",
  },
];

const includeLeft = [
  "Comprehensive audits across all 6 diagnostic categories",
  "Full WCAG 2.1 accessibility and contrast compliance scans",
  "Direct shareable audit report links",
];

const includeRight = [
  "Core Web Vitals (LCP, CLS, INP) and speed diagnostics",
  "AI-prioritized remediation plans with copyable next steps",
  "No credit card required, no artificial monthly quotas",
];

export default function HomePage() {
  return (
  <div data-motion-manual>
    <>
      <section id="analyze" className="hero-mesh hero-mesh-animated relative overflow-hidden pb-20 pt-16 sm:pt-24">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[min(520px,70vh)] overflow-hidden" aria-hidden>
          <div className="hero-orb hero-orb-1" />
          <div className="hero-orb hero-orb-2" />
        </div>
        <Container className="relative z-10 text-center">
          <RevealHero delay={0}>
            <p className="inline-flex items-center rounded-full border border-[#1b211814] bg-white px-3 py-1 text-xs font-medium text-[#687064]">
              AI-powered website analysis & search visibility audits
            </p>
          </RevealHero>
          <RevealHero delay={90}>
            <h1 className="mx-auto mt-5 max-w-4xl text-4xl font-semibold tracking-tight text-[#1b2118] sm:text-6xl">
              AI-powered website analysis & search visibility audits
            </h1>
          </RevealHero>
          <RevealHero delay={160}>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#687064] sm:text-lg">
              Run an automated website audit and get a breakdown of search visibility, performance, accessibility,
              and UI/UX. Actionable recommendations, ranked by impact.
            </p>
          </RevealHero>
          <RevealHero delay={240}>
            <HeroScanForm />
          </RevealHero>
          <RevealHero delay={300}>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-[#687064]">
              {["Search visibility", "Performance", "Accessibility", "UI/UX", "Best practices"].map((item) => (
                <span key={item} className="motion-pill rounded-full bg-[#505b3b] px-3 py-1 text-[#f7f9f4]">
                  {item}
                </span>
              ))}
            </div>
          </RevealHero>
          <HeroAuditMock />
        </Container>
      </section>

      <section className="border-y border-[#1b211814] bg-[#f7f9f4] py-14">
        <Container>
          <Reveal>
            <p className="text-center text-sm font-medium uppercase tracking-[0.18em] text-[#1b2118]">
              Analyzer capabilities and standards
            </p>
          </Reveal>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((item, index) => (
              <Reveal key={item.title} delay={index * 80} className="h-full">
                <article className="marketing-card h-full rounded-2xl bg-white p-5 shadow-sm shadow-[#1b2118]/5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#687064]">{item.kicker}</p>
                  <h2 className="mt-2 text-lg font-semibold text-[#1b2118]">{item.title}</h2>
                  <p className="mt-2 text-sm text-[#687064]">{item.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#1b2118]">
              Why is your website not performing?
            </h2>
            <p className="mt-3 text-[#687064]">
              Hidden issues silently hurt traffic, conversions, and rankings. These are the problems
              holding most sites back.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {problems.map((item, index) => (
              <Reveal key={item.title} delay={index * 90} className="h-full">
                <article className="marketing-card h-full rounded-3xl border border-[#1b211814] bg-white p-6">
                  <h3 className="text-lg font-semibold text-[#1b2118]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#687064]">{item.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section id="how-it-works-heading" className="bg-[#f7f9f4] py-16 sm:py-20">
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#1b2118]">How Analyzer works</h2>
            <p className="mt-3 text-[#687064]">
              From URL to actionable insights in four steps. No extra setup required.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-4 lg:grid-cols-4">
            {steps.map((step, index) => (
              <Reveal key={step.title} delay={index * 100} className="h-full">
                <article className="marketing-card h-full rounded-3xl bg-white p-6">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#505b3b] text-sm font-semibold text-[#f7f9f4]">
                    {index + 1}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-[#1b2118]">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#687064]">{step.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section id="features" className="py-16 sm:py-20">
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#1b2118]">
              Everything you need for a complete website audit
            </h2>
            <p className="mt-3 text-[#687064]">
              Six analysis modules work together for a 360° view of site health, performance, and
              search readiness.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {modules.map((item, index) => (
              <Reveal key={item.title} delay={index * 70} className="h-full">
                <article className="marketing-card h-full rounded-3xl border border-[#1b211814] bg-white p-6">
                  <div
                    className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#505b3b] text-[#f7f9f4] shadow-sm shadow-[#1b2118]/5"
                    aria-hidden
                  >
                    <AuditModuleIcon name={item.icon} className="h-7 w-7" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#1b2118]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#687064]">{item.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-[#f7f9f4] py-16 sm:py-20">
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#1b2118]">See your audit in action</h2>
            <p className="mt-3 text-[#687064]">
              Clear scores, prioritized issues, and a report layout your team can scan in seconds.
            </p>
          </Reveal>
          <HeroAuditMock />
        </Container>
      </section>

      <section id="comparison-heading" className="py-16 sm:py-20">
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#1b2118]">
              Analyzer vs. the alternatives
            </h2>
            <p className="mt-3 text-[#687064]">
              See how an AI-powered audit stacks up against manual reviews and basic free tools.
            </p>
          </Reveal>
          <Reveal delay={120} variant="scale">
          <div className="mt-10 overflow-x-auto rounded-3xl border border-[#1b211814]">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[#f7f9f4] text-[#1b2118]">
                <tr>
                  <th className="px-5 py-4 font-semibold">Feature</th>
                  <th className="px-5 py-4 font-semibold">Analyzer</th>
                  <th className="px-5 py-4 font-semibold">Manual audit</th>
                  <th className="px-5 py-4 font-semibold">Basic tools</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row) => (
                  <tr key={row[0]} className="border-t border-[#1b211814]">
                    {row.map((cell, index) => (
                      <td
                        key={`${row[0]}-${cell}-${index}`}
                        className={`px-5 py-3 ${index === 1 ? "font-medium text-[#1b2118]" : "text-[#687064]"}`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </Reveal>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <Reveal delay={80}>
              <Link href={ROUTES.compare} className="marketing-card block rounded-3xl border border-[#1b211814] p-6 hover:bg-[#f7f9f4]">
                <h3 className="font-semibold text-[#1b2118]">Analyzer vs Google Lighthouse</h3>
                <p className="mt-2 text-sm text-[#687064]">
                  Compare DevTools lab audits with a unified 5-pillar analysis and ranked fixes.
                </p>
              </Link>
            </Reveal>
            <Reveal delay={160}>
              <Link href={ROUTES.compare} className="marketing-card block rounded-3xl border border-[#1b211814] p-6 hover:bg-[#f7f9f4]">
                <h3 className="font-semibold text-[#1b2118]">Analyzer vs WebAIM WAVE</h3>
                <p className="mt-2 text-sm text-[#687064]">
                  Compare visual overlays with automated accessibility checks plus search visibility and speed.
                </p>
              </Link>
            </Reveal>
          </div>
        </Container>
      </section>

      <section id="workflows-heading" className="bg-[#f7f9f4] py-16 sm:py-20">
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#1b2118]">What powers every audit</h2>
            <p className="mt-3 text-[#687064]">
              Industry-standard diagnostics plus an AI layer that turns findings into a plan.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {engines.map((item, index) => (
              <Reveal key={item.title} delay={index * 90} className="h-full">
                <article className="marketing-card h-full rounded-3xl bg-white p-6">
                  <h3 className="text-lg font-semibold text-[#1b2118]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#687064]">{item.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { value: "5", label: "Scored categories", hint: "Search, performance, accessibility, UI/UX, security" },
              { value: "6", label: "Diagnostic modules", hint: "Includes code quality and technical checks" },
              { value: "100%", label: "Free to start", hint: "Complete reports without a credit card" },
              { value: "Auto", label: "Audit pipeline", hint: "From URL to saved report in your account" },
            ].map((item, index) => (
              <Reveal key={item.label} delay={index * 80} variant="scale" className="h-full">
                <article className="marketing-card h-full rounded-3xl border border-[#1b211814] p-6 text-center">
                  <p className="text-3xl font-semibold text-[#1b2118]">{item.value}</p>
                  <p className="mt-2 font-medium text-[#1b2118]">{item.label}</p>
                  <p className="mt-1 text-sm text-[#687064]">{item.hint}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section id="pricing" className="bg-white py-20 sm:py-28">
        <Container>
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-[#e6e9e0] px-3.5 py-1.5 text-xs font-semibold text-[#505b3b]">
              <Sparkles className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden />
              100% Free During V1 Launch
            </p>
            <h2 className="mt-6 text-[2.35rem] font-semibold leading-[1.12] tracking-tight text-[#1b2118] sm:text-5xl">
              All Features Included. Zero Cost.
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-7 text-[#687064] sm:text-base">
              Analyzer V1 is built free-first. Enjoy complete access to our audit engine, Core Web
              Vitals analyzer, and AI issue remediation without commercial restrictions.
            </p>
          </Reveal>

          <Reveal delay={120} variant="scale">
          <div className="mx-auto mt-12 max-w-[52rem] rounded-[1.75rem] border border-[#1b21180d] bg-[#f3f6ea] px-6 py-8 shadow-[0_1px_0_rgba(27,33,24,0.03)] sm:px-10 sm:py-11">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-md">
                <h3 className="text-[1.35rem] font-semibold tracking-tight text-[#1b2118]">
                  Community & Developer Edition
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#687064]">
                  Full diagnostic capabilities for web developers, designers, and site owners.
                </p>
              </div>
              <p className="flex shrink-0 items-baseline gap-2 text-[#1b2118]">
                <span className="text-5xl font-semibold tracking-tight">$0</span>
                <span className="text-sm font-medium text-[#687064]">forever free</span>
              </p>
            </div>

            <div className="mt-7 border-t border-[#1b211814] pt-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7a8476]">
                What is included in V1
              </p>
              <div className="mt-5 grid gap-x-12 gap-y-3 sm:grid-cols-2">
                {[includeLeft, includeRight].map((column) => (
                  <ul key={column[0]} className="space-y-3.5">
                    {column.map((item) => (
                      <li key={item} className="flex gap-2.5 text-[14px] leading-6 text-[#1b2118]">
                        <span className="mt-[3px] inline-flex text-[#6b8f12]" aria-hidden>
                          <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button href="#analyze" size="lg" className="gap-2 px-6 sm:min-w-[16rem]">
                <Sparkles className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden />
                Analyze Website Free →
              </Button>
              <Button href={ROUTES.signup} variant="secondary" size="lg" className="bg-white px-6 sm:min-w-[12rem]">
                Create Free Account
              </Button>
            </div>
          </div>
          </Reveal>
        </Container>
      </section>

      <section id="faq-heading" className="py-16 sm:py-20">
        <Container>
          <Reveal className="mx-auto mb-10 max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#1b2118]">
              Frequently asked questions
            </h2>
            <p className="mt-3 text-[#687064]">Everything you need to know about the website audit tool.</p>
          </Reveal>
          <Reveal delay={100}>
            <FaqList />
          </Reveal>
        </Container>
      </section>

      <Reveal variant="scale">
        <MarketingAuditCta />
      </Reveal>
    </>
  </div>
  );
}
