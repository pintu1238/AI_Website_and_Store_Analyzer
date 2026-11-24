"use client";

import { useState } from "react";

import { APP_NAME } from "@/constants/app";
import { formatAuditNarrative } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

type Audience = "founder" | "developer";

const COPY: Record<
  Audience,
  { title: string; lead: string; specialist: string; analyzer: string }
> = {
  founder: {
    title: "What each tool answers for the business",
    lead: "Speed, accessibility, and the full site story are different questions. Use the specialist where it shines — then run one audit when you need a single prioritized list.",
    specialist: `${APP_NAME} does not replace Lighthouse, PageSpeed, or WAVE. Keep them for the job they were built for: tuning load time, checking contrast on a page, or running a lab profile in Chrome.`,
    analyzer: `Use ${APP_NAME} when the question is “what should we fix first on this public site?” One scan surfaces search visibility, performance, accessibility, and UX signals — with next steps you can share without exporting four tabs.`,
  },
  developer: {
    title: "Workflow and handoff",
    lead: "Specialist tools stay in their lane. The audit engine composes pillars, scores them, and stores history so regressions are obvious after deploy.",
    specialist:
      "Lighthouse → DevTools lab categories. PSI → field CWV + opportunities. WAVE → structural and contrast review while browsing. None of them persist a multi-pillar workspace or rank cross-category fixes.",
    analyzer: `Paste a URL → pipeline fetch → category scores + issue list → dashboard history. Pair specialist runs with ${APP_NAME} when you need one report for PM, design, and engineering on the same URL.`,
  },
};

export function CompareAudienceSection() {
  const [audience, setAudience] = useState<Audience>("founder");
  const content = COPY[audience];

  return (
    <div className="mx-auto mt-10 max-w-3xl">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {(
          [
            { id: "founder" as const, label: "Founder / marketing" },
            { id: "developer" as const, label: "Developer" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setAudience(tab.id)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm font-semibold transition-[background-color,border-color,color,box-shadow] duration-300",
              audience === tab.id
                ? "border-[#c4f542] bg-[#eef6c4] text-[#111111] shadow-[0_6px_18px_rgba(196,245,66,0.2)] dark:bg-[#1c2218] dark:text-[#c4f542]"
                : "border-[#e5e7eb] bg-white text-[#6b7280] hover:border-[#d4d4d8] dark:border-[#333338] dark:bg-[#141416] dark:text-[#a1a1aa] dark:hover:border-[#3f3f46]",
            )}
          >
            {formatAuditNarrative(tab.label)}
          </button>
        ))}
      </div>

      <article
        className={cn(
          "home-surface mt-6 overflow-hidden rounded-[1.5rem] border border-[#e5e7eb] bg-white p-6 sm:p-8",
          "transition-[border-color,box-shadow] duration-500",
          "hover:border-[rgba(196,245,66,0.3)] hover:shadow-[0_20px_44px_rgba(17,17,17,0.06)]",
          "dark:border-[#333338] dark:bg-[#1c1c1c] dark:hover:border-[rgba(196,245,66,0.28)]",
        )}
      >
        <h2 className="text-xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
          {formatAuditNarrative(content.title)}
        </h2>
        <p className="mt-3 text-sm leading-7 text-[#6b7280] dark:text-[#d4d4d8]">{content.lead}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div
            className={cn(
              "rounded-xl border border-[#e5e7eb] bg-[#f4f5f3] p-4 transition-colors duration-300",
              "dark:border-[#333338] dark:bg-[#141416]",
            )}
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#6b7280] dark:text-[#a1a1aa]">
              {formatAuditNarrative("Keep the specialist")}
            </p>
            <p className="mt-2 text-sm leading-6 text-[#111111] dark:text-[#e4e4e7]">{content.specialist}</p>
          </div>
          <div
            className={cn(
              "rounded-xl border border-[rgba(196,245,66,0.45)] bg-[#fafdf2] p-4 transition-colors duration-300",
              "dark:border-[rgba(196,245,66,0.35)] dark:bg-[#1a1c14]",
            )}
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#3f6212] dark:text-[#c4f542]">
              {formatAuditNarrative(`When to use ${APP_NAME}`)}
            </p>
            <p className="mt-2 text-sm leading-6 text-[#111111] dark:text-[#e4e4e7]">{content.analyzer}</p>
          </div>
        </div>
      </article>
    </div>
  );
}