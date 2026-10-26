import { Container } from "@/components/layout/Container";
import { MarketingAuditCta } from "@/components/marketing/MarketingAuditCta";

const comparisons = [
  {
    title: "Analyzer vs Google Lighthouse",
    body: "Compare Chrome DevTools lab profiling with a unified 5-pillar audit, on-page search checks, and ranked fixes.",
    points: [
      "5-pillar scan vs isolated audit tabs",
      "Canonical, robots, and metadata depth",
      "Prioritized remediation instead of scores only",
    ],
  },
  {
    title: "Analyzer vs Google PageSpeed Insights",
    body: "Compare field-style speed snapshots with an instant lab audit that also covers search visibility, accessibility, and security.",
    points: [
      "Instant pre-deployment testing",
      "Multi-pillar search and accessibility analysis",
      "Saved reports in your workspace",
    ],
  },
  {
    title: "Analyzer vs WebAIM WAVE",
    body: "Compare visual accessibility overlays with automated checks plus Core Web Vitals, technical crawl readiness, and security signals.",
    points: [
      "Accessibility plus four additional pillars",
      "Issue list with category and severity",
      "Workflow that lives next to your other audits",
    ],
  },
];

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
          <h1 className="text-4xl font-semibold tracking-tight text-[#1b2118]">
            Audit tool comparisons
          </h1>
          <p className="mt-4 text-[#687064]">
            Evidence-based feature comparisons to help teams choose the right auditing workflow.
          </p>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {comparisons.map((item) => (
            <article key={item.title} className="marketing-card rounded-3xl border border-[#1b211814] bg-white p-6">
              <h2 className="text-lg font-semibold text-[#1b2118]">{item.title}</h2>
              <p className="mt-3 text-sm leading-6 text-[#687064]">{item.body}</p>
              <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-[#687064]">
                Key differences
              </p>
              <ul className="mt-2 space-y-2 text-sm text-[#1b2118]">
                {item.points.map((point) => (
                  <li key={point}>• {point}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Container>
    </section>

    <MarketingAuditCta
      title="Experience the Analyzer difference"
      description="Run an automated 5-pillar audit covering search visibility, Core Web Vitals, accessibility, UI/UX, and security."
    />
    </>
  );
}
