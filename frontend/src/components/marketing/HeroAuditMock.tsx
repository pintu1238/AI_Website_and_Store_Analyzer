"use client";

import type { CSSProperties } from "react";

import { useRevealOnScroll } from "@/components/motion/Reveal";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const rows = [
  {
    label: "Search Score",
    value: 72,
    bar: "bg-[#a3e635]",
    track: "bg-[#ecfccb]",
    labelClass: "text-[#3f6212]",
    scoreClass: "text-[#3f6212]",
  },
  {
    label: "Performance",
    value: 85,
    bar: "bg-[#2563eb]",
    track: "bg-[#dbeafe]",
    labelClass: "text-[#1d4ed8]",
    scoreClass: "text-[#1e40af]",
  },
  {
    label: "Accessibility",
    value: 58,
    bar: "bg-[#f97316]",
    track: "bg-[#ffedd5]",
    labelClass: "text-[#c2410c]",
    scoreClass: "text-[#9a3412]",
  },
  {
    label: "UI/UX",
    value: 91,
    bar: "bg-[#111111]",
    track: "bg-[#e5e7eb]",
    labelClass: "text-[#111111]",
    scoreClass: "text-[#111111]",
  },
] as const;

const issues = [
  { title: "Missing meta description on 4 pages", tag: "Search" },
  { title: "Images missing width/height attributes", tag: "Performance" },
  { title: "Low contrast ratio on navigation links", tag: "Accessibility" },
  { title: "Mobile viewport correctly configured", tag: "UI/UX" },
];

const RING_CIRC = 239;
const RING_FILLED = 181;

export function HeroAuditMock() {
  const { ref, visible } = useRevealOnScroll();

  return (
    <div
      ref={ref}
      className="relative mx-auto mt-10 w-full max-w-3xl px-1 sm:mt-16 sm:px-0 [perspective:1200px]"
    >
      <div className="pointer-events-none absolute -left-10 top-8 h-40 w-40 rounded-full bg-[#c4f542] blur-3xl hero-orb-drift" />
      <div
        className="pointer-events-none absolute -right-8 bottom-4 h-44 w-44 rounded-full bg-[#c4f542]/15 blur-3xl hero-orb-drift-reverse"
        aria-hidden
      />

      <div
        className={cn(
          "report-mock-card relative overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white p-4 sm:rounded-[1.75rem] sm:p-6",
          visible && "report-mock-card--in",
        )}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b7280]">
              {toHeadingCase("Sample report")}
            </p>
            <p className="mt-1 break-all text-sm font-semibold text-[#111111] sm:break-normal">
              example-store.com
            </p>
          </div>
          <span className="inline-flex w-fit max-w-full shrink-0 self-start rounded-full bg-[#c4f542] px-3 py-1 text-[11px] font-semibold leading-snug text-[#111111] sm:self-auto sm:text-xs">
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
                  <span className={cn("font-medium", row.labelClass)}>
                    {toHeadingCase(row.label)}
                  </span>
                  <span className={cn("font-semibold tabular-nums", row.scoreClass)}>
                    {row.value}/100
                  </span>
                </div>
                <div className={cn("h-2 overflow-hidden rounded-full", row.track)}>
                  <div
                    className={cn("h-full rounded-full", row.bar, visible && "report-bar-fill")}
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

        <div className="mt-5 rounded-2xl bg-[#f4f5f3] p-3.5 sm:p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#6b7280]">
            {toHeadingCase("Top issues found")}
          </p>
          <ul className="mt-3 space-y-3 sm:space-y-2">
            {issues.map((issue, index) => (
              <li
                key={issue.title}
                className={cn(
                  "flex flex-col gap-1.5 rounded-xl bg-white/60 p-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:bg-transparent sm:p-0",
                  visible && "report-issue-in",
                )}
                style={{ animationDelay: `${400 + index * 70}ms` }}
              >
                <span className="min-w-0 text-left text-[13px] font-medium leading-snug text-[#111111] sm:text-sm">
                  {issue.title}
                </span>
                <span className="w-fit shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#111111] shadow-sm sm:shadow-none">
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
