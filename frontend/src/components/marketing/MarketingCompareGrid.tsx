"use client";

import { Scale } from "lucide-react";

import {
  cardAccentLine,
  cardGlowOrb,
  interactiveCardInset,
} from "@/components/marketing/marketingCardStyles";
import { Reveal } from "@/components/motion/Reveal";
import { toHeadingCase } from "@/lib/headingCase";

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

export function MarketingCompareGrid() {
  return (
    <div className="mt-12 grid gap-4 lg:grid-cols-3">
      {comparisons.map((item, index) => (
        <Reveal key={item.title} delay={index * 90} className="h-full">
          <article className={interactiveCardInset}>
            <div className={cardGlowOrb} aria-hidden />
            <span className="icon-chip relative inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#c4f542] text-[#0a0a0a] transition-transform duration-500 group-hover:scale-110">
              <Scale className="h-5 w-5" strokeWidth={2} aria-hidden />
            </span>
            <h2 className="relative mt-4 text-lg font-semibold text-[#111111]">
              {toHeadingCase(item.title)}
            </h2>
            <p className="relative mt-3 text-sm leading-6 text-[#6b7280]">{item.body}</p>
            <p className="relative mt-5 text-xs font-semibold uppercase tracking-wide text-[#6b7280]">
              Key differences
            </p>
            <ul className="relative mt-2 space-y-2 text-sm text-[#111111]">
              {item.points.map((point) => (
                <li key={point} className="flex gap-2">
                  <span className="text-[#c4f542]" aria-hidden>
                    •
                  </span>
                  {point}
                </li>
              ))}
            </ul>
            <div className={cardAccentLine} aria-hidden />
          </article>
        </Reveal>
      ))}
    </div>
  );
}