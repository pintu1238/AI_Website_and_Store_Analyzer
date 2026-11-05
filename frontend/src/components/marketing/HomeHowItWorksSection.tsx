"use client";

import { ClipboardList, Link2, RefreshCw, ScanSearch } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Container } from "@/components/layout/Container";
import {
  cardAccentLine,
  cardGlowOrb,
  iconChip,
  interactiveCard,
} from "@/components/marketing/marketingCardStyles";
import { Reveal } from "@/components/motion/Reveal";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const steps: Array<{ title: string; body: string; Icon: LucideIcon }> = [
  {
    title: "Enter your website URL",
    body: "Paste any public URL into the analyzer. Guests can start from the homepage and continue after signup.",
    Icon: Link2,
  },
  {
    title: "AI scans your page",
    body: "The engine inspects search visibility, performance, accessibility, UI/UX, and security signals on the public homepage.",
    Icon: ScanSearch,
  },
  {
    title: "Get a prioritized action plan",
    body: "Review scored categories, issues, and recommendations ranked so the highest-impact work comes first.",
    Icon: ClipboardList,
  },
  {
    title: "Fix, rescan, improve",
    body: "Ship the changes, run another audit, and watch scores move in your dashboard history.",
    Icon: RefreshCw,
  },
];

export function HomeHowItWorksSection() {
  return (
    <section id="how-it-works-heading" className="mkt-grid-section home-band--black bg-[#f4f5f3] section-y">
      <div className="mkt-box-grid" aria-hidden />
      <div
        className="pointer-events-none absolute inset-x-0 top-1/2 z-[1] hidden h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-[#c4f542]/35 to-transparent lg:block"
        aria-hidden
      />
      <Container className="relative z-10">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280] dark:text-[#c4f542]">
            Workflow
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
            {toHeadingCase("How Analyzer works")}
          </h2>
          <p className="mt-3 text-[#6b7280] dark:text-[#d4d4d8]">
            From URL to actionable insights in four steps. No extra setup required.
          </p>
        </Reveal>

        <p className="sr-only">Four steps</p>
        <ol className="relative mt-10 grid list-none gap-4 p-0 lg:grid-cols-4">
          {steps.map((step, index) => (
            <Reveal key={step.title} delay={index * 100} className="h-full">
              <li className={cn(interactiveCard, "list-none")}>
                <div className={cardGlowOrb} aria-hidden />
                <div className="relative flex items-center gap-3">
                  <span
                    className={cn(
                      iconChip,
                      "h-11 w-11 shrink-0 rounded-xl",
                      "transition-[transform,box-shadow] duration-500 group-hover:scale-110",
                      "group-hover:shadow-[0_10px_24px_rgba(17,17,17,0.12)] dark:group-hover:shadow-[0_8px_18px_rgba(0,0,0,0.4)]",
                    )}
                  >
                    <step.Icon className="h-5 w-5 text-[#0a0a0a]" strokeWidth={2} aria-hidden />
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6b7280] transition-colors group-hover:text-[#111111] dark:text-[#d4d4d8] dark:group-hover:text-[#fafafa]">
                    Step {index + 1}
                  </span>
                </div>
                <h3 className="relative mt-4 text-lg font-semibold text-[#111111]">
                  {toHeadingCase(step.title)}
                </h3>
                <p className="relative mt-2 flex-1 text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]">
                  {step.body}
                </p>
                <div className={cardAccentLine} aria-hidden />
              </li>
            </Reveal>
          ))}
        </ol>
      </Container>
    </section>
  );
}