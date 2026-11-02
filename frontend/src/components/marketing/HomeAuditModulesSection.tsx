"use client";

import { ArrowUpRight } from "lucide-react";

import {
  AuditModuleIcon,
  type AuditModuleIconKey,
} from "@/components/icons/AuditModuleIcons";
import { Container } from "@/components/layout/Container";
import {
  cardAccentLine,
  cardGlowOrb,
  cardHoverArrow,
  iconChip,
  interactiveCard,
} from "@/components/marketing/marketingCardStyles";
import { Reveal } from "@/components/motion/Reveal";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const modules: Array<{ title: string; body: string; icon: AuditModuleIconKey }> = [
  {
    icon: "seo",
    title: "Search visibility",
    body: "On-page metadata, headings, canonicals, schema, and crawlability checks.",
  },
  {
    icon: "performance",
    title: "Performance & Core Web Vitals",
    body: "Speed signals, blocking resources, and the metrics that shape user experience.",
  },
  {
    icon: "accessibility",
    title: "Accessibility compliance",
    body: "Automated WCAG-oriented checks for contrast, alt text, landmarks, and ARIA.",
  },
  {
    icon: "ui-ux",
    title: "UI/UX review",
    body: "Layout, typography, mobile viewport, and visual hierarchy feedback.",
  },
  {
    icon: "code",
    title: "Code quality checks",
    body: "Broken markup, missing doctype, and technical issues that quietly hurt performance.",
  },
  {
    icon: "security",
    title: "Security scan",
    body: "HTTPS, mixed content, and common header signals that affect trust.",
  },
];

export function HomeAuditModulesSection() {
  return (
    <section id="features" className="section-y">
      <Container>
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280]">
            Diagnostic modules
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#111111]">
            {toHeadingCase("Everything you need for a complete website audit")}
          </h2>
          <p className="mt-3 text-[#6b7280]">
            Six analysis modules work together for a 360° view of site health, performance, and
            search readiness.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {modules.map((item, index) => (
            <Reveal key={item.title} delay={index * 70} className="h-full">
              <article className={interactiveCard}>
                <div className={cardGlowOrb} aria-hidden />
                <div className="relative z-10 flex items-start justify-between">
                  <MotionModuleIcon moduleIcon={item.icon} />
                  <span className={cardHoverArrow} aria-hidden>
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.25} />
                  </span>
                </div>
                <h3 className="relative mt-5 text-lg font-semibold text-[#111111]">
                  {toHeadingCase(item.title)}
                </h3>
                <p className="relative mt-2 flex-1 text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]">
                  {item.body}
                </p>
                <div className={cardAccentLine} aria-hidden />
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

function MotionModuleIcon({ moduleIcon }: { moduleIcon: AuditModuleIconKey }) {
  return (
    <div
      className={cn(
        iconChip,
        "h-12 w-12",
        "transition-[transform,box-shadow] duration-500 group-hover:scale-110 group-hover:-rotate-3",
        "group-hover:shadow-[0_12px_28px_rgba(196,245,66,0.28)] dark:group-hover:shadow-[0_8px_18px_rgba(0,0,0,0.4)]",
      )}
      aria-hidden
    >
      <AuditModuleIcon name={moduleIcon} className="h-7 w-7 text-[#0a0a0a]" />
    </div>
  );
}