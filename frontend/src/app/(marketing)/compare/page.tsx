import { Container } from "@/components/layout/Container";
import { MarketingAuditCta } from "@/components/marketing/MarketingAuditCta";
import { MarketingCompareGrid } from "@/components/marketing/MarketingCompareGrid";
import { toHeadingCase } from "@/lib/headingCase";

export default function ComparePage() {
  return (
    <>
      <section className="hero-mesh hero-mesh-animated relative overflow-hidden py-16 sm:py-20">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="hero-orb hero-orb-1" />
          <div className="hero-orb hero-orb-2" />
        </div>
        <Container className="relative z-10">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-4xl font-semibold tracking-tight text-[#111111]">
              {toHeadingCase("Audit tool comparisons")}
            </h1>
            <p className="mt-4 text-[#6b7280]">
              Evidence-based feature comparisons to help teams choose the right auditing workflow.
            </p>
          </div>

          <MarketingCompareGrid />
        </Container>
      </section>

      <MarketingAuditCta
        title="Experience the Analyzer difference"
        description="Run an automated 5-pillar audit covering search visibility, Core Web Vitals, accessibility, UI/UX, and security."
      />
    </>
  );
}