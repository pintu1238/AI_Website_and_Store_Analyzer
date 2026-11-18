import { Sparkles } from "lucide-react";

import { CapabilityPillars } from "@/components/marketing/CapabilityPillars";
import { HomeAuditModulesSection } from "@/components/marketing/HomeAuditModulesSection";
import { HomeCompareTeasers } from "@/components/marketing/HomeCompareTeasers";
import { HomeComparisonTable } from "@/components/marketing/HomeComparisonTable";
import { HomeEnginesSection } from "@/components/marketing/HomeEnginesSection";
import { HomeHowItWorksSection } from "@/components/marketing/HomeHowItWorksSection";
import { HomeProblemSection } from "@/components/marketing/HomeProblemSection";
import { HomeStatsSection } from "@/components/marketing/HomeStatsSection";
import { HomeAuditBriefing } from "@/components/marketing/HomeAuditBriefing";
import { HomeHeroSplit } from "@/components/marketing/HomeHeroSplit";
import { HomePricingEdition } from "@/components/marketing/HomePricingEdition";
import { HomeOrbit } from "@/components/marketing/HomeOrbit";
import { MarketingAuditCta } from "@/components/marketing/MarketingAuditCta";
import { FaqList } from "@/components/marketing/FaqList";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/motion/Reveal";
import { formatAuditNarrative, toHeadingCase } from "@/lib/headingCase";

export default function HomePage() {
  return (
  <div data-motion-manual>
    <>
      <HomeHeroSplit />

      <HomeOrbit />

      <CapabilityPillars />

      <HomeProblemSection />

      <HomeHowItWorksSection />

      <HomeAuditModulesSection />

      <section className="home-band--black bg-[#f4f5f3] section-y">
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
              {formatAuditNarrative("Read the Audit Like a Brief")}
            </h2>
            <p className="mt-3 text-[#6b7280] dark:text-[#d4d4d8]">
              {formatAuditNarrative(
                "A single health mark, then the four findings ranked for the people who will fix them.",
              )}
            </p>
          </Reveal>
          <Reveal delay={100}>
            <HomeAuditBriefing />
          </Reveal>
        </Container>
      </section>

      <section id="comparison-heading" className="home-band--muted section-y">
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
              {formatAuditNarrative("Analyzer vs. the Alternatives")}
            </h2>
            <p className="mt-3 text-[#6b7280] dark:text-[#d4d4d8]">
              {formatAuditNarrative(
                "See how an AI-powered audit stacks up against manual reviews and basic free tools.",
              )}
            </p>
          </Reveal>
          <Reveal delay={120} variant="scale">
            <HomeComparisonTable />
          </Reveal>
          <Reveal delay={80}>
            <HomeCompareTeasers />
          </Reveal>
        </Container>
      </section>

      <HomeEnginesSection />

      <HomeStatsSection />

      <section id="pricing" className="mkt-grid-section home-band--black bg-white pt-10 pb-16 sm:pb-20">
        <div className="mkt-box-grid" aria-hidden />
        <Container className="relative z-10">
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
            <HomePricingEdition />
          </Reveal>
        </Container>
      </section>

      <section id="faq-heading" className="home-band--muted pt-10 pb-16 sm:pb-20">
        <Container>
          <Reveal className="mx-auto mb-8 max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
              {formatAuditNarrative("Frequently Asked Questions")}
            </h2>
            <p className="mt-3 text-[#6b7280] dark:text-[#d4d4d8]">
              {formatAuditNarrative("Everything you need to know about the website audit tool.")}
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
