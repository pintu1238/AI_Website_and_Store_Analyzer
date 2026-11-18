"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { ScanSearch } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { HeroScanForm } from "@/components/marketing/HeroScanForm";
import {
  cardAccentLine,
  cardGlowOrb,
  interactiveCard,
  interactiveCardStat,
} from "@/components/marketing/marketingCardStyles";
import { ToolBreadcrumbs } from "@/components/marketing/ToolBreadcrumbs";
import { Reveal } from "@/components/motion/Reveal";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

export type ToolLandingHeroProps = {
  breadcrumb: string;
  badge: string;
  badgeIcon: LucideIcon;
  title: string;
  intro: string;
  highlights: Array<{ icon: LucideIcon; text: string }>;
  scanTitle: string;
  scanSubtitle: string;
  reportPreview: ReactNode;
  stats: readonly { label: string; value: string }[];
  /** Stagger the highlight rows in on this page only. */
  staggerHighlights?: boolean;
  /** Hide the URL scan card above the report preview (e.g. UI/UX landing). */
  showScanCard?: boolean;
  showBreadcrumbs?: boolean;
};

export function ToolLandingHero({
  breadcrumb,
  badge,
  badgeIcon: BadgeIcon,
  title,
  intro,
  highlights,
  scanTitle,
  scanSubtitle,
  reportPreview,
  stats,
  staggerHighlights = false,
  showScanCard = true,
  showBreadcrumbs = true,
}: ToolLandingHeroProps) {
  return (
    <section className="hero-mesh hero-mesh-animated tool-landing-hero relative overflow-hidden pb-12 pt-8 sm:pb-20 sm:pt-14">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
      </div>
      <Container className="relative z-10">
        {showBreadcrumbs ? <ToolBreadcrumbs current={breadcrumb} /> : null}
        <div
          className={cn(
            "grid grid-cols-1 gap-8 sm:gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12",
            showBreadcrumbs ? "mt-6 sm:mt-8" : "mt-0 sm:mt-2",
            !showScanCard ? "lg:items-stretch" : "lg:items-start",
          )}
        >
          <Reveal className="order-2 min-w-0 lg:order-1">
            <div>
              <p className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-[#e5e7eb] bg-white/95 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#111111] dark:border-[#3f3f46] dark:bg-[#171717] dark:text-[#fafafa]">
                <BadgeIcon className="h-3.5 w-3.5 shrink-0 text-[#c4f542]" aria-hidden />
                {badge}
              </p>
              <h1 className="mt-4 text-[1.65rem] font-semibold leading-[1.05] tracking-[-0.042em] text-[#111111] dark:text-[#fafafa] sm:mt-5 sm:text-4xl sm:leading-[1.08] lg:text-[2.75rem]">
                {toHeadingCase(title)}
              </h1>
              <p className="mt-3 max-w-xl text-[15px] leading-7 text-[#6b7280] dark:text-[#d4d4d8] sm:mt-4 sm:text-base sm:leading-7 lg:text-[17px]">
                {intro}
              </p>
              <ul className="mt-5 space-y-2 sm:mt-6">
                {highlights.map(({ icon: Icon, text }, index) => (
                  <li
                    key={text}
                    style={
                      staggerHighlights
                        ? {
                            animation: "seoPointIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) both",
                            animationDelay: `${160 + index * 90}ms`,
                          }
                        : undefined
                    }
                    className="group/item flex gap-3 rounded-xl border border-transparent p-2 transition-[border-color,background-color,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:translate-x-1 hover:border-[#e5e7eb] hover:bg-white/80 motion-reduce:!animate-none dark:hover:border-[#3f3f46] dark:hover:bg-[#171717]/80"
                  >
                    <span className="icon-chip mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#c4f542] text-[#0a0a0a] transition-[transform,background-color] duration-500 group-hover/item:scale-110 group-hover/item:-rotate-3">
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="min-w-0 text-[14px] leading-6 text-[#6b7280] transition-colors group-hover/item:text-[#111111] dark:text-[#d4d4d8] dark:group-hover/item:text-[#fafafa] sm:text-base">
                      {text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal
            delay={120}
            className="order-1 flex w-full min-w-0 flex-col gap-4 lg:order-2"
          >
            {showScanCard ? (
              <div className={cn(interactiveCard, "overflow-visible p-4 sm:p-6 lg:p-8")}>
                <div className={cardGlowOrb} aria-hidden />
                <div className="relative flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                  <div className="flex min-w-0 items-start gap-2">
                    <ScanSearch
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#111111] dark:text-[#fafafa]"
                      aria-hidden
                    />
                    <h2 className="text-base font-semibold leading-snug text-[#111111] dark:text-[#fafafa] sm:text-lg">
                      {toHeadingCase(scanTitle)}
                    </h2>
                  </div>
                </div>
                <p className="relative mt-2 text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]">
                  {scanSubtitle}
                </p>
                <div className="relative mt-4 sm:mt-5">
                  <HeroScanForm compact />
                </div>
                <div className={cn(cardAccentLine, "max-sm:mt-4")} aria-hidden />
              </div>
            ) : null}
            <div
              className={cn(
                "relative z-10 w-full min-w-0",
                !showScanCard &&
                  cn(
                    interactiveCard,
                    "overflow-hidden p-0 shadow-[0_28px_56px_rgba(17,17,17,0.12)] dark:shadow-[0_32px_64px_rgba(0,0,0,0.55)]",
                    "lg:sticky lg:top-24 lg:self-start",
                  ),
              )}
            >
              {!showScanCard ? <div className={cardGlowOrb} aria-hidden /> : null}
              <div className={cn(!showScanCard && "relative")}>{reportPreview}</div>
            </div>
          </Reveal>
        </div>

        <div className="relative z-20 mt-8 w-full border-t border-[#e5e7eb]/80 pt-8 dark:border-[#333338]/80 sm:mt-12 lg:mt-12 lg:border-0 lg:pt-0">
          <dl className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, index) => (
              <Reveal key={stat.label} delay={index * 70} className="h-full w-full min-w-0">
                <div
                  className={cn(
                    interactiveCardStat,
                    "px-4 py-3.5 text-left sm:px-5 sm:py-4 sm:text-center",
                  )}
                >
                  <dt className="text-[10px] font-semibold uppercase leading-snug tracking-[0.1em] text-[#6b7280] dark:text-[#a1a1aa] sm:text-[11px] sm:tracking-[0.12em]">
                    {stat.label}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold leading-snug text-[#111111] dark:text-[#fafafa]">
                    {stat.value}
                  </dd>
                  <div className={cn(cardAccentLine, "mx-0 mt-3 sm:mx-auto")} aria-hidden />
                </div>
              </Reveal>
            ))}
          </dl>
        </div>
      </Container>
    </section>
  );
}