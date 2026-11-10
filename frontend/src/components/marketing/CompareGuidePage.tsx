import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { MarketingAuditCta } from "@/components/marketing/MarketingAuditCta";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { APP_NAME } from "@/constants/app";
import { ROUTES } from "@/constants/routes";
import type { CompareGuide } from "@/data/compareGuides";
import { COMPARE_GUIDE_LIST } from "@/data/compareGuides";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

type CompareGuidePageProps = {
  guide: CompareGuide;
};

export function CompareGuidePage({ guide }: CompareGuidePageProps) {
  const others = COMPARE_GUIDE_LIST.filter((item) => item.slug !== guide.slug);

  return (
    <>
      <section className="mkt-band--black hero-mesh hero-mesh-animated relative overflow-hidden section-y">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="hero-orb hero-orb-1" />
          <div className="hero-orb hero-orb-2" />
        </div>
        <Container className="relative z-10">
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280]">
              {guide.eyebrow}
            </p>
            <h1 className="home-title !mt-3 text-4xl sm:text-5xl">
              {toHeadingCase(guide.title)}
            </h1>
            <p className="home-lede mx-auto mt-4 max-w-2xl">{guide.intro}</p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button href={ROUTES.scanner} size="lg">
                Analyze a URL
              </Button>
              <Button href={ROUTES.compare} variant="secondary" size="lg">
                All comparisons
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="mkt-band--muted border-y border-[#e5e7eb] bg-white section-y dark:border-[#333338] dark:bg-[#171717]">
        <Container>
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280]">
              Side by side
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#111111] sm:text-3xl">
              {toHeadingCase(`How ${APP_NAME} differs from ${guide.competitor}`)}
            </h2>
            <p className="mt-3 text-[#6b7280]">{guide.summary}</p>
          </Reveal>

          <Reveal delay={80} className="mx-auto mt-10 max-w-4xl overflow-hidden rounded-[2px] border border-[#e5e7eb] dark:border-[#333338]">
            <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)] bg-[#f4f5f3] px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6b7280] dark:bg-[#141416] sm:px-5">
              <span>Capability</span>
              <span>{guide.competitor}</span>
              <span>{APP_NAME}</span>
            </div>
            <ul className="divide-y divide-[#e5e7eb] dark:divide-[#333338]">
              {guide.rows.map((row) => (
                <li
                  key={row.label}
                  className="grid grid-cols-1 gap-3 px-4 py-4 text-sm sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)] sm:gap-4 sm:px-5"
                >
                  <p className="font-semibold text-[#111111] dark:text-[#fafafa]">{row.label}</p>
                  <p className="text-[#6b7280] dark:text-[#a1a1aa]">{row.competitor}</p>
                  <p className="font-medium text-[#111111] dark:text-[#e4e4e7]">{row.analyzer}</p>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={120} className="mx-auto mt-8 max-w-4xl">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#6b7280]">
              Key differences
            </p>
            <ul className="mt-3 grid gap-3 sm:grid-cols-3">
              {guide.points.map((point) => (
                <li
                  key={point}
                  className="rounded-[2px] border border-[#e5e7eb] bg-white px-4 py-4 text-sm leading-6 text-[#111111] dark:border-[#333338] dark:bg-[#18181b] dark:text-[#e4e4e7]"
                >
                  <span className="mr-2 text-[#c4f542]" aria-hidden>
                    •
                  </span>
                  {point}
                </li>
              ))}
            </ul>
            <p className="mt-6 rounded-[2px] border border-[#e5e7eb] bg-[#f4f5f3] px-5 py-4 text-sm leading-6 text-[#6b7280] dark:border-[#333338] dark:bg-[#141416] dark:text-[#a1a1aa]">
              <span className="font-semibold text-[#111111] dark:text-[#fafafa]">Best for: </span>
              {guide.bestFor}
            </p>
          </Reveal>
        </Container>
      </section>

      <section className="section-y">
        <Container>
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7280]">
              More comparisons
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#111111]">
              {toHeadingCase("Explore other audit tool matchups")}
            </h2>
          </Reveal>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {others.map((item, index) => (
              <Reveal key={item.slug} delay={index * 80}>
                <Link
                  href={`${ROUTES.compare}/${item.slug}`}
                  className={cn(
                    "group flex h-full flex-col rounded-[2px] border border-[#e5e7eb] bg-white p-5",
                    "transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-[#d4d4d8]",
                    "dark:border-[#333338] dark:bg-[#18181b] dark:hover:border-[#3f3f46]",
                  )}
                >
                  <h3 className="font-semibold text-[#111111] dark:text-[#fafafa]">
                    {toHeadingCase(item.title)}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-[#6b7280] dark:text-[#a1a1aa]">
                    {item.summary}
                  </p>
                  <p className="mt-4 text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
                    Read comparison →
                  </p>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <MarketingAuditCta title={guide.ctaTitle} description={guide.ctaBody} />
    </>
  );
}
