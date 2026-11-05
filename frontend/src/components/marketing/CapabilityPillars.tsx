"use client";

import { CreditCard, Layers, ShieldCheck, Zap } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Reveal } from "@/components/motion/Reveal";
import { Container } from "@/components/layout/Container";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const pillars: Array<{
  kicker: string;
  title: string;
  body: string;
  Icon: LucideIcon;
  accent: "lime" | "dark" | "soft";
}> = [
  {
    kicker: "5 pillars",
    title: "Full-stack analysis",
    body: "Search visibility, performance, accessibility, UI/UX, and security in one pass.",
    Icon: Layers,
    accent: "lime",
  },
  {
    kicker: "Standards-based",
    title: "Urgency, Trust & PDP",
    body: "Checks mapped to the same quality bars teams already use.",
    Icon: ShieldCheck,
    accent: "dark",
  },
  {
    kicker: "Automated",
    title: "Fast analysis pipeline",
    body: "Paste a URL and get scores, issues, and next steps.",
    Icon: Zap,
    accent: "lime",
  },
  {
    kicker: "Free to start",
    title: "No credit card",
    body: "Create an account and run audits without a paid plan.",
    Icon: CreditCard,
    accent: "soft",
  },
];

const iconBox: Record<(typeof pillars)[number]["accent"], string> = {
  lime: "icon-chip bg-[#c4f542] text-[#0a0a0a] ring-[#b0e030]/60",
  dark: "icon-chip bg-[#c4f542] text-[#0a0a0a] ring-[#b0e030]/60",
  soft: "icon-chip bg-[#c4f542] text-[#0a0a0a] ring-[#b0e030]/60",
};

export function CapabilityPillars() {
  return (
    <section className="home-band--black relative overflow-hidden border-y border-[#e5e7eb] bg-[#f4f5f3] section-y">
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-48 w-[min(100%,36rem)] -translate-x-1/2 rounded-full bg-[#c4f542]/20 blur-3xl dark:bg-[#c4f542]/06"
        aria-hidden
      />
      <Container className="relative">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280]">
            Analyzer capabilities and standards
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#111111] sm:text-3xl">
            {toHeadingCase("Built for teams who ship storefronts fast")}
          </h2>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((item, index) => (
            <Reveal key={item.title} delay={index * 90} className="h-full">
              <article
                className={cn(
                  "capability-card group relative flex h-full flex-col overflow-hidden rounded-[1.35rem]",
                  "border border-[#e5e7eb] bg-white p-6",
                  "transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  "hover:-translate-y-2 hover:border-[#d4d4d8] hover:shadow-[0_24px_48px_rgba(17,17,17,0.08)]",
                  "dark:hover:border-[#3f3f46]",
                )}
              >
                <div className="relative">
                  <MotionIcon
                    className={cn(
                      "capability-card__icon inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1",
                      "transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                      "group-hover:scale-110 group-hover:-rotate-3 group-hover:shadow-[0_12px_28px_rgba(17,17,17,0.12)]",
                      "dark:group-hover:shadow-[0_8px_18px_rgba(0,0,0,0.4)]",
                      iconBox[item.accent],
                    )}
                  >
                    <item.Icon className="h-6 w-6 text-[#0a0a0a]" strokeWidth={2} aria-hidden />
                  </MotionIcon>
                </div>

                <p className="relative mt-5 inline-flex w-fit rounded-full bg-[#f4f5f3] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#6b7280] dark:bg-[#27272a] dark:text-[#d4d4d8]">
                  {item.kicker}
                </p>
                <h3 className="relative mt-3 text-lg font-semibold tracking-tight text-[#111111] transition-colors duration-300">
                  {toHeadingCase(item.title)}
                </h3>
                <p className="relative mt-2 flex-1 text-sm leading-6 text-[#6b7280] transition-colors duration-300 dark:text-[#d4d4d8]">
                  {item.body}
                </p>

                <div
                  className="relative mt-5 h-0.5 w-0 rounded-full bg-[#c4f542] transition-[width] duration-700 ease-out group-hover:w-full"
                  aria-hidden
                />
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

/** Wrapper so icon children type-check with className on span */
function MotionIcon({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <span className={className}>{children}</span>;
}