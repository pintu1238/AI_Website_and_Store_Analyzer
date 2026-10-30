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
import { AUDIT_CATEGORY_PREVIEWS } from "@/data/auditCategories";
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
      <section className="app-hero-dark dash-in px-6 py-8 sm:px-10 sm:py-10" data-motion-manual>
        <div className="app-hero-dark__orb -right-10 bottom-0 h-44 w-44 bg-white/10" aria-hidden />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="flex max-w-2xl flex-wrap items-start gap-4">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#c4f542] text-[#111111] shadow-[0_12px_28px_rgba(0,0,0,0.35)]">
              <History className="h-7 w-7" {...lucideDefaults} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#c8d4b8]">
                <Sparkles className="h-3.5 w-3.5 text-[#c4f542]" {...lucideDefaults} />
                {toHeadingCase("Audit log")}
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-[2.35rem] sm:leading-[1.08]">
                {toHeadingCase("Your scan history")}
              </h1>
              <p className="mt-3 text-sm leading-6 text-[#c8d4b8] sm:text-[15px]">
                Every storefront checklist run lives here — reopen reports, track in-progress audits,
                or rescan after theme and merchandising updates.
              </p>
            </div>
          </div>
          <div className="relative flex shrink-0 flex-wrap gap-2">
            <Button
              href={ROUTES.scanner}
              size="md"
              className="bg-[#c4f542] text-[#111111] hover:bg-[#b8eb38]"
            >
              {toHeadingCase("New store scan")}
            </Button>
            <Button
              href={ROUTES.websites}
              variant="secondary"
              size="md"
              className="border-white/20 bg-white/10 text-white hover:bg-white/15"
            >
              Saved stores
            </Button>
          </div>
        </div>
        <div className="relative mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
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
      <section className="app-lower-surface dash-in p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 border-b border-[#e5e7eb] pb-4">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#111111] text-[#c4f542]">
            <Search className="h-4 w-4" {...lucideDefaults} />
          </span>
          <div>
            <h2 className="text-base font-semibold text-[#111111]">Find an audit</h2>
            <p className="text-xs text-[#6b7280]">Search, filter, and sort your runs</p>
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]"
              {...lucideDefaults}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search domain or URL…"
              className="h-11 w-full rounded-xl border border-[#e5e7eb] bg-[#f4f5f3]/50 pl-10 pr-3 text-sm text-[#111111] outline-none transition-[border-color,box-shadow] focus:border-[#c4f542]/60 focus:bg-white focus:shadow-[0_0_0_3px_rgba(196,245,66,0.25)]"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <FilterSelect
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
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#e5e7eb] bg-white px-4 text-sm font-medium text-[#111111] transition-colors hover:bg-[#f4f5f3] disabled:opacity-60"
            >
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} {...lucideDefaults} />
              Refresh
            </button>
          </div>
        </div>
        <p className="mt-3 text-xs text-[#6b7280]">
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
    <div className={cn("app-hero-stat", accent && "border-[#c4f542]/40 bg-[#c4f542]/10")}>
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9ca3af]">
        {toHeadingCase(label)}
      </p>
      <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{value}</p>
      {sub ? <p className="mt-1 text-[11px] text-[#c8d4b8]">{sub}</p> : null}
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
  const scores = audit.category_scores;

  return (
    <li
      className={cn(
        "dash-card overflow-hidden rounded-2xl border bg-white p-4 sm:p-5",
        variant === "active"
          ? "border-[#c4f542]/50 bg-gradient-to-r from-[#eef6c4]/50 to-white"
          : "border-[#e5e7eb]",
      )}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-base font-semibold text-[#111111]">{domain}</p>
            <StatusBadge status={audit.status} />
          </div>
          <p className="mt-1 truncate text-sm text-[#6b7280]">{url}</p>
          <p className="mt-2 text-xs text-[#6b7280]">
            {formatWhen(audit.created_at)}
            {duration ? ` · ${duration}` : null}
            {typeof audit.pages_count === "number" ? ` · ${audit.pages_count} pages` : null}
            {!ACTIVE.has(audit.status) && audit.overall_score == null
              ? ` · ${audit.progress}%`
              : null}
          </p>
          {audit.status === "failed" && audit.error_message ? (
            <p className="mt-2 line-clamp-2 text-xs text-red-700">{audit.error_message}</p>
          ) : null}
          {scores && audit.status === "completed" ? (
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {AUDIT_CATEGORY_PREVIEWS.map((cat) => {
                const val = scores[cat.key];
                if (typeof val !== "number") return null;
                return (
                  <div key={cat.key}>
                    <div className="mb-0.5 flex justify-between text-[11px]">
                      <span className="text-[#6b7280]">{cat.label}</span>
                      <span className="font-medium tabular-nums text-[#111111]">{Math.round(val)}</span>
                    </div>
                    <div className="h-1 overflow-hidden rounded-full bg-[#eef6c4]">
                      <div
                        className="h-full rounded-full bg-[#c4f542] transition-[width] duration-500"
                        style={{ width: `${Math.min(val, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-3 lg:flex-col lg:items-end">
          {audit.status === "completed" && typeof audit.overall_score === "number" ? (
            <ScoreRing
              size="sm"
              label="Score"
              value={audit.overall_score}
              max={100}
              caption="Checklist"
            />
          ) : ACTIVE.has(audit.status) ? (
            <div className="text-right">
              <p className="text-3xl font-semibold tabular-nums text-[#111111]">{audit.progress}%</p>
              <p className="text-[11px] font-medium uppercase tracking-wide text-[#6b7280]">Progress</p>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2 lg:justify-end">
            <Link
              href={href}
              className="inline-flex items-center gap-1 rounded-lg bg-[#111111] px-3 py-1.5 text-xs font-semibold text-[#f4f5f3] transition-opacity hover:opacity-90"
            >
              {openLabel(audit.status)}
              <ArrowUpRight className="h-3.5 w-3.5" {...lucideDefaults} />
            </Link>
            <Link
              href={rescanHref}
              className="inline-flex items-center gap-1 rounded-lg border border-[#e5e7eb] bg-white px-3 py-1.5 text-xs font-semibold text-[#111111] transition-colors hover:border-[#111111]/20"
            >
              <RotateCw className="h-3.5 w-3.5" {...lucideDefaults} />
              Rescan
            </Link>
            <Link
              href={storeHref}
              className="inline-flex items-center gap-1 rounded-lg border border-[#e5e7eb] bg-white px-3 py-1.5 text-xs font-semibold text-[#111111] transition-colors hover:border-[#111111]/20"
            >
              <Store className="h-3.5 w-3.5" {...lucideDefaults} />
              Store
            </Link>
          </div>
        </div>
      </div>
    </li>
  );
}