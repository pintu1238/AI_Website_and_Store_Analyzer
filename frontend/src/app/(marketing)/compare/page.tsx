import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";

const comparisons = [
  {
    title: "Analyzer vs Google Lighthouse",
    body: "Compare Chrome DevTools lab profiling with a unified 5-pillar audit, on-page SEO checks, and ranked fixes.",
    points: [
      "5-pillar scan vs isolated audit tabs",
      "Canonical, robots, and metadata depth",
      "Prioritized remediation instead of scores only",
    ],
  },
  {
    title: "Analyzer vs Google PageSpeed Insights",
    body: "Compare field-style speed snapshots with an instant lab audit that also covers SEO, accessibility, and security.",
    points: [
      "Instant pre-deployment testing",
      "Multi-pillar SEO and accessibility analysis",
      "Saved reports in your workspace",
    ],
  },
  {
    title: "Analyzer vs WebAIM WAVE",
    body: "Compare visual accessibility overlays with automated checks plus Core Web Vitals, technical SEO, and security signals.",
    points: [
      "Accessibility plus four additional pillars",
      "Issue list with category and severity",
      "Workflow that lives next to your other audits",
    ],
  },
];

export default function ComparePage() {
  return (
    <div className="hero-mesh py-16 sm:py-20">
      <Container>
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
            <article key={item.title} className="rounded-3xl border border-[#1b211814] bg-white p-6">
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

        <div className="mt-12 rounded-[2rem] bg-[#1b2118] px-8 py-12 text-center text-white">
          <h2 className="text-2xl font-semibold">Experience the Analyzer difference</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-white/70">
            Run an automated 5-pillar audit covering SEO, Core Web Vitals, accessibility, UI/UX,
            and security.
          </p>
          <div className="mt-6 flex justify-center">
            <Button href={ROUTES.signup}>Get started</Button>
          </div>
          <Link href={ROUTES.tools} className="mt-4 inline-block text-sm text-[#505b3b]">
            Browse tools
          </Link>
        </div>
      </Container>
    </div>
  );
}
