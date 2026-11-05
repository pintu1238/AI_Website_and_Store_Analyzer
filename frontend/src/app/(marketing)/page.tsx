import { Check, Sparkles } from "lucide-react";
import Link from "next/link";

import { CapabilityPillars } from "@/components/marketing/CapabilityPillars";
import { HomeAuditModulesSection } from "@/components/marketing/HomeAuditModulesSection";
import { HomeCompareTeasers } from "@/components/marketing/HomeCompareTeasers";
import { HomeEnginesSection } from "@/components/marketing/HomeEnginesSection";
import { HomeHowItWorksSection } from "@/components/marketing/HomeHowItWorksSection";
import { HomeProblemSection } from "@/components/marketing/HomeProblemSection";
import { HomeStatsSection } from "@/components/marketing/HomeStatsSection";
import { HeroAuditMock } from "@/components/marketing/HeroAuditMock";
import { HomeAuditBriefing } from "@/components/marketing/HomeAuditBriefing";
import { HeroScanForm } from "@/components/marketing/HeroScanForm";
import { MarketingAuditCta } from "@/components/marketing/MarketingAuditCta";
import { FaqList } from "@/components/marketing/FaqList";
import { Container } from "@/components/layout/Container";
import { Reveal, RevealHero } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";

const HOME_HERO_HEADLINE = toHeadingCase(
  "AI-powered website analysis & search visibility audits",
);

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
            <p className="inline-flex items-center rounded-full border border-[#e5e7eb] bg-white px-3 py-1 text-xs font-semibold text-[#111111]">
              {HOME_HERO_HEADLINE}
            </p>
          </RevealHero>
          <RevealHero delay={90}>
            <h1 className="mx-auto mt-5 max-w-4xl text-4xl font-semibold tracking-tight text-[#111111] sm:text-6xl">
              {HOME_HERO_HEADLINE}
            </h1>
          </RevealHero>
          <RevealHero delay={160}>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#6b7280] sm:text-lg">
              Run an automated website audit and get a breakdown of search visibility, performance, accessibility,
              and UI/UX. Actionable recommendations, ranked by impact.
            </p>
          </RevealHero>
          <RevealHero delay={240}>
            <HeroScanForm />
          </RevealHero>
          <RevealHero delay={300}>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-[#6b7280]">
              {["Search visibility", "Performance", "Accessibility", "UI/UX", "Best practices"].map((item) => (
                <span key={item} className="motion-pill rounded-full bg-[#c4f542] px-3 py-1 text-[#0a0a0a]">
                  {toHeadingCase(item)}
                </span>
              ))}
            </div>
          </RevealHero>
          <HeroAuditMock />
        </Container>
      </section>

      <CapabilityPillars />

      <HomeProblemSection />

      <HomeHowItWorksSection />

      <HomeAuditModulesSection />

      <section className="bg-[#f4f5f3] section-y">
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#111111]">
              {toHeadingCase("Read the audit like a brief")}
            </h2>
            <p className="mt-3 text-[#6b7280]">
              A single health mark, then the four findings ranked for the people who will fix them.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <HomeAuditBriefing />
          </Reveal>
        </Container>
      </section>

      <section id="comparison-heading" className="section-y">
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#111111]">
              {toHeadingCase("Analyzer vs. the alternatives")}
            </h2>
            <p className="mt-3 text-[#6b7280]">
              See how an AI-powered audit stacks up against manual reviews and basic free tools.
            </p>
          </Reveal>
          <Reveal delay={120} variant="scale">
          <div className="mt-10 overflow-x-auto rounded-3xl border border-[#e5e7eb]">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[#f4f5f3] text-[#111111]">
                <tr>
                  <th className="px-5 py-4 font-semibold">Feature</th>
                  <th className="px-5 py-4 font-semibold">Analyzer</th>
                  <th className="px-5 py-4 font-semibold">Manual audit</th>
                  <th className="px-5 py-4 font-semibold">Basic tools</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row) => (
                  <tr key={row[0]} className="border-t border-[#e5e7eb]">
                    {row.map((cell, index) => (
                      <td
                        key={`${row[0]}-${cell}-${index}`}
                        className={`px-5 py-3 ${index === 1 ? "font-medium text-[#111111]" : "text-[#6b7280]"}`}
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
          <Reveal delay={80}>
            <HomeCompareTeasers />
          </Reveal>
        </Container>
      </section>

      <HomeEnginesSection />

      <HomeStatsSection />

      <section id="pricing" className="bg-white pt-10 pb-16 sm:pb-20">
        <Container>
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-[#c4f542] px-3.5 py-1.5 text-xs font-semibold text-[#0a0a0a]">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#0a0a0a]" strokeWidth={2} aria-hidden />
              100% Free During V1 Launch
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
              All Features Included. Zero Cost.
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-[#6b7280] dark:text-[#d4d4d8]">
              Analyzer V1 is built free-first. Enjoy complete access to our audit engine, Core Web
              Vitals analyzer, and AI issue remediation without commercial restrictions.
            </p>
          </Reveal>

          <Reveal delay={120} variant="scale">
          <div className="mx-auto mt-8 max-w-[52rem] rounded-[1.75rem] border border-[#e5e7eb] bg-white px-6 py-7 sm:px-10 sm:py-9 dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-md">
                <h3 className="text-[1.35rem] font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
                  Community & Developer Edition
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]">
                  Full diagnostic capabilities for web developers, designers, and site owners.
                </p>
              </div>
              <p className="flex shrink-0 items-baseline gap-2 text-[#111111] dark:text-[#fafafa]">
                <span className="text-5xl font-semibold tracking-tight">$0</span>
                <span className="text-sm font-medium text-[#6b7280] dark:text-[#d4d4d8]">forever free</span>
              </p>
            </div>

            <div className="mt-7 border-t border-[#e5e7eb] pt-7 dark:border-[#3f3f46]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6b7280] dark:text-[#e4e4e7]">
                What is included in V1
              </p>
              <div className="mt-5 grid gap-x-12 gap-y-3 sm:grid-cols-2">
                {[includeLeft, includeRight].map((column) => (
                  <ul key={column[0]} className="space-y-3.5">
                    {column.map((item) => (
                      <li key={item} className="flex gap-2.5 text-[14px] leading-6 text-[#111111] dark:text-[#f4f4f5]">
                        <span className="mt-[3px] inline-flex text-[#111111] dark:text-[#c4f542]" aria-hidden>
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

      <section id="faq-heading" className="pt-10 pb-16 sm:pb-20">
        <Container>
          <Reveal className="mx-auto mb-8 max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
              {toHeadingCase("Frequently asked questions")}
            </h2>
            <p className="mt-3 text-[#6b7280] dark:text-[#d4d4d8]">
              Everything you need to know about the website audit tool.
            </p>
          </Reveal>
          <Reveal delay={100}>
            <FaqList />
          </Reveal>
        </Container>
      </section>

      <MarketingAuditCta />
    </>
  </div>
  );
}
