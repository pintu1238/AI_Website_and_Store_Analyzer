"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { ROUTES } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";
import {
  cardAccentLine,
  interactiveCardLink,
} from "@/components/marketing/marketingCardStyles";

const teasers = [
  {
    href: ROUTES.compare,
    title: "Analyzer vs Google Lighthouse",
    body: "Compare DevTools lab audits with a unified 5-pillar analysis and ranked fixes.",
  },
  {
    href: ROUTES.compare,
    title: "Analyzer vs WebAIM WAVE",
    body: "Compare visual overlays with automated accessibility checks plus search visibility and speed.",
  },
];

export function HomeCompareTeasers() {
  return (
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      {teasers.map((item) => (
        <Link key={item.title} href={item.href} className={interactiveCardLink}>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-semibold text-[#111111]">{toHeadingCase(item.title)}</h3>
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e5e7eb] bg-[#f4f5f3] text-[#6b7280] transition-all duration-300 group-hover:border-[#c4f542]/40 group-hover:bg-[#c4f542] group-hover:text-[#111111]">
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
          <p className="mt-2 text-sm text-[#6b7280]">{item.body}</p>
          <div className={cardAccentLine} aria-hidden />
        </Link>
      ))}
    </div>
  );
}