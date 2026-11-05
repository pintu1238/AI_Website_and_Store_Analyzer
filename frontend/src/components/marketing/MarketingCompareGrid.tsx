"use client";

import { Scale } from "lucide-react";
import Link from "next/link";

import {
  cardAccentLine,
  cardGlowOrb,
  interactiveCardInset,
} from "@/components/marketing/marketingCardStyles";
import { Reveal } from "@/components/motion/Reveal";
import { ROUTES } from "@/constants/routes";
import { COMPARE_GUIDE_LIST } from "@/data/compareGuides";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

export function MarketingCompareGrid() {
  return (
    <div className="mt-12 grid gap-4 lg:grid-cols-3">
      {COMPARE_GUIDE_LIST.map((item, index) => (
        <Reveal key={item.slug} delay={index * 90} className="h-full">
          <Link
            href={`${ROUTES.compare}/${item.slug}`}
            className={cn(interactiveCardInset, "block h-full")}
          >
            <div className={cardGlowOrb} aria-hidden />
            <span className="icon-chip relative inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#c4f542] text-[#0a0a0a] transition-transform duration-500 group-hover:scale-110">
              <Scale className="h-5 w-5" strokeWidth={2} aria-hidden />
            </span>
            <h2 className="relative mt-4 text-lg font-semibold text-[#111111]">
              {toHeadingCase(item.title)}
            </h2>
            <p className="relative mt-3 text-sm leading-6 text-[#6b7280]">{item.summary}</p>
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
            <p className="relative mt-5 text-sm font-semibold text-[#111111]">
              Read full comparison →
            </p>
            <div className={cardAccentLine} aria-hidden />
          </Link>
        </Reveal>
      ))}
    </div>
  );
}
