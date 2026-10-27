"use client";

import type { CSSProperties } from "react";

import { useRevealOnScroll } from "@/components/motion/Reveal";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const rows = [
  { label: "Search Score", value: 72, tone: "bg-[#c4f542]" },
  { label: "Performance", value: 85, tone: "bg-[#c4f542]" },
  { label: "Accessibility", value: 58, tone: "bg-[#f59e0b]" },
  { label: "UI/UX", value: 91, tone: "bg-[#c4f542]" },
];

const issues = [
  {
    title: "Missing meta description on 4 pages",
    tag: "Search",
    rowClass: "border-[#c4f542]/45 bg-[#eef6c4]",
    titleClass: "text-[#1a2e05]",
    tagClass: "bg-[#c4f542] text-[#111111]",
  },
  {
    title: "Images missing width/height attributes",
    tag: "Performance",
    rowClass: "border-[#93c5fd]/55 bg-[#eff6ff]",
    titleClass: "text-[#1e3a8a]",
    tagClass: "bg-[#2563eb] text-white",
  },
  {
    title: "Low contrast ratio on navigation links",
    tag: "Accessibility",
    rowClass: "border-[#fdba74]/55 bg-[#fff7ed]",
    titleClass: "text-[#9a3412]",
    tagClass: "bg-[#f97316] text-white",
  },
  {
    title: "Mobile viewport correctly configured",
    tag: "UI/UX",
    rowClass: "border-[#111111]/15 bg-white",
    titleClass: "text-[#111111]",
    tagClass: "bg-[#111111] text-[#c4f542]",
  },
] as const;

const RING_CIRC = 239;
const RING_FILLED = 181;

export function HeroAuditMock() {
  const { ref, visible } = useRevealOnScroll();

  return (
    <div ref={ref} className="relative mx-auto mt-16 max-w-3xl [perspective:1200px]">
      <div className="pointer-events-none absolute -left-10 top-8 h-40 w-40 rounded-full bg-[#c4f542] blur-3xl hero-orb-drift" />
      <div
        className="pointer-events-none absolute -right-8 bottom-4 h-44 w-44 rounded-full bg-[#c4f542]/15 blur-3xl hero-orb-drift-reverse"
        aria-hidden
      />

      <div
        className={cn(
          "report-mock-card relative overflow-hidden rounded-[1.75rem] border border-[#e5e7eb] bg-white p-5 sm:p-6",
          visible && "report-mock-card--in",
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b7280]">
              {toHeadingCase("Sample report")}
            </p>
            <p className="mt-1 text-sm font-semibold text-[#111111]">example-store.com</p>
          </div>
          <span className="rounded-full bg-[#c4f542] px-3 py-1 text-xs font-semibold text-[#111111]">
            {toHeadingCase("Overall health")} 76/100
          </span>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-[140px_1fr]">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#c4f542]/30 bg-[#eef6c4] p-4">
            <div className="relative h-24 w-24">
              <svg viewBox="0 0 96 96" className="-rotate-90">
                <circle cx="48" cy="48" r="38" fill="none" stroke="#f0f1ef" strokeWidth="10" />
                <circle
                  cx="48"
                  cy="48"
                  r="38"
                  fill="none"
                  stroke="#c4f542"
                  strokeWidth="10"
                  strokeLinecap="round"
                  className={cn(visible && "report-ring-progress")}
                  style={
                    {
                      "--ring-circ": String(RING_CIRC),
                      "--ring-offset": String(RING_CIRC - RING_FILLED),
                    } as CSSProperties
                  }
                />
              </svg>
              <div
                className={cn(
                  "absolute inset-0 flex items-center justify-center text-xl font-semibold text-[#111111]",
                  visible && "report-score-pop",
                )}
              >
                76
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {rows.map((row, index) => (
              <div
                key={row.label}
                className={cn(visible && "report-row-in")}
                style={{ animationDelay: `${120 + index * 90}ms` }}
              >
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-[#6b7280]">{toHeadingCase(row.label)}</span>
                  <span className="font-medium tabular-nums text-[#111111]">{row.value}/100</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#f4f5f3]">
                  <div
                    className={cn("h-full rounded-full", row.tone, visible && "report-bar-fill")}
                    style={
                      {
                        width: `${row.value}%`,
                        animationDelay: `${180 + index * 100}ms`,
                      } as CSSProperties
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 rounded-2xl bg-[#f4f5f3] p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#6b7280]">
            {toHeadingCase("Top issues found")}
          </p>
          <ul className="mt-3 space-y-2">
            {issues.map((issue, index) => (
              <li
                key={issue.title}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-sm shadow-sm",
                  issue.rowClass,
                  visible && "report-issue-in",
                )}
                style={{ animationDelay: `${400 + index * 70}ms` }}
              >
                <span className={cn("min-w-0 font-medium leading-snug", issue.titleClass)}>
                  {issue.title}
                </span>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold",
                    issue.tagClass,
                  )}
                >
                  {issue.tag}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
