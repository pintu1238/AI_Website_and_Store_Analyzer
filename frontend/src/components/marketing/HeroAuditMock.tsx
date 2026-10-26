"use client";

import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";
import { useRevealOnScroll } from "@/components/motion/Reveal";

const rows = [
  { label: "Search score", value: 72, tone: "bg-[#505b3b]" },
  { label: "Performance", value: 85, tone: "bg-[#505b3b]" },
  { label: "Accessibility", value: 58, tone: "bg-[#d97706]" },
  { label: "UI/UX", value: 91, tone: "bg-[#505b3b]" },
];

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
    <div ref={ref} className="relative mx-auto mt-16 max-w-3xl [perspective:1200px]">
      <div className="pointer-events-none absolute -left-10 top-8 h-40 w-40 rounded-full bg-[#505b3b] blur-3xl hero-orb-drift" />
      <div
        className="pointer-events-none absolute -right-8 bottom-4 h-44 w-44 rounded-full bg-[#505b3b]/15 blur-3xl hero-orb-drift-reverse"
        aria-hidden
      />

      <div
        className={cn(
          "report-mock-card relative overflow-hidden rounded-[1.6rem] border border-[#1b211814] bg-white p-5 shadow-[0_40px_80px_rgba(27,33,24,0.12)] sm:p-6",
          visible && "report-mock-card--in",
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#687064]">
              Sample report
            </p>
            <p className="mt-1 text-sm font-semibold text-[#1b2118]">example-store.com</p>
          </div>
          <span className="rounded-full bg-[#505b3b] px-3 py-1 text-xs font-semibold text-[#f7f9f4]">
            Overall health 76/100
          </span>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-[140px_1fr]">
          <div className="flex flex-col items-center justify-center rounded-2xl bg-[#f7f9f4] p-4">
            <div className="relative h-24 w-24">
              <svg viewBox="0 0 96 96" className="-rotate-90">
                <circle cx="48" cy="48" r="38" fill="none" stroke="#eef2e6" strokeWidth="10" />
                <circle
                  cx="48"
                  cy="48"
                  r="38"
                  fill="none"
                  stroke="#505b3b"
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
                  "absolute inset-0 flex items-center justify-center text-xl font-semibold text-[#1b2118]",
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
                  <span className="text-[#687064]">{row.label}</span>
                  <span className="font-medium tabular-nums text-[#1b2118]">{row.value}/100</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#f7f9f4]">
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

        <div className="mt-5 rounded-2xl bg-[#f7f9f4] p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#687064]">Top issues found</p>
          <ul className="mt-3 space-y-2">
            {issues.map((issue, index) => (
              <li
                key={issue.title}
                className={cn(
                  "flex items-center justify-between gap-3 text-sm",
                  visible && "report-issue-in",
                )}
                style={{ animationDelay: `${400 + index * 70}ms` }}
              >
                <span className="text-[#1b2118]">{issue.title}</span>
                <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-[#1b2118]">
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