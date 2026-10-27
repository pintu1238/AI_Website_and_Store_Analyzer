import Link from "next/link";
import { ArrowUpRight, Sparkles, TrendingDown, TrendingUp } from "lucide-react";

import type { Audit } from "@/api/audits";
import { auditOpenPath } from "@/api/audits";
import { HealthRing } from "@/components/dashboard/HealthRing";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { relativeTime } from "@/lib/time";
import { cn } from "@/lib/utils";

type DashboardHeroScoreProps = {
  ready: boolean;
  latest: Audit | undefined;
  latestScore: number | null;
  scoreDelta: number | null;
};

function scoreLabel(value: number | null) {
  if (value == null) return "Awaiting scan";
  if (value >= 80) return "Strong";
  if (value >= 50) return "Needs work";
  return "Critical";
}

function scoreLabelTone(value: number | null) {
  if (value == null) return "bg-[#f4f5f3] text-[#6b7280]";
  if (value >= 80) return "bg-[#c4f542] text-[#111111]";
  if (value >= 50) return "bg-[#fff7ed] text-[#9a3412]";
  return "bg-[#fef2f2] text-[#b91c1c]";
}

export function DashboardHeroScore({
  ready,
  latest,
  latestScore,
  scoreDelta,
}: DashboardHeroScoreProps) {
  const domain = latest?.website?.display_name ?? latest?.website?.domain;
  const reportHref = latest ? auditOpenPath(latest) : null;
  const scannedAt = latest?.finished_at ?? latest?.created_at ?? null;

  return (
    <aside
      className={cn(
        "group relative w-full max-w-[19.5rem] overflow-hidden rounded-[1.75rem]",
        "border border-[#e5e7eb] bg-[#111111] p-5 shadow-[0_28px_60px_rgba(17,17,17,0.18)]",
        "transition-[transform,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_36px_70px_rgba(17,17,17,0.22)]",
      )}
    >
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#c4f542]/25 blur-3xl transition-transform duration-700 group-hover:scale-110"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-16 -left-8 h-32 w-32 rounded-full bg-[#c4f542]/10 blur-2xl"
        aria-hidden
      />

      <div className="relative flex items-start justify-between gap-2">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#c8d4b8]">
            <Sparkles className="h-3 w-3 text-[#c4f542]" {...lucideDefaults} />
            Latest audit
          </p>
          <p className="mt-2 text-sm font-semibold text-white">
            {ready && domain ? domain : "Workspace snapshot"}
          </p>
        </div>
        {latest?.status ? (
          <StatusBadge status={latest.status} className="shrink-0 border-white/10 bg-white/10 text-white" />
        ) : null}
      </div>

      <div className="relative mt-5 flex justify-center rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-5 backdrop-blur-sm">
        {scoreDelta != null && scoreDelta !== 0 && (
          <span
            className={cn(
              "absolute right-3 top-3 inline-flex items-center gap-0.5 rounded-full px-2 py-1 text-[10px] font-bold tabular-nums",
              scoreDelta > 0 ? "bg-[#c4f542] text-[#111111]" : "bg-[#fef2f2] text-[#b91c1c]",
            )}
          >
            {scoreDelta > 0 ? (
              <TrendingUp className="h-3 w-3" {...lucideDefaults} />
            ) : (
              <TrendingDown className="h-3 w-3" {...lucideDefaults} />
            )}
            {scoreDelta > 0 ? "+" : ""}
            {scoreDelta}
          </span>
        )}
        <HealthRing value={ready ? latestScore : null} size={156} label={latest ? "Latest" : "Ready"} />
      </div>

      <div className="relative mt-4 flex items-center justify-between gap-2">
        <span
          className={cn(
            "inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide",
            scoreLabelTone(latestScore),
          )}
        >
          {scoreLabel(latestScore)}
        </span>
        <span className="text-[11px] text-white/50">
          {scannedAt ? relativeTime(scannedAt) : ready ? "No runs yet" : "Loading…"}
        </span>
      </div>

      {scoreDelta != null && scoreDelta !== 0 && (
        <p className="relative mt-2 text-center text-[10px] font-medium text-white/45">
          vs previous scan on this store
        </p>
      )}

      <div className="relative mt-4 border-t border-white/10 pt-4">
        {reportHref ? (
          <Link
            href={reportHref}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#c4f542] px-4 py-2.5 text-sm font-semibold text-[#111111] transition hover:bg-[#b0e030]"
          >
            View full report
            <ArrowUpRight className="h-4 w-4" {...lucideDefaults} />
          </Link>
        ) : (
          <p className="text-center text-xs leading-relaxed text-white/55">
            Run the checklist on the left — your latest score and domain will appear here.
          </p>
        )}
      </div>
    </aside>
  );
}