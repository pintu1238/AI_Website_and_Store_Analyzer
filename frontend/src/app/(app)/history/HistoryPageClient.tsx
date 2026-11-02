"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { useAuth } from "@/hooks/useAuth";
import {
  ArrowUpRight,
  History,
  RefreshCw,
  RotateCw,
  Search,
  Sparkles,
  Store,
} from "lucide-react";

import { auditOpenPath, fetchAudits, type Audit } from "@/api/audits";
import { websiteDetailPath } from "@/api/websites";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { AppShell } from "@/components/layout/AppShell";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ROUTES } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | "completed" | "active" | "failed";
type SortKey = "newest" | "oldest" | "scoreHigh" | "scoreLow";

const ACTIVE = new Set(["pending", "queued", "running"]);

function formatWhen(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function auditDuration(audit: Audit): string | null {
  if (!audit.started_at || !audit.finished_at) return null;
  const ms = new Date(audit.finished_at).getTime() - new Date(audit.started_at).getTime();
  if (ms < 0 || !Number.isFinite(ms)) return null;
  const min = Math.round(ms / 60_000);
  if (min < 1) return "< 1 min";
  return `${min} min`;
}

function openLabel(status: string) {
  if (status === "completed") return toHeadingCase("Open report");
  if (status === "failed") return toHeadingCase("View details");
  return toHeadingCase("View progress");
}

export default function HistoryPageClient() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [items, setItems] = useState<Audit[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("newest");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAudits();
      setItems(data.items);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load history");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    void load();
  }, [load, authLoading, isAuthenticated]);

  const stats = useMemo(() => {
    const completed = items.filter((a) => a.status === "completed");
    const scores = completed
      .map((a) => a.overall_score)
      .filter((s): s is number => typeof s === "number");
    const avg =
      scores.length > 0
        ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10
        : null;
    return {
      total: items.length,
      completed: completed.length,
      active: items.filter((a) => ACTIVE.has(a.status)).length,
      failed: items.filter((a) => a.status === "failed").length,
      avgScore: avg,
    };
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = [...items];

    if (statusFilter === "completed") list = list.filter((a) => a.status === "completed");
    else if (statusFilter === "active") list = list.filter((a) => ACTIVE.has(a.status));
    else if (statusFilter === "failed") list = list.filter((a) => a.status === "failed");

    if (q) {
      list = list.filter((a) => {
        const name = (a.website?.display_name ?? "").toLowerCase();
        const domain = (a.website?.domain ?? "").toLowerCase();
        const url = (a.website?.url ?? "").toLowerCase();
        return name.includes(q) || domain.includes(q) || url.includes(q);
      });
    }

    list.sort((a, b) => {
      if (sortKey === "oldest") return Date.parse(a.created_at) - Date.parse(b.created_at);
      if (sortKey === "scoreHigh") {
        const sa = a.overall_score ?? -1;
        const sb = b.overall_score ?? -1;
        return sb - sa;
      }
      if (sortKey === "scoreLow") {
        const sa = a.overall_score ?? 999;
        const sb = b.overall_score ?? 999;
        return sa - sb;
      }
      return Date.parse(b.created_at) - Date.parse(a.created_at);
    });

    return list;
  }, [items, search, statusFilter, sortKey]);

  const activeFiltered = useMemo(
    () => filtered.filter((a) => ACTIVE.has(a.status)),
    [filtered],
  );

  const showActiveSection = statusFilter === "all" && activeFiltered.length > 0;

  const mainList = useMemo(() => {
    if (showActiveSection) {
      return filtered.filter((a) => !ACTIVE.has(a.status));
    }
    return filtered;
  }, [filtered, showActiveSection]);

  return (
    <AppShell title="History" description="Previous audit runs and scores">
      <div className="history-motion contents">
      <section
        className="app-hero-dark dash-in px-4 py-6 sm:px-6 sm:py-8 md:px-10 md:py-10"
        data-motion-manual
      >
        <div className="app-hero-dark__orb -left-12 top-0 h-40 w-40 bg-[#c4f542]/16 sm:h-52 sm:w-52" aria-hidden />
        <div className="app-hero-dark__orb -right-10 bottom-0 h-36 w-36 bg-white/10 sm:h-44 sm:w-44" aria-hidden />
        <div className="relative">
          <div className="flex items-start gap-3 sm:gap-4">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#c4f542] text-[#111111] shadow-[0_10px_24px_rgba(0,0,0,0.35)] sm:h-14 sm:w-14 sm:rounded-2xl">
              <History className="h-6 w-6 sm:h-7 sm:w-7" {...lucideDefaults} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="inline-flex max-w-full flex-wrap items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#c8d4b8] sm:text-[11px] sm:tracking-[0.2em]">
                <Sparkles className="h-3 w-3 shrink-0 text-[#c4f542] sm:h-3.5 sm:w-3.5" {...lucideDefaults} />
                {toHeadingCase("Audit log")}
              </p>
              <h1 className="mt-1.5 text-[1.6rem] font-semibold leading-[1.12] tracking-tight sm:mt-2 sm:text-3xl md:text-[2.35rem] md:leading-[1.08]">
                {toHeadingCase("Your scan history")}
              </h1>
            </div>
          </div>

          <p className="relative mt-4 max-w-2xl text-[13px] leading-[1.55] text-[#c8d4b8] sm:mt-3 sm:text-sm sm:leading-6 md:text-[15px]">
            Every storefront checklist run lives here — reopen reports, track in-progress audits, or
            rescan after theme and merchandising updates.
          </p>

          <div className="relative mt-4 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:mt-5 md:flex md:flex-wrap md:gap-2">
            <Button
              href={ROUTES.scanner}
              size="md"
              className="h-12 w-full justify-center text-sm font-semibold sm:h-11 md:w-auto md:font-medium bg-[#c4f542] text-[#111111] hover:bg-[#b8eb38]"
            >
              {toHeadingCase("New store scan")}
            </Button>
            <Button
              href={ROUTES.websites}
              variant="secondary"
              size="md"
              className="h-12 w-full justify-center border-white/20 bg-white/10 text-sm font-semibold text-white hover:bg-white/15 sm:h-11 md:w-auto md:font-medium"
            >
              {toHeadingCase("Saved stores")}
            </Button>
          </div>
        </div>
        <div className="relative mt-5 grid grid-cols-2 gap-2 sm:mt-8 sm:gap-3 lg:grid-cols-4">
          <HeroStat label="Total audits" value={loading ? "—" : String(stats.total)} accent />
          <HeroStat label="Completed" value={loading ? "—" : String(stats.completed)} />
          <HeroStat
            label="Average score"
            value={loading || stats.avgScore == null ? "—" : String(stats.avgScore)}
          />
          <HeroStat
            label="In progress"
            value={loading ? "—" : String(stats.active)}
            accent={stats.active > 0}
            sub={
              !loading && stats.failed > 0
                ? `${stats.failed} failed`
                : undefined
            }
          />
        </div>
      </section>

      <Reveal delay={60} variant="fade" className="mt-6 block">
      <section className="app-lower-surface dash-in p-3.5 sm:p-5 md:p-6 lg:p-6">
        <div className="flex items-start gap-3 border-b border-[#e5e7eb] pb-3.5 sm:flex-wrap sm:items-center sm:pb-4 md:gap-2">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#111111] text-[#c4f542] sm:h-9 sm:w-9">
            <Search className="h-4 w-4" {...lucideDefaults} />
          </span>
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold text-[#111111] sm:text-base">
              {toHeadingCase("Find an audit")}
            </h2>
            <p className="mt-0.5 text-xs leading-snug text-[#6b7280] md:mt-0">
              Search, filter, and sort your runs
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-3 sm:mt-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative min-w-0 w-full flex-1 lg:w-auto">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280] md:left-3"
              {...lucideDefaults}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search domain or URL…"
              className="h-12 w-full rounded-xl border border-[#e5e7eb] bg-[#f4f5f3]/50 pl-10 pr-3 text-base text-[#111111] outline-none transition-[border-color,box-shadow] focus:border-[#c4f542]/60 focus:bg-white focus:shadow-[0_0_0_3px_rgba(196,245,66,0.25)] sm:h-11 md:h-11 md:text-sm"
            />
          </div>
          <div className="grid w-full grid-cols-2 gap-2 lg:flex lg:w-auto lg:flex-wrap lg:gap-2">
            <FilterSelect
              className="min-w-0 w-full lg:w-auto"
              align="left"
              ariaLabel="Filter by status"
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: "all", label: "All statuses" },
                { value: "completed", label: "Completed" },
                { value: "active", label: "In progress" },
                { value: "failed", label: "Failed" },
              ]}
            />
            <FilterSelect
              className="min-w-0 w-full lg:w-auto"
              align="left"
              ariaLabel="Sort audits"
              value={sortKey}
              onChange={setSortKey}
              options={[
                { value: "newest", label: "Newest first" },
                { value: "oldest", label: "Oldest first" },
                { value: "scoreHigh", label: "Highest score" },
                { value: "scoreLow", label: "Lowest score" },
              ]}
            />
            <button
              type="button"
              onClick={() => void load()}
              disabled={loading}
              className="col-span-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#e5e7eb] bg-white px-4 text-sm font-semibold text-[#111111] shadow-sm transition-colors hover:border-[#c4f542]/45 hover:bg-[#eef6c4]/40 disabled:opacity-60 max-lg:col-span-2 lg:col-auto lg:h-11 lg:w-auto lg:font-medium lg:shadow-none lg:hover:bg-[#f4f5f3]"
            >
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} {...lucideDefaults} />
              {toHeadingCase("Refresh")}
            </button>
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-[#6b7280] md:text-left">
          {loading
            ? "Loading audits…"
            : `${filtered.length} of ${total} audit${total === 1 ? "" : "s"} shown`}
        </p>
      </section>
      </Reveal>

      {loading ? (
        <Reveal className="mt-6 block">
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-[#e5e7eb] bg-[#f4f5f3]" />
          ))}
        </div>
        </Reveal>
      ) : error ? (
        <Reveal className="mt-6 block">
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
          <button
            type="button"
            onClick={() => void load()}
            className="ml-2 font-semibold underline underline-offset-2"
          >
            Retry
          </button>
        </div>
        </Reveal>
      ) : items.length === 0 ? (
        <Reveal className="mt-6 block" variant="scale">
          <EmptyState
            title="No audit history yet"
            description="Run your first conversion checklist from the store scanner. Completed and in-progress runs will appear here."
            actionLabel="Open store scanner"
            actionHref={ROUTES.scanner}
            icon={<History className="h-6 w-6" {...lucideDefaults} />}
            className="app-lower-surface border-0"
          />
        </Reveal>
      ) : (
        <div className="mt-6 space-y-8" data-motion-manual>
          {showActiveSection && (
            <section aria-labelledby="history-active-heading">
              <Reveal>
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#c4f542] opacity-40" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#c4f542]" />
                  </span>
                  <h2 id="history-active-heading" className="text-sm font-semibold text-[#111111]">
                    {toHeadingCase("In progress")}
                  </h2>
                </div>
              </Reveal>
              <ul className="mt-4 list-none space-y-3 p-0">
                {activeFiltered.map((audit) => (
                  <AuditCard key={audit.id} audit={audit} variant="active" />
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="history-all-heading">
            <Reveal delay={40}>
              <h2 id="history-all-heading" className="text-sm font-semibold text-[#111111]">
                {toHeadingCase(statusFilter === "all" ? "All audits" : "Filtered audits")}
              </h2>
            </Reveal>
            {mainList.length === 0 && activeFiltered.length === 0 ? (
              <Reveal delay={80} className="mt-4 block">
                <p className="app-lower-surface border-dashed px-5 py-8 text-center text-sm text-[#6b7280]">
                  No audits match your search or filters. Try clearing the search box or choosing &quot;All
                  statuses&quot;.
                </p>
              </Reveal>
            ) : mainList.length === 0 ? null : (
              <ul className="mt-3 list-none space-y-3 p-0">
                {mainList.map((audit) => (
                  <AuditCard
                    key={audit.id}
                    audit={audit}
                    variant={ACTIVE.has(audit.status) ? "active" : "default"}
                  />
                ))}
              </ul>
            )}
          </section>

          <Reveal variant="scale" delay={40}>
            <section className="app-lower-surface app-lower-surface--accent dash-in px-6 py-6 sm:flex sm:items-center sm:justify-between sm:gap-4">
              <div>
                <p className="text-sm font-semibold text-[#111111]">
                  {toHeadingCase("Compare runs over time")}
                </p>
                <p className="mt-1 text-sm text-[#6b7280]">
                  Rescan after fixes, then open each report to see category and checklist changes.
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 sm:mt-0">
                <Button href={ROUTES.scanner} size="sm">
                  New scan
                </Button>
                <Button href={ROUTES.websites} variant="secondary" size="sm">
                  Saved stores
                </Button>
              </div>
            </section>
          </Reveal>
        </div>
      )}
      </div>
    </AppShell>
  );
}

function HeroStat({
  label,
  value,
  accent,
  sub,
}: {
  label: string;
  value: string;
  accent?: boolean;
  sub?: string;
}) {
  return (
    <div
      className={cn(
        "app-hero-stat min-w-0 px-3 py-3 sm:px-4 sm:py-[0.85rem]",
        accent && "border-[#c4f542]/40 bg-[#c4f542]/10",
      )}
    >
      <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#9ca3af] sm:text-[10px] sm:tracking-[0.14em]">
        {toHeadingCase(label)}
      </p>
      <p className="mt-0.5 text-xl font-semibold tabular-nums tracking-tight sm:mt-1 sm:text-2xl">
        {value}
      </p>
      {sub ? <p className="mt-1 text-[10px] leading-snug text-[#c8d4b8] sm:text-[11px]">{sub}</p> : null}
    </div>
  );
}

function AuditCard({
  audit,
  variant,
}: {
  audit: Audit;
  variant: "active" | "default";
}) {
  const href = auditOpenPath(audit);
  const domain = audit.website?.display_name ?? audit.website?.domain ?? "Website";
  const url = audit.website?.url ?? "";
  const rescanHref = url
    ? `${ROUTES.scanner}?url=${encodeURIComponent(url)}`
    : ROUTES.scanner;
  const storeHref = audit.website_id ? websiteDetailPath(audit.website_id) : ROUTES.websites;
  const duration = auditDuration(audit);
  const isActive = ACTIVE.has(audit.status);
  const showScore = audit.status === "completed" && typeof audit.overall_score === "number";

  const metaParts = [
    formatWhen(audit.created_at),
    duration,
    typeof audit.pages_count === "number" ? `${audit.pages_count} pages` : null,
    !isActive && audit.overall_score == null ? `${audit.progress}%` : null,
  ].filter(Boolean);

  return (
    <li
      className={cn(
        "dash-card overflow-hidden rounded-2xl border bg-white p-3.5 shadow-sm sm:p-4 lg:p-5",
        variant === "active"
          ? "border-[#c4f542]/45 bg-gradient-to-br from-[#eef6c4]/70 via-[#fafdf3] to-white"
          : "border-[#e5e7eb]",
      )}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between lg:gap-4">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="max-w-full truncate text-[15px] font-semibold leading-snug text-[#111111] sm:text-base">
                  {domain}
                </p>
                <StatusBadge status={audit.status} />
              </div>
            </div>
            {isActive ? (
              <div className="shrink-0 rounded-xl border border-[#c4f542]/35 bg-white/80 px-3 py-2 text-center shadow-sm lg:hidden">
                <p className="text-xl font-semibold tabular-nums text-[#111111]">{audit.progress}%</p>
                <p className="text-[9px] font-semibold uppercase tracking-wide text-[#6b7280]">
                  {toHeadingCase("Progress")}
                </p>
              </div>
            ) : null}
            {showScore ? (
              <div className="shrink-0 rounded-xl border border-[#c4f542]/40 bg-[#eef6c4]/70 px-3 py-2 text-center shadow-sm lg:hidden">
                <p className="text-xl font-semibold tabular-nums text-[#111111]">
                  {Math.round(audit.overall_score!)}
                </p>
                <p className="text-[9px] font-semibold uppercase tracking-wide text-[#6b7280]">
                  {toHeadingCase("Score")}
                </p>
              </div>
            ) : null}
          </div>

          {url ? (
            <p className="truncate text-[13px] text-[#6b7280] sm:text-sm">{url}</p>
          ) : null}

          <p className="text-xs leading-relaxed text-[#6b7280]">{metaParts.join(" · ")}</p>

          {audit.status === "failed" && audit.error_message ? (
            <p className="rounded-lg border border-red-100 bg-red-50/80 px-2.5 py-2 text-xs leading-relaxed text-red-700">
              {audit.error_message}
            </p>
          ) : null}
        </div>

        <div className="flex w-full flex-col gap-3 lg:w-auto lg:shrink-0 lg:items-end">
          {showScore ? (
            <div className="hidden lg:block">
              <ScoreRing
                size="sm"
                label="Score"
                value={audit.overall_score}
                max={100}
                caption="Checklist"
              />
            </div>
          ) : null}
          {isActive ? (
            <div className="hidden text-right lg:block">
              <p className="text-3xl font-semibold tabular-nums text-[#111111]">{audit.progress}%</p>
              <p className="text-[11px] font-medium uppercase tracking-wide text-[#6b7280]">
                {toHeadingCase("Progress")}
              </p>
            </div>
          ) : null}

          <div className="grid w-full grid-cols-2 gap-2 lg:flex lg:flex-wrap lg:justify-end">
            <Link
              href={href}
              className="col-span-2 inline-flex min-h-[2.75rem] items-center justify-center gap-1.5 rounded-xl bg-[#111111] px-3 py-2 text-xs font-semibold text-[#f4f5f3] shadow-sm transition-opacity hover:opacity-90 sm:min-h-[2.5rem] lg:col-span-1 lg:inline-flex lg:min-h-0 lg:rounded-lg lg:px-3 lg:py-1.5"
            >
              {openLabel(audit.status)}
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" {...lucideDefaults} />
            </Link>
            <Link
              href={rescanHref}
              className="inline-flex min-h-[2.75rem] items-center justify-center gap-1 rounded-xl border border-[#e5e7eb] bg-white px-3 py-2 text-xs font-semibold text-[#111111] transition-colors hover:border-[#111111]/20 sm:min-h-[2.5rem] lg:min-h-0 lg:rounded-lg lg:px-3 lg:py-1.5"
            >
              <RotateCw className="h-3.5 w-3.5 shrink-0" {...lucideDefaults} />
              {toHeadingCase("Rescan")}
            </Link>
            <Link
              href={storeHref}
              className="inline-flex min-h-[2.75rem] items-center justify-center gap-1 rounded-xl border border-[#e5e7eb] bg-white px-3 py-2 text-xs font-semibold text-[#111111] transition-colors hover:border-[#111111]/20 sm:min-h-[2.5rem] lg:min-h-0 lg:rounded-lg lg:px-3 lg:py-1.5"
            >
              <Store className="h-3.5 w-3.5 shrink-0" {...lucideDefaults} />
              {toHeadingCase("Store")}
            </Link>
          </div>
        </div>
      </div>
    </li>
  );
}