"use client";

import { Container } from "@/components/layout/Container";
import { cardAccentLine, interactiveCardStat } from "@/components/marketing/marketingCardStyles";
import { Reveal } from "@/components/motion/Reveal";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const stats = [
  { value: "5", label: "Scored categories", hint: "Search, performance, accessibility, UI/UX, security" },
  { value: "6", label: "Diagnostic modules", hint: "Includes code quality and technical checks" },
  { value: "100%", label: "Free to start", hint: "Complete reports without a credit card" },
  { value: "Auto", label: "Audit pipeline", hint: "From URL to saved report in your account" },
] as const;

export function HomeStatsSection() {
  return (
    <section className="home-band--muted section-y">
      <Container>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((item, index) => (
            <Reveal key={item.label} delay={index * 80} variant="scale" className="h-full">
              <article className={interactiveCardStat}>
                <p className="text-3xl font-semibold text-[#111111] transition-transform duration-500 group-hover:scale-110">
                  {item.value}
                </p>
                <p className="mt-2 font-medium text-[#111111]">{toHeadingCase(item.label)}</p>
                <p className="mt-1 text-sm text-[#6b7280]">{item.hint}</p>
                <div className={cn(cardAccentLine, "mx-auto mt-4")} aria-hidden />
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

const cnAccentLine = `${cardAccentLine} mx-auto mt-4 max-w-[4rem] group-hover:w-full`;