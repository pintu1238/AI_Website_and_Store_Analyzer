"use client";

import {
  Accessibility,
  ArrowUpRight,
  Gauge,
  ListOrdered,
  SearchX,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Container } from "@/components/layout/Container";
import {
  cardAccentLine,
  cardGlowOrb,
  interactiveCard,
} from "@/components/marketing/marketingCardStyles";
import { Reveal } from "@/components/motion/Reveal";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const problems: Array<{ title: string; body: string; Icon: LucideIcon; tag: string }> = [
  {
    title: "Invisible to search engines",
    body: "Missing meta tags, weak headings, and crawl issues keep pages out of search results.",
    Icon: SearchX,
    tag: "Search",
  },
  {
    title: "Slow load times drive users away",
    body: "Heavy assets and poor Core Web Vitals raise bounce rates and hurt visibility.",
    Icon: Gauge,
    tag: "Speed",
  },
  {
    title: "Accessibility issues exclude users",
    body: "Low contrast, missing alt text, and keyboard traps lock people out of your product.",
    Icon: Accessibility,
    tag: "A11y",
  },
  {
    title: "No clear path to improvement",
    body: "Raw data dumps do not tell you what to fix first. Analyzer ranks issues by impact.",
    Icon: ListOrdered,
    tag: "Priority",
  },
];

export function HomeProblemSection() {
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280]">
            Common blockers
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#111111]">
            {toHeadingCase("Why is your website not performing?")}
          </h2>
          <p className="mt-3 text-[#6b7280]">
            Hidden issues silently hurt traffic, conversions, and rankings. These are the problems
            holding most sites back.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {problems.map((item, index) => (
            <Reveal key={item.title} delay={index * 90} className="h-full">
              <article className={interactiveCard}>
                <div className={cardGlowOrb} aria-hidden />
                <div className="relative flex items-start justify-between gap-3">
                  <span
                    className={cn(
                      "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#111111] text-[#c4f542] ring-1 ring-[#111111]/15",
                      "transition-[transform,background-color,color] duration-500 group-hover:scale-110 group-hover:-rotate-3 group-hover:bg-[#c4f542] group-hover:text-[#111111]",
                    )}
                  >
                    <item.Icon className="h-6 w-6" strokeWidth={2} aria-hidden />
                  </span>
                  <span className="rounded-full bg-[#f4f5f3] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#6b7280] transition-colors duration-300 group-hover:bg-[#eef6c4] group-hover:text-[#111111]">
                    {item.tag}
                  </span>
                </div>
                <h3 className="relative mt-5 text-lg font-semibold text-[#111111]">
                  {toHeadingCase(item.title)}
                </h3>
                <p className="relative mt-2 flex-1 text-sm leading-6 text-[#6b7280]">{item.body}</p>
                <span
                  className={cn(
                    "relative mt-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e5e7eb] text-[#6b7280]",
                    "opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:border-[#c4f542]/40 group-hover:bg-[#c4f542] group-hover:text-[#111111]",
                  )}
                  aria-hidden
                >
                  <ArrowUpRight className="h-4 w-4" />
                </span>
                <div className={cardAccentLine} aria-hidden />
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}