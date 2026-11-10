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
    href: ROUTES.compareLighthouse,
    title: "SignalCart vs Google Lighthouse",
    body: "Lighthouse profiles one page in Chrome. SignalCart scores urgency, trust, product page, and cart.",
  },
  {
    href: ROUTES.compareWave,
    title: "SignalCart vs WebAIM WAVE",
    body: "WAVE flags contrast and structure. SignalCart turns the public storefront into a ranked checklist.",
  },
];

export function HomeCompareTeasers() {
  return (
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      {teasers.map((item) => (
        <Link key={item.title} href={item.href} className={interactiveCardLink}>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-semibold text-[#111111]">{toHeadingCase(item.title)}</h3>
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e5e7eb] bg-[#f4f5f3] text-[#6b7280] transition-all duration-300 group-hover:border-[#111111] group-hover:bg-[#111111] group-hover:text-white dark:border-[#3f3f46] dark:group-hover:border-[#e4e4e7] dark:group-hover:bg-[#e4e4e7] dark:group-hover:text-[#0a0a0a]">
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
