import type { Metadata } from "next";

import { CompareAudienceSection } from "@/components/marketing/compare/CompareAudienceSection";
import { CompareBoundaryCards } from "@/components/marketing/compare/CompareBoundaryCards";
import { CompareDecisionChips } from "@/components/marketing/compare/CompareDecisionChips";
import { CompareLayerDiagram } from "@/components/marketing/compare/CompareLayerDiagram";
import { ComparePageFaq } from "@/components/marketing/compare/ComparePageFaq";
import { CompareToolsMatrix } from "@/components/marketing/compare/CompareToolsMatrix";
import { CompareWorkflowSteps } from "@/components/marketing/compare/CompareWorkflowSteps";
import { Container } from "@/components/layout/Container";
import { MarketingAuditCta } from "@/components/marketing/MarketingAuditCta";
import { MarketingCompareGrid } from "@/components/marketing/MarketingCompareGrid";
import { toolLandingCtaBand } from "@/components/marketing/toolLandingSectionStyles";
import { APP_NAME } from "@/constants/app";
import { formatAuditNarrative } from "@/lib/headingCase";

export const metadata: Metadata = {
  title: `Compare audit tools | ${APP_NAME}`,
  description: `${APP_NAME} scores public websites across search, speed, accessibility, and UI/UX. See how that differs from Google Lighthouse, PageSpeed Insights, and WebAIM WAVE.`,
};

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
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6b7280] dark:text-[#a1a1aa]">
              {formatAuditNarrative("Tool comparisons")}
            </p>
            <h1 className="home-title !mt-3 text-4xl sm:text-5xl">
              {formatAuditNarrative("Compare audit tools")}
            </h1>
            <p className="home-lede">
              {formatAuditNarrative(
                `${APP_NAME} runs one multi-pillar audit on a public URL — search visibility, speed, accessibility, and UI/UX — with ranked fixes. Specialist tools still win their lane.`,
              )}
            </p>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#6b7280] dark:text-[#d4d4d8] sm:text-base">
              {formatAuditNarrative(
                "Lighthouse, PageSpeed Insights, and WAVE each answer a slice of that work. Use the matrix and guides below to see overlap, then keep the tool you already run.",
              )}
            </p>
          </div>

          <CompareDecisionChips />

          <div className="mx-auto mt-10 max-w-5xl">
            <p className="mb-4 text-center text-xs font-semibold uppercase tracking-[0.16em] text-[#6b7280] dark:text-[#a1a1aa]">
              {formatAuditNarrative("At a glance")}
            </p>
            <CompareToolsMatrix />
          </div>

          <MarketingCompareGrid />
        </Container>
      </section>

      <section className="mkt-band--muted section-y border-y border-[#e5e7eb] bg-[#f4f5f3] dark:border-[#333338] dark:bg-[#171717]">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
              {formatAuditNarrative("Why these comparisons exist")}
            </h2>
            <p className="mt-4 text-base leading-7 text-[#6b7280] dark:text-[#d4d4d8]">
              {formatAuditNarrative(
                "A speed score, an accessibility overlay, and a full-site audit answer different questions. Treating them as substitutes is how teams miss the gap that actually blocks discovery or conversion.",
              )}
            </p>
          </div>

          <div className="mx-auto mt-10 max-w-3xl">
            <CompareLayerDiagram />
          </div>

          <CompareBoundaryCards />
          <CompareAudienceSection />
          <CompareWorkflowSteps />
        </Container>
      </section>

      <ComparePageFaq />

      <div id="compare-audit-cta" className="scroll-mt-28">
        <MarketingAuditCta
          title="Audit the site, then ship the next fix"
          description={`${APP_NAME} reads a public URL and returns ranked issues across search visibility, performance, accessibility, and UI/UX — alongside the specialist tools you already use.`}
          sectionClassName={toolLandingCtaBand}
        />
      </div>
    </>
  );
}