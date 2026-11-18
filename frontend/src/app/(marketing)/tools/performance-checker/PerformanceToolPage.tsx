"use client";

import type { LucideIcon } from "lucide-react";
import { ImageIcon, LayoutGrid, ShoppingBag, ShoppingCart } from "lucide-react";

import { ToolFactorIcon } from "@/components/icons/ToolFactorIcons";
import { Container } from "@/components/layout/Container";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { MarketingAuditCta } from "@/components/marketing/MarketingAuditCta";
import {
  cardAccentLine,
  cardGlowOrb,
  interactiveCardSlide,
  interactiveCardSoft,
} from "@/components/marketing/marketingCardStyles";
import { ToolLandingHero } from "@/components/marketing/ToolLandingHero";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import { PERFORMANCE_TOOL_CONFIG } from "@/data/enhancedToolConfigs";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const STORE_SURFACES: Array<{
  label: string;
  title: string;
  body: string;
  Icon: LucideIcon;
}> = [
  {
    label: "Homepage",
    title: "The first picture is the wait",
    body: "Heroes, slideshows, and the announcement bar decide both the largest paint and the first jump. A late bar that drops the menu is a layout problem, not a design detail.",
    Icon: LayoutGrid,
  },
  {
    label: "Product page",
    title: "The gallery is the offer",
    body: "Shoppers wait on the product photo, then tap a size. A heavy image, a late review widget, or a sticky add-to-cart script is what the score is really measuring.",
    Icon: ImageIcon,
  },
  {
    label: "Collection",
    title: "The grid has to settle",
    body: "Badges, quick-add buttons, and filter apps often arrive after the tiles. The page looks ready, then the prices shift under the thumb.",
    Icon: ShoppingBag,
  },
  {
    label: "Cart",
    title: "The drawer has to answer",
    body: "Upsells and payment apps can keep the first tap waiting after the cart looks open. Speed here is whether checkout still feels one step away.",
    Icon: ShoppingCart,
  },
];

export function PerformanceToolPage() {
  const {
    content,
    badgeIcon: BadgeIcon,
    highlights,
    stats,
    workflow,
    whyAside,
    reportPreview,
    factorsKicker,
    factorsSubtitle,
    faqSubtitle,
    faqSectionId,
  } = PERFORMANCE_TOOL_CONFIG;

  const secondaryHref = PERFORMANCE_TOOL_CONFIG.interpretSecondaryHref ?? ROUTES.scanner;
  const secondaryLabel = PERFORMANCE_TOOL_CONFIG.interpretSecondaryLabel ?? "Open scanner";

  return (
    <>
      <div className="mkt-band--black bg-[#f4f5f3] dark:bg-[#0a0a0a]">
        <ToolLandingHero
          breadcrumb={content.breadcrumb}
          badge={content.badge}
          badgeIcon={BadgeIcon}
          title={content.title}
          intro={content.intro}
          highlights={highlights}
          scanTitle={content.scanTitle}
          scanSubtitle={content.scanSubtitle}
          reportPreview={reportPreview}
          stats={stats}
          staggerHighlights
        />

        <section className="mkt-band--muted border-y border-[#e5e7eb]/60 bg-white section-y dark:border-[#333338]/60 dark:bg-[#171717]">
          <Container>
            <div className="grid gap-10 lg:grid-cols-[0.38fr_0.62fr] lg:items-start">
              <Reveal>
                <aside
                  className={cn(
                    "group relative overflow-hidden rounded-[1.5rem] bg-[#111111] px-6 py-8 text-[#f4f5f3] sm:px-8 sm:py-10",
                    "dark:border dark:border-[#333338] dark:bg-[#0a0a0a]",
                    "transition-[transform,box-shadow] duration-500 hover:-translate-y-1",
                    "hover:shadow-[0_28px_56px_rgba(17,17,17,0.22)] dark:hover:shadow-[0_28px_56px_rgba(0,0,0,0.5)]",
                  )}
                >
                  <p className="relative text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c8d4b8]">
                    {whyAside.label}
                  </p>
                  <p className="relative mt-4 text-xl font-semibold leading-snug tracking-[-0.02em] sm:text-[1.35rem]">
                    {whyAside.quote}
                  </p>
                  <div className="relative mt-6 h-0.5 w-12 rounded-full bg-[#c4f542] transition-[width] duration-700 group-hover:w-full" />
                  <p className="relative mt-6 text-sm leading-6 text-[#c8d4b8]">
                    The conversion checklist scores what the page says. This check scores how long that page takes to become usable.
                  </p>
                </aside>
              </Reveal>
              <Reveal delay={100}>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280] dark:text-[#a1a1aa]">
                    The storefront
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa] sm:text-3xl">
                    {toHeadingCase(content.whyTitle)}
                  </h2>
                  <div className="mt-4 space-y-4 text-[15px] leading-7 text-[#6b7280] dark:text-[#d4d4d8]">
                    {content.whyParagraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>
          </Container>
        </section>

        <section className="mkt-band--black section-y">
          <Container>
            <Reveal className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280] dark:text-[#a1a1aa]">
                Where it shows up
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
                {toHeadingCase("Four places a Shopify store feels slow")}
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]">
                Paste the URL that matches the complaint. A homepage score will not explain a product page that waits on its gallery.
              </p>
            </Reveal>
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {STORE_SURFACES.map((surface, index) => (
                <Reveal key={surface.label} delay={index * 70} className="h-full">
                  <article className={cn(interactiveCardSlide, "h-full")}>
                    <div className={cardGlowOrb} aria-hidden />
                    <div className="relative flex items-center justify-between gap-3">
                      <span className="icon-chip inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#c4f542] text-[#0a0a0a]">
                        <surface.Icon className="h-5 w-5" aria-hidden />
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b7280] dark:text-[#a1a1aa]">
                        {surface.label}
                      </span>
                    </div>
                    <h3 className="relative mt-5 text-lg font-semibold text-[#111111] dark:text-[#fafafa]">
                      {toHeadingCase(surface.title)}
                    </h3>
                    <p className="relative mt-2 text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]">
                      {surface.body}
                    </p>
                    <div className={cardAccentLine} aria-hidden />
                  </article>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>

        <section className="mkt-band--muted border-y border-[#e5e7eb]/60 bg-white section-y dark:border-[#333338]/60 dark:bg-[#171717]">
          <Container>
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280] dark:text-[#a1a1aa]">
                {factorsKicker}
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
                {toHeadingCase(content.factorsTitle)}
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]">{factorsSubtitle}</p>
            </Reveal>
            <div className="mx-auto mt-10 grid max-w-5xl gap-4 sm:grid-cols-2">
              {content.factors.map((factor, index) => (
                <Reveal key={factor.key} delay={index * 80} className="h-full">
                  <article className={cn(interactiveCardSlide, index % 2 === 1 && "hover:-rotate-[0.35deg]")}>
                    <div className={cardGlowOrb} aria-hidden />
                    <ToolFactorIcon set={content.factorSet} factor={factor.key} styleIndex={index} />
                    <h3 className="relative mt-5 text-lg font-semibold text-[#111111] dark:text-[#fafafa]">
                      {toHeadingCase(factor.title)}
                    </h3>
                    <p className="relative mt-2 text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]">
                      {factor.body}
                    </p>
                    <div className={cardAccentLine} aria-hidden />
                  </article>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>

        <section className="mkt-band--black section-y">
          <Container className="max-w-5xl">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280] dark:text-[#a1a1aa]">
                Playbook
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa] sm:text-3xl">
                {toHeadingCase(content.interpretTitle)}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-[#6b7280] dark:text-[#d4d4d8]">
                {content.interpretParagraphs[0]}
              </p>
            </Reveal>
            <ol className="mt-10 grid list-none gap-4 p-0 md:grid-cols-3">
              {workflow.map((item, index) => (
                <Reveal key={item.step} delay={index * 90} className="h-full">
                  <li className={interactiveCardSoft}>
                    <div className={cardGlowOrb} aria-hidden />
                    <div className="relative flex items-center justify-between gap-2">
                      <span className="icon-chip inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#c4f542] text-[#0a0a0a] transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3">
                        <item.Icon className="h-5 w-5" strokeWidth={2} aria-hidden />
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6b7280] dark:text-[#a1a1aa]">
                        Step {item.step}
                      </span>
                    </div>
                    <h3 className="relative mt-4 font-semibold text-[#111111] dark:text-[#fafafa]">
                      {toHeadingCase(item.title)}
                    </h3>
                    <p className="relative mt-2 text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]">
                      {item.body}
                    </p>
                    <div className={cardAccentLine} aria-hidden />
                  </li>
                </Reveal>
              ))}
            </ol>
            <Reveal delay={120}>
              <p className="mt-8 max-w-2xl text-sm leading-7 text-[#6b7280] dark:text-[#d4d4d8]">
                {content.interpretParagraphs[1]}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href={ROUTES.signup} size="md">
                  Create free account
                </Button>
                <Button href={secondaryHref} variant="secondary" size="md">
                  {secondaryLabel}
                </Button>
              </div>
            </Reveal>
          </Container>
        </section>

        <section className="mkt-band--muted border-t border-[#e5e7eb]/60 bg-white section-y dark:border-[#333338]/60 dark:bg-[#171717]" aria-labelledby={faqSectionId}>
          <Container className="max-w-3xl">
            <Reveal className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280] dark:text-[#a1a1aa]">
                Support
              </p>
              <h2 id={faqSectionId} className="mt-2 text-2xl font-semibold text-[#111111] dark:text-[#fafafa]">
                {toHeadingCase(content.faqTitle)}
              </h2>
              <p className="mt-2 text-sm text-[#6b7280] dark:text-[#d4d4d8]">{faqSubtitle}</p>
            </Reveal>
            <Reveal delay={80} className="mt-8">
              <FaqAccordion items={content.faqs} />
            </Reveal>
          </Container>
        </section>
      </div>

      <MarketingAuditCta title={content.ctaTitle} description={content.ctaBody} />
    </>
  );
}
