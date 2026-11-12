"use client";

import { useMemo } from "react";
import {
  FileSearch,
  GitBranch,
  Layers3,
  ListChecks,
} from "lucide-react";

import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { AUDIT_CATEGORY_PREVIEWS } from "@/data/auditCategories";
import {
  CHECKLIST_GROUPS,
  CHECKLIST_POINTS,
  CHECKLIST_TOTAL_POINTS,
  type ChecklistGroup,
} from "@/constants/shopifyChecklist";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const GROUP_HEX: Record<ChecklistGroup, string> = {
  sale_urgency: "#dc2626",
  stock_pressure: "#ea580c",
  buy_bar: "#f59e0b",
  social_proof: "#2563eb",
  brand_trust: "#1d4ed8",
  product_clarity: "#84cc16",
  product_education: "#65a30d",
  discovery: "#0f766e",
  checkout_ease: "#637a1c",
};

const PAGE_TYPES = [
  { key: "home", label: "Home", share: 40, color: "#2563eb" },
  { key: "product", label: "Product", share: 35, color: "#c4f542" },
  { key: "cart", label: "Cart", share: 25, color: "#f59e0b" },
] as const;

const PIPELINE = [
  { key: "url", label: "Submit URL", detail: "Public storefront", pct: 100, color: "#c4f542" },
  { key: "crawl", label: "Crawl pages", detail: "Home · PDP · Cart", pct: 78, color: "#84cc16" },
  { key: "detect", label: "Detect checklist", detail: "Checklist detectors", pct: 55, color: "#2563eb" },
  { key: "score", label: "Score & report", detail: "0–100 + fixes", pct: 32, color: "#6366f1" },
] as const;

const CARD = cn(
  "relative flex h-full flex-col overflow-hidden rounded-[5px]",
  "border border-[#e8ebe4] bg-white p-5",
  "shadow-[0_1px_0_rgba(17,17,17,0.04),0_10px_28px_rgba(17,17,17,0.05)]",
  "dark:border-[#333338] dark:bg-[#171717]",
  "dark:shadow-[0_12px_32px_rgba(0,0,0,0.4)]",
);

function groupStats() {
  return CHECKLIST_GROUPS.map((key) => {
    const points = CHECKLIST_POINTS.filter((p) => p.group === key);
    const count = points.length;
    const preview = AUDIT_CATEGORY_PREVIEWS.find((p) => p.key === key);
    const weightPct =
      CHECKLIST_TOTAL_POINTS > 0
        ? Math.round((count / CHECKLIST_TOTAL_POINTS) * 100)
        : 0;
    return {
      key,
      label: preview?.label ?? key,
      count,
      weightPct,
      color: GROUP_HEX[key],
    };
  });
}

function WeightDonut({
  slices,
}: {
  slices: { key: string; label: string; weightPct: number; count: number; color: string }[];
}) {
  const total = slices.reduce((sum, s) => sum + s.count, 0);
  const size = 168;
  const r = 62;
  const stroke = 24;
  const c = 2 * Math.PI * r;
  let offset = 0;

  if (total <= 0) {
    return (
      <div className="flex h-[168px] items-center justify-center text-sm text-[#6b7280]">
        Checklist unavailable
      </div>
    );
  }

  return (
    <div className="relative mx-auto h-[168px] w-[168px] shrink-0">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#f0f1ef"
          strokeWidth={stroke}
          className="dark:stroke-[#27272a]"
        />
        {slices.map((slice) => {
          const len = (slice.count / total) * c;
          const node = (
            <circle
              key={slice.key}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={slice.color}
              strokeWidth={stroke}
              strokeDasharray={`${len} ${c}`}
              strokeDashoffset={-offset}
            />
          );
          offset += len;
          return node;
        })}
      </svg>
      <div className="pointer-events-none absolute inset-[28%] flex flex-col items-center justify-center rounded-full bg-white dark:bg-[#171717]">
        <span className="text-2xl font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
          4
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#9ca3af]">
          Groups
        </span>
      </div>
    </div>
  );
}

function PageTypeDonut() {
  const size = 168;
  const r = 62;
  const stroke = 24;
  const c = 2 * Math.PI * r;
  let offset = 0;
  const total = PAGE_TYPES.reduce((sum, p) => sum + p.share, 0);

  return (
    <div className="relative mx-auto h-[168px] w-[168px] shrink-0">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#f0f1ef"
          strokeWidth={stroke}
          className="dark:stroke-[#27272a]"
        />
        {PAGE_TYPES.map((page) => {
          const len = (page.share / total) * c;
          const node = (
            <circle
              key={page.key}
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={page.color}
              strokeWidth={stroke}
              strokeDasharray={`${len} ${c}`}
              strokeDashoffset={-offset}
            />
          );
          offset += len;
          return node;
        })}
      </svg>
      <div className="pointer-events-none absolute inset-[28%] flex flex-col items-center justify-center rounded-full bg-white dark:bg-[#171717]">
        <span className="text-2xl font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
          3
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#9ca3af]">
          Templates
        </span>
      </div>
    </div>
  );
}

function CardHeader({
  icon: Icon,
  title,
  subtitle,
  iconClass,
}: {
  icon: typeof ListChecks;
  title: string;
  subtitle: string;
  iconClass: string;
}) {
  return (
    <header className="mb-4 flex items-start gap-3">
      <span
        className={cn(
          "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[5px] border",
          iconClass,
        )}
      >
        <Icon className="h-[18px] w-[18px]" {...lucideDefaults} />
      </span>
      <div className="min-w-0 pt-0.5">
        <h3 className="text-[15px] font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
          {toHeadingCase(title)}
        </h3>
        <p className="mt-0.5 text-[12px] leading-5 text-[#6b7280] dark:text-[#a1a1aa]">{subtitle}</p>
      </div>
    </header>
  );
}

export function ScannerChartsSection() {
  const groups = useMemo(() => groupStats(), []);
  const maxPoints = Math.max(1, ...groups.map((g) => g.count));

  return (
    <section className="mt-5 dash-in" aria-label="Scanner checklist charts">
      <div className="mb-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b7280] dark:text-[#a1a1aa]">
          Before you scan
        </p>
        <h2 className="mt-1 text-lg font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
          {toHeadingCase("What this scanner checks")}
        </h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:gap-5">
        {/* 1 — Checklist weight by group */}
        <article className={cn(CARD, "dash-in dash-d1")}>
          <CardHeader
            icon={ListChecks}
            title="Checklist weight by group"
            subtitle="Share of the full conversion checklist each group carries."
            iconClass="border-[#d9f99d] bg-[#eef6c4] text-[#3f6212] dark:border-[rgba(196,245,66,0.28)] dark:bg-[rgba(196,245,66,0.12)] dark:text-[#c4f542]"
          />
          <div className="grid flex-1 items-center gap-5 sm:grid-cols-[auto_1fr]">
            <WeightDonut slices={groups} />
            <ul className="min-w-0 divide-y divide-[#eef0ea] dark:divide-[#2a2a2a]">
              {groups.map((group) => (
                <li
                  key={group.key}
                  className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: group.color }}
                      aria-hidden
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-[#111111] dark:text-[#f4f4f5]">
                        {toHeadingCase(group.label)}
                      </p>
                      <p className="text-[11px] text-[#6b7280] dark:text-[#a1a1aa]">
                        {group.count} checklist points
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-[13px] font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
                    {group.weightPct}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </article>

        {/* 2 — Points per group bars */}
        <article className={cn(CARD, "dash-in dash-d2")}>
          <CardHeader
            icon={Layers3}
            title="Points per group"
            subtitle="How many detectors run in Urgency, Trust, PDP, and Cart."
            iconClass="border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8] dark:border-[rgba(37,99,235,0.3)] dark:bg-[rgba(37,99,235,0.12)] dark:text-[#93c5fd]"
          />
          <ul className="mt-1 flex flex-1 flex-col justify-center gap-3.5">
            {groups.map((group, index) => (
              <li key={group.key} className={cn("dash-in", `dash-d${index + 1}`)}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-[12px]">
                  <span className="font-semibold text-[#111111] dark:text-[#f4f4f5]">
                    {toHeadingCase(group.label)}
                  </span>
                  <span className="tabular-nums font-semibold text-[#6b7280] dark:text-[#a1a1aa]">
                    {group.count} pts
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-[5px] bg-[#f0f1ef] dark:bg-[#27272a]">
                  <div
                    className="h-full rounded-[5px] transition-[width] duration-500"
                    style={{
                      width: `${Math.max(10, (group.count / maxPoints) * 100)}%`,
                      backgroundColor: group.color,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </article>

        {/* 3 — Scan pipeline */}
        <article className={cn(CARD, "dash-in dash-d3")}>
          <CardHeader
            icon={GitBranch}
            title="Scan pipeline stages"
            subtitle="How a run moves from URL submit to a scored report."
            iconClass="border-[#ddd6fe] bg-[#f5f3ff] text-[#5b21b6] dark:border-[rgba(99,102,241,0.3)] dark:bg-[rgba(99,102,241,0.12)] dark:text-[#c4b5fd]"
          />
          <ul className="mt-1 flex flex-1 flex-col justify-center gap-3">
            {PIPELINE.map((step, index) => (
              <li key={step.key} className={cn("dash-in", `dash-d${index + 1}`)}>
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] text-[11px] font-bold text-[#0a0a0a]"
                      style={{ backgroundColor: step.color }}
                    >
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#111111] dark:text-[#f4f4f5]">
                        {toHeadingCase(step.label)}
                      </p>
                      <p className="text-[11px] text-[#6b7280] dark:text-[#a1a1aa]">{step.detail}</p>
                    </div>
                  </div>
                </div>
                <div className="h-2 overflow-hidden rounded-[5px] bg-[#f0f1ef] dark:bg-[#27272a]">
                  <div
                    className="h-full rounded-[5px]"
                    style={{ width: `${step.pct}%`, backgroundColor: step.color }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </article>

        {/* 4 — Page types covered */}
        <article className={cn(CARD, "dash-in dash-d4")}>
          <CardHeader
            icon={FileSearch}
            title="Page types covered"
            subtitle="Templates the crawler prioritizes on a public storefront."
            iconClass="border-[#fed7aa] bg-[#fff7ed] text-[#9a3412] dark:border-[rgba(245,158,11,0.3)] dark:bg-[rgba(245,158,11,0.12)] dark:text-[#fcd34d]"
          />
          <div className="grid flex-1 items-center gap-5 sm:grid-cols-[auto_1fr]">
            <PageTypeDonut />
            <ul className="min-w-0 divide-y divide-[#eef0ea] dark:divide-[#2a2a2a]">
              {PAGE_TYPES.map((page) => (
                <li
                  key={page.key}
                  className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: page.color }}
                      aria-hidden
                    />
                    <p className="text-[13px] font-semibold text-[#111111] dark:text-[#f4f4f5]">
                      {toHeadingCase(page.label)}
                    </p>
                  </div>
                  <span className="shrink-0 text-[13px] font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
                    {page.share}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </article>
      </div>
    </section>
  );
}
