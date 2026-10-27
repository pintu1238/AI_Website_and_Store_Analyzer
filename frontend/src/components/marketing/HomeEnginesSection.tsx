"use client";

import { Accessibility, ArrowUpRight, Gauge, ScanSearch, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Container } from "@/components/layout/Container";
import {
  cardAccentLine,
  cardGlowOrb,
  cardHoverArrow,
  interactiveCardTilt,
} from "@/components/marketing/marketingCardStyles";
import { Reveal } from "@/components/motion/Reveal";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const engines: Array<{ title: string; body: string; Icon: LucideIcon }> = [
  {
    title: "Page speed diagnostics",
    body: "Measures loading, interactivity, and layout stability signals that affect ranking and bounce rate.",
    Icon: Gauge,
  },
  {
    title: "Accessibility engine",
    body: "Looks for contrast failures, missing labels, and screen-reader issues on public pages.",
    Icon: Accessibility,
  },
  {
    title: "Rendered page inspection",
    body: "Reads the live document so metadata, landmarks, and content structure are scored from what users see.",
    Icon: ScanSearch,
  },
  {
    title: "AI remediation layer",
    body: "Turns raw findings into ranked recommendations your team can actually ship.",
    Icon: Sparkles,
  },
];

export function HomeEnginesSection() {
  return (
    <section id="workflows-heading" className="bg-[#f4f5f3] py-16 sm:py-20">
      <Container>
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280]">
            Under the hood
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#111111]">
            {toHeadingCase("What powers every audit")}
          </h2>
          <p className="mt-3 text-[#6b7280]">
            Industry-standard diagnostics plus an AI layer that turns findings into a plan.
          </p>
        </Reveal>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {engines.map((item, index) => (
            <Reveal key={item.title} delay={index * 90} className="h-full">
              <article className={interactiveCardTilt}>
                <div className={cardGlowOrb} aria-hidden />
                <div className="relative flex items-start justify-between">
                  <span
                    className={cn(
                      "inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#111111] text-[#c4f542]",
                      "transition-[transform,background-color] duration-500 group-hover:scale-110 group-hover:bg-[#c4f542] group-hover:text-[#111111]",
                    )}
                  >
                    <item.Icon className="h-5 w-5" strokeWidth={2} aria-hidden />
                  </span>
                  <span className={cardHoverArrow} aria-hidden>
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
                <h3 className="relative mt-4 text-lg font-semibold text-[#111111]">
                  {toHeadingCase(item.title)}
                </h3>
                <p className="relative mt-2 text-sm leading-6 text-[#6b7280]">{item.body}</p>
                <div className={cardAccentLine} aria-hidden />
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}