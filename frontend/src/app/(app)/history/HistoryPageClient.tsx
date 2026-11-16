"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import { useAuth } from "@/hooks/useAuth";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Gauge,
  History,
  LayoutGrid,
  LayoutList,
  Loader2,
  RefreshCw,
  RotateCw,
  Search,
  Store,
} from "lucide-react";

import { auditOpenPath, fetchAudits, type Audit } from "@/api/audits";
import { websiteDetailPath } from "@/api/websites";
import { AppPageBanner, BannerAccent } from "@/components/app/AppPageBanner";
import { AppSummaryStat } from "@/components/app/AppSummaryStat";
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
import { scannerTheme } from "@/components/scanner/scannerTheme";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | "completed" | "active" | "failed";
type SortKey = "newest" | "oldest" | "scoreHigh" | "scoreLow";
type HistoryView = "cards" | "list";

const ACTIVE = new Set(["pending", "queued", "running"]);
const HISTORY_PAGE_SIZE = 24;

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
  if (min < 1) return toHeadingCase("< 1 min");
  return toHeadingCase(`${min} min`);
}

function openLabel(status: string) {
  if (status === "completed") return toHeadingCase("Open report");
  if (status === "failed") return toHeadingCase("View details");
  return toHeadingCase("View progress");
}

const HISTORY_OPEN_CTA = cn(
  "group/open-cta border border-[#c4f542]/50 bg-[#fafaf9] font-semibold text-[#111111]",
  "shadow-[inset_0_0_0_1px_rgba(196,245,66,0.1)]",
  "transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
  "hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-[#eef6c4]/60",
  "hover:shadow-[0_10px_26px_rgba(196,245,66,0.28)]",
  "dark:border-[rgba(196,245,66,0.45)] dark:bg-[#141416] dark:text-[#c4f542]",
  "dark:shadow-[inset_0_0_14px_rgba(196,245,66,0.08)]",
  "dark:hover:border-[rgba(196,245,66,0.65)] dark:hover:bg-[rgba(196,245,66,0.14)]",
  "dark:hover:text-[#e8ff9a] dark:hover:shadow-[0_0_32px_rgba(196,245,66,0.22)]",
);

export default function HistoryPageClient() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [items, setItems] = useState<Audit[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("newest");
  const [view, setView] = useState<HistoryView>("cards");
  const [listPage, setListPage] = useState(1);
  const [activePage, setActivePage] = useState(1);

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

  useEffect(() => {
    setListPage(1);
    setActivePage(1);
  }, [search, statusFilter, sortKey, view]);

  const listPageCount = Math.max(1, Math.ceil(mainList.length / HISTORY_PAGE_SIZE));
  const safeListPage = Math.min(listPage, listPageCount);
  const paginatedMainList = useMemo(
    () =>
      mainList.slice(
        (safeListPage - 1) * HISTORY_PAGE_SIZE,
        safeListPage * HISTORY_PAGE_SIZE,
      ),
    [mainList, safeListPage],
  );

  const activePageCount = Math.max(1, Math.ceil(activeFiltered.length / HISTORY_PAGE_SIZE));
  const safeActivePage = Math.min(activePage, activePageCount);
  const paginatedActiveList = useMemo(
    () =>
      activeFiltered.slice(
        (safeActivePage - 1) * HISTORY_PAGE_SIZE,
        safeActivePage * HISTORY_PAGE_SIZE,
      ),
    [activeFiltered, safeActivePage],
  );

  useEffect(() => {
    if (listPage > listPageCount) setListPage(listPageCount);
  }, [listPage, listPageCount]);

  useEffect(() => {
    if (activePage > activePageCount) setActivePage(activePageCount);
  }, [activePage, activePageCount]);

  return (
    <AppShell
      title="History"
      description={toHeadingCase("Previous audit runs and scores")}
    >
      <div className="history-page history-motion dash-sharp contents">
      <AppPageBanner
        className="app-page-banner--history"
        badge="History"
        BadgeIcon={History}
        title={
          <>
            Track your <BannerAccent>{toHeadingCase("analysis history")}</BannerAccent>
          </>
        }
        description={toHeadingCase(
          "View your past scans, compare results, and keep track of storefront improvements after theme and merchandising updates.",
        )}
        imageSrc="/images/app-banners/history.jpg"
        darkImageSrc="/images/app-banners/history-user-dark.jpg"
        imageAlt={toHeadingCase("Recent scans list with scores, clock, and calendar")}
        primaryCta={{ href: ROUTES.scanner, label: "New store scan" }}
        secondaryCta={{ href: ROUTES.websites, label: "Saved stores" }}
      />

      <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-5 sm:gap-3 lg:grid-cols-4">
        <AppSummaryStat
          label="Total audits"
          value={loading ? "—" : String(stats.total)}
          icon={History}
          accent
        />
        <AppSummaryStat
          label="Completed"
          value={loading ? "—" : String(stats.completed)}
          icon={CheckCircle2}
        />
        <AppSummaryStat
          label="Average score"
          value={loading || stats.avgScore == null ? "—" : String(stats.avgScore)}
          icon={Gauge}
        />
        <AppSummaryStat
          label="In progress"
          value={loading ? "—" : String(stats.active)}
          icon={Loader2}
          accent={stats.active > 0}
          sub={
            !loading && stats.failed > 0
              ? toHeadingCase(`${stats.failed} failed`)
              : undefined
          }
        />
      </div>

      <Reveal delay={60} variant="fade" className="mt-6 block">
      <section className="group/history-filters app-lower-surface dash-in border border-transparent p-3.5 transition-all duration-300 hover:border-[#c4f542]/20 hover:shadow-[0_14px_36px_rgba(17,17,17,0.06)] dark:border-[#333338] dark:hover:border-[rgba(196,245,66,0.15)] dark:hover:shadow-[0_16px_40px_rgba(0,0,0,0.42)] sm:p-5 md:p-6 lg:p-6">
        <div className="flex items-start gap-3 border-b border-[#e5e7eb] pb-3.5 transition-colors duration-300 group-hover/history-filters:border-[#c4f542]/25 dark:border-[#333338] sm:flex-wrap sm:items-center sm:pb-4 md:gap-2">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#c4f542] text-[#0a0a0a] shadow-[0_4px_14px_rgba(196,245,66,0.25)] transition-all duration-300 group-hover/history-filters:scale-110 group-hover/history-filters:shadow-[0_6px_18px_rgba(196,245,66,0.4)] sm:h-9 sm:w-9">
            <Search className="h-4 w-4" {...lucideDefaults} />
          </span>
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold text-[#111111] transition-colors duration-300 group-hover/history-filters:text-[#3f6212] dark:text-[#fafafa] dark:group-hover/history-filters:text-[#e8ff9a] sm:text-base">
              {toHeadingCase("Find an audit")}
            </h2>
            <p className="mt-0.5 text-xs leading-snug text-[#6b7280] transition-colors duration-300 group-hover/history-filters:text-[#4b5563] dark:text-[#d4d4d8] dark:group-hover/history-filters:text-[#e4e4e7] md:mt-0">
              {toHeadingCase("Search, filter, and sort your runs")}
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-3 sm:mt-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative min-w-0 w-full flex-1 lg:w-auto">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280] dark:text-[#a1a1aa] md:left-3"
              {...lucideDefaults}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={toHeadingCase("Search domain or URL…")}
              className="h-12 w-full rounded-[10px] border border-[#e5e7eb] bg-[#f4f5f3]/50 pl-10 pr-3 text-base text-[#111111] outline-none transition-[border-color,box-shadow,background-color] duration-300 hover:border-[#c4f542]/35 hover:bg-white focus:border-[#c4f542]/60 focus:bg-white focus:shadow-[0_0_0_3px_rgba(196,245,66,0.25)] dark:border-[#333338] dark:bg-[#141416] dark:text-[#fafafa] dark:placeholder:text-[#71717a] dark:hover:border-[rgba(196,245,66,0.3)] dark:hover:bg-[#1a1c1a] dark:focus:bg-[#1c1c1f] sm:h-11 md:h-11 md:text-sm"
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
              className="col-span-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[10px] border border-[#e5e7eb] bg-white px-4 text-sm font-semibold text-[#111111] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/45 hover:bg-[#eef6c4]/50 hover:shadow-[0_6px_16px_rgba(196,245,66,0.15)] disabled:opacity-60 max-lg:col-span-2 dark:border-[#333338] dark:bg-[#141416] dark:text-[#fafafa] dark:hover:border-[rgba(196,245,66,0.35)] dark:hover:bg-[#1c1c1f] dark:hover:shadow-[0_0_20px_rgba(196,245,66,0.12)] lg:col-auto lg:h-11 lg:w-auto lg:font-medium lg:shadow-none lg:hover:bg-[#f4f5f3] lg:dark:hover:bg-[#1c1c1f]"
            >
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} {...lucideDefaults} />
              {toHeadingCase("Refresh")}
            </button>
            <div
              role="group"
              aria-label="Audit layout"
              className="col-span-2 inline-flex h-12 w-full items-center rounded-[10px] border border-[#e5e7eb] bg-[#f4f5f3]/70 p-1 dark:border-[#333338] dark:bg-[#141416] lg:col-auto lg:h-11 lg:w-auto"
            >
              <button
                type="button"
                aria-pressed={view === "cards"}
                onClick={() => setView("cards")}
                className={cn(
                  "inline-flex h-full flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition lg:flex-none",
                  view === "cards"
                    ? "bg-[#c4f542] text-[#0a0a0a] shadow-sm"
                    : "text-[#6b7280] transition-all duration-300 hover:scale-[1.02] hover:bg-white hover:text-[#111111] hover:shadow-sm dark:text-[#a1a1aa] dark:hover:bg-[#1c1c1f] dark:hover:text-[#fafafa]",
                )}
              >
                <LayoutGrid className="h-4 w-4" {...lucideDefaults} />
                {toHeadingCase("Cards")}
              </button>
              <button
                type="button"
                aria-pressed={view === "list"}
                onClick={() => setView("list")}
                className={cn(
                  "inline-flex h-full flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition lg:flex-none",
                  view === "list"
                    ? "bg-[#c4f542] text-[#0a0a0a] shadow-sm"
                    : "text-[#6b7280] transition-all duration-300 hover:scale-[1.02] hover:bg-white hover:text-[#111111] hover:shadow-sm dark:text-[#a1a1aa] dark:hover:bg-[#1c1c1f] dark:hover:text-[#fafafa]",
                )}
              >
                <LayoutList className="h-4 w-4" {...lucideDefaults} />
                {toHeadingCase("List")}
              </button>
            </div>
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-[#6b7280] md:text-left">
          {loading
            ? toHeadingCase("Loading audits…")
            : toHeadingCase(
                `${filtered.length} of ${total} audit${total === 1 ? "" : "s"} shown`,
              )}
        </p>
      </section>
      </Reveal>

      {loading ? (
        <Reveal className="mt-6 block">
        <div
          className={cn(
            view === "cards"
              ? "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              : "space-y-3",
          )}
        >
          {(view === "cards" ? [1, 2, 3, 4, 5, 6, 7, 8] : [1, 2, 3, 4]).map((i) => (
            <div
              key={i}
              className={cn(
                "animate-pulse rounded-[10px] border border-[#e5e7eb] bg-[#f4f5f3] dark:border-[#333338] dark:bg-[#171717]",
                view === "cards" ? "h-56" : "h-28",
              )}
            />
          ))}
        </div>
        </Reveal>
      ) : error ? (
        <Reveal className="mt-6 block">
        <div className="rounded-[10px] border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200">
          {error}
          <button
            type="button"
            onClick={() => void load()}
            className="ml-2 font-semibold underline underline-offset-2"
          >
            {toHeadingCase("Retry")}
          </button>
        </div>
        </Reveal>
      ) : items.length === 0 ? (
        <Reveal className="mt-6 block" variant="scale">
          <EmptyState
            title="No audit history yet"
            description={toHeadingCase(
              "Run your first conversion checklist from the store scanner. Completed and in-progress runs will appear here.",
            )}
            actionLabel="Open store scanner"
            actionHref={ROUTES.scanner}
            icon={<History className="h-6 w-6" {...lucideDefaults} />}
            className="app-lower-surface border-0"
          />
        </Reveal>
      ) : (
        <div className="mt-6 space-y-8" data-motion-manual>
          {showActiveSection && (
            <section aria-labelledby="history-active-heading" className="group/history-active">
              <Reveal>
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2 transition-transform duration-300 group-hover/history-active:scale-125">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#c4f542] opacity-40" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#c4f542] shadow-[0_0_8px_rgba(196,245,66,0.5)]" />
                  </span>
                  <h2
                    id="history-active-heading"
                    className="text-sm font-semibold text-[#111111] transition-colors duration-300 group-hover/history-active:text-[#3f6212] dark:text-[#fafafa] dark:group-hover/history-active:text-[#c4f542]"
                  >
                    {toHeadingCase("In progress")}
                  </h2>
                </div>
              </Reveal>
              <ul className={auditListClass(view, "mt-4")}>
                {paginatedActiveList.map((audit, index) => (
                  <AuditCard
                    key={audit.id}
                    audit={audit}
                    variant="active"
                    layout={view}
                    index={index}
                  />
                ))}
              </ul>
              <HistoryListPagination
                page={safeActivePage}
                pageCount={activePageCount}
                total={activeFiltered.length}
                pageSize={HISTORY_PAGE_SIZE}
                onPageChange={setActivePage}
              />
            </section>
          )}

          <section aria-labelledby="history-all-heading" className="group/history-all">
            <Reveal delay={40}>
              <h2
                id="history-all-heading"
                className="text-sm font-semibold text-[#111111] transition-colors duration-300 group-hover/history-all:text-[#3f6212] dark:text-[#fafafa] dark:group-hover/history-all:text-[#e8ff9a]"
              >
                {toHeadingCase(statusFilter === "all" ? "All audits" : "Filtered audits")}
              </h2>
            </Reveal>
            {mainList.length === 0 && activeFiltered.length === 0 ? (
              <Reveal delay={80} className="mt-4 block">
                <p className="app-lower-surface border-dashed px-5 py-8 text-center text-sm text-[#6b7280]">
                  {toHeadingCase(
                    'No audits match your search or filters. Try clearing the search box or choosing "All statuses".',
                  )}
                </p>
              </Reveal>
            ) : mainList.length === 0 ? null : (
              <>
                <ul className={auditListClass(view, "mt-3")}>
                  {paginatedMainList.map((audit, index) => (
                    <AuditCard
                      key={audit.id}
                      audit={audit}
                      variant={ACTIVE.has(audit.status) ? "active" : "default"}
                      layout={view}
                      index={index}
                    />
                  ))}
                </ul>
                <HistoryListPagination
                  page={safeListPage}
                  pageCount={listPageCount}
                  total={mainList.length}
                  pageSize={HISTORY_PAGE_SIZE}
                  onPageChange={setListPage}
                />
              </>
            )}
          </section>

          <Reveal variant="scale" delay={40}>
            <section className="group/history-cta app-lower-surface app-lower-surface--accent dash-in border border-transparent px-6 py-6 transition-all duration-300 hover:border-[#c4f542]/25 hover:shadow-[0_14px_36px_rgba(17,17,17,0.08)] dark:hover:border-[rgba(196,245,66,0.2)] dark:hover:shadow-[0_16px_40px_rgba(0,0,0,0.4)] sm:flex sm:items-center sm:justify-between sm:gap-4">
              <div>
                <p className="text-sm font-semibold text-[#111111] transition-colors duration-300 group-hover/history-cta:text-[#3f6212] dark:text-[#fafafa] dark:group-hover/history-cta:text-[#e8ff9a]">
                  {toHeadingCase("Compare runs over time")}
                </p>
                <p className="mt-1 text-sm text-[#6b7280] transition-colors duration-300 group-hover/history-cta:text-[#4b5563] dark:text-[#d4d4d8] dark:group-hover/history-cta:text-[#e4e4e7]">
                  {toHeadingCase(
                    "Rescan after fixes, then open each report to see category and checklist changes.",
                  )}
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

function HistoryListPagination({
  page,
  pageCount,
  total,
  pageSize,
  onPageChange,
}: {
  page: number;
  pageCount: number;
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}) {
  if (total <= pageSize) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  return (
    <nav
      className="mt-5 flex flex-col items-stretch gap-3 border-t border-[#e5e7eb] pt-4 dark:border-[#333338] sm:flex-row sm:items-center sm:justify-between"
      aria-label={toHeadingCase("Audit list pages")}
    >
      <p className="text-center text-xs text-[#6b7280] dark:text-[#a1a1aa] sm:text-left">
        {toHeadingCase(`Showing ${start}–${end}`)} of {total}
      </p>
      <div className="flex items-center justify-center gap-2 sm:justify-end">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[10px] border border-[#e5e7eb] bg-white px-4 text-sm font-semibold text-[#111111] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/45 hover:bg-[#eef6c4]/40 hover:shadow-[0_6px_16px_rgba(196,245,66,0.12)] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#3f3f46] dark:bg-[#141416] dark:text-[#fafafa] dark:hover:border-[rgba(196,245,66,0.35)] dark:hover:bg-[#1c1c1f] dark:hover:shadow-[0_0_16px_rgba(196,245,66,0.1)]"
        >
          <ChevronLeft className="h-4 w-4" {...lucideDefaults} />
          {toHeadingCase("Previous")}
        </button>
        <span className="min-w-[5.5rem] text-center text-xs font-medium text-[#6b7280] dark:text-[#a1a1aa]">
          Page {page} of {pageCount}
        </span>
        <button
          type="button"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[10px] border border-[#e5e7eb] bg-white px-4 text-sm font-semibold text-[#111111] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/45 hover:bg-[#eef6c4]/40 hover:shadow-[0_6px_16px_rgba(196,245,66,0.12)] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#3f3f46] dark:bg-[#141416] dark:text-[#fafafa] dark:hover:border-[rgba(196,245,66,0.35)] dark:hover:bg-[#1c1c1f] dark:hover:shadow-[0_0_16px_rgba(196,245,66,0.1)]"
        >
          {toHeadingCase("Next")}
          <ChevronRight className="h-4 w-4" {...lucideDefaults} />
        </button>
      </div>
    </nav>
  );
}

function auditListClass(view: HistoryView, margin: string) {
  return cn(
    "list-none p-0",
    margin,
    view === "cards"
      ? "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      : "space-y-3",
  );
}

function statusAccent(status: string) {
  if (status === "completed") return { bar: "bg-[#84cc16]", glow: "bg-[#c4f542]/45" };
  if (ACTIVE.has(status)) return { bar: "bg-[#c4f542]", glow: "bg-[#c4f542]/55" };
  if (status === "failed" || status === "cancelled") {
    return { bar: "bg-[#e11d48]", glow: "bg-[#fb7185]/35" };
  }
  return { bar: "bg-[#9ca3af]", glow: "bg-[#e5e7eb]" };
}

function AuditCard({
  audit,
  variant,
  layout,
  index = 0,
}: {
  audit: Audit;
  variant: "active" | "default";
  layout: HistoryView;
  index?: number;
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
    typeof audit.pages_count === "number"
      ? toHeadingCase(`${audit.pages_count} pages`)
      : null,
    !isActive && audit.overall_score == null ? `${audit.progress}%` : null,
  ].filter(Boolean);

  if (layout === "cards") {
    const accent = statusAccent(audit.status);
    return (
      <li
        className={cn(
          "checklist-card group/history-card relative flex h-full flex-col overflow-hidden rounded-[10px] border bg-white shadow-[0_8px_24px_rgba(17,17,17,0.06)]",
          "transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          "hover:-translate-y-1 hover:border-[#c4f542]/55",
          "hover:shadow-[0_16px_40px_rgba(17,17,17,0.1),0_0_0_1px_rgba(196,245,66,0.12)]",
          "dark:bg-[#171717] dark:shadow-[0_12px_32px_rgba(0,0,0,0.4)]",
          "dark:hover:border-[rgba(196,245,66,0.45)] dark:hover:shadow-[0_18px_44px_rgba(196,245,66,0.08)]",
          variant === "active"
            ? "border-[#c4f542]/55 dark:border-[rgba(196,245,66,0.35)]"
            : "border-[#e8ebe4] dark:border-[#333338]",
        )}
        style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
      >
        <span
          className={cn(
            "absolute inset-x-0 top-0 h-1 transition-all duration-300 group-hover/history-card:h-1.5",
            accent.bar,
          )}
          aria-hidden
        />
        <div
          className={cn(
            "pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-0 blur-2xl transition-opacity duration-300 group-hover/history-card:opacity-100 dark:group-hover/history-card:opacity-40",
            accent.glow,
          )}
          aria-hidden
        />
        <div className="relative flex h-full flex-col p-4 pt-5">
          <div className="flex items-start justify-between gap-2">
            <StatusBadge status={audit.status} />
            {showScore ? (
              <p className="text-right transition-transform duration-300 group-hover/history-card:scale-105">
                <span className="block text-xl font-semibold tabular-nums leading-none text-[#111111] transition-colors duration-300 group-hover/history-card:text-[#3f6212] dark:text-[#fafafa] dark:group-hover/history-card:text-[#c4f542]">
                  {Math.round(audit.overall_score!)}
                </span>
                <span className="mt-1 block text-[10px] font-semibold text-[#6b7280] dark:text-[#a1a1aa]">
                  {toHeadingCase("Score")}
                </span>
              </p>
            ) : isActive ? (
              <p className="text-right">
                <span className="block text-xl font-semibold tabular-nums leading-none text-[#111111] dark:text-[#fafafa]">
                  {audit.progress}%
                </span>
                <span className="mt-1 block text-[10px] font-semibold text-[#6b7280] dark:text-[#a1a1aa]">
                  {toHeadingCase("Progress")}
                </span>
              </p>
            ) : null}
          </div>
          <p className="mt-3 truncate text-sm font-semibold text-[#111111] transition-colors duration-300 group-hover/history-card:text-[#3f6212] dark:text-[#fafafa] dark:group-hover/history-card:text-[#e8ff9a]">
            {domain}
          </p>
          {url ? (
            <p className="mt-1 truncate text-xs text-[#6b7280] dark:text-[#d4d4d8]">{url}</p>
          ) : null}
          <p className="mt-2 flex-1 text-xs leading-relaxed text-[#6b7280] dark:text-[#a1a1aa]">
            {metaParts.join(" · ")}
          </p>
          {audit.status === "failed" && audit.error_message ? (
            <p className="mt-2 line-clamp-3 rounded-lg border border-red-300 bg-white px-2.5 py-2 text-xs leading-relaxed text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200">
              {audit.error_message}
            </p>
          ) : null}
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#f0f1ef] pt-3 dark:border-[#333338]">
            <Link
              href={href}
              className={cn(
                HISTORY_OPEN_CTA,
                "col-span-2 inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[10px] px-3 text-xs",
              )}
            >
              {openLabel(audit.status)}
              <ArrowUpRight
                className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover/open-cta:translate-x-0.5 group-hover/open-cta:-translate-y-0.5"
                {...lucideDefaults}
              />
            </Link>
            <Link
              href={rescanHref}
              className="inline-flex min-h-9 items-center justify-center gap-1 rounded-[10px] border border-[#e5e7eb] bg-[#f4f5f3] px-2 text-xs font-semibold text-[#111111] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/55 hover:bg-white hover:shadow-[0_6px_16px_rgba(17,17,17,0.1)] dark:border-[#3f3f46] dark:bg-[#141416] dark:text-[#f4f4f5] dark:hover:border-[#c4f542]/45 dark:hover:bg-[#0a0a0a] dark:hover:text-[#c4f542] dark:hover:shadow-[0_0_20px_rgba(196,245,66,0.15)]"
            >
              <RotateCw className="h-3.5 w-3.5 shrink-0 transition-transform duration-500 group-hover/history-card:rotate-180" {...lucideDefaults} />
              {toHeadingCase("Rescan")}
            </Link>
            <Link
              href={storeHref}
              className="inline-flex min-h-9 items-center justify-center gap-1 rounded-[10px] border border-[#e5e7eb] bg-white px-2 text-xs font-semibold text-[#111111] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/55 hover:bg-white hover:shadow-[0_6px_16px_rgba(17,17,17,0.1)] dark:border-[#3f3f46] dark:bg-[#141416] dark:text-[#f4f4f5] dark:hover:border-[rgba(196,245,66,0.35)] dark:hover:bg-[#1c1c1f] dark:hover:text-[#c4f542]"
            >
              <Store className="h-3.5 w-3.5 shrink-0" {...lucideDefaults} />
              {toHeadingCase("Store")}
            </Link>
          </div>
        </div>
      </li>
    );
  }

  return (
    <li className={cn("group/history-row", scannerTheme.listRow, "p-3.5 sm:p-4 lg:p-5")}>
      <div className="relative z-[1] flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between lg:gap-4">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="max-w-full truncate text-[15px] font-semibold leading-snug text-[#111111] transition-colors duration-300 group-hover/history-row:text-[#0f172a] dark:text-[#fafafa] dark:group-hover/history-row:text-[#e8ff9a] sm:text-base">
                  {domain}
                </p>
                <StatusBadge status={audit.status} />
              </div>
            </div>
            {isActive ? (
              <div className="shrink-0 rounded-[10px] border border-[#c4f542]/35 bg-white/80 px-3 py-2 text-center shadow-sm dark:border-[rgba(196,245,66,0.28)] dark:bg-[#141416] lg:hidden">
                <p className="text-xl font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
                  {audit.progress}%
                </p>
                <p className="text-[9px] font-semibold text-[#6b7280] dark:text-[#a1a1aa]">
                  {toHeadingCase("Progress")}
                </p>
              </div>
            ) : null}
            {showScore ? (
              <div className="shrink-0 rounded-[10px] border border-[#c4f542]/40 bg-[#eef6c4]/70 px-3 py-2 text-center shadow-sm dark:border-[rgba(196,245,66,0.28)] dark:bg-[rgba(196,245,66,0.1)] lg:hidden">
                <p className="text-xl font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
                  {Math.round(audit.overall_score!)}
                </p>
                <p className="text-[9px] font-semibold text-[#6b7280] dark:text-[#a1a1aa]">
                  {toHeadingCase("Score")}
                </p>
              </div>
            ) : null}
          </div>

          {url ? (
            <p className="truncate text-[13px] text-[#6b7280] dark:text-[#d4d4d8] sm:text-sm">{url}</p>
          ) : null}

          <p className="text-xs leading-relaxed text-[#6b7280] dark:text-[#a1a1aa]">
            {metaParts.join(" · ")}
          </p>

          {audit.status === "failed" && audit.error_message ? (
            <p className="w-fit max-w-full rounded-lg border border-red-300 bg-white px-2.5 py-2 text-xs leading-relaxed text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200">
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
              <p className="text-3xl font-semibold tabular-nums text-[#111111] dark:text-[#fafafa]">
                {audit.progress}%
              </p>
              <p className="text-[11px] font-medium text-[#6b7280] dark:text-[#a1a1aa]">
                {toHeadingCase("Progress")}
              </p>
            </div>
          ) : null}

          <div className="grid w-full grid-cols-2 gap-2 lg:flex lg:flex-wrap lg:justify-end">
            <Link
              href={href}
              className={cn(
                HISTORY_OPEN_CTA,
                "col-span-2 inline-flex min-h-[2.75rem] items-center justify-center gap-1.5 rounded-[10px] px-3 py-2 text-xs sm:min-h-[2.5rem] lg:col-span-1 lg:inline-flex lg:min-h-0 lg:rounded-lg lg:px-3 lg:py-1.5",
              )}
            >
              {openLabel(audit.status)}
              <ArrowUpRight
                className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover/open-cta:translate-x-0.5 group-hover/open-cta:-translate-y-0.5"
                {...lucideDefaults}
              />
            </Link>
            <Link
              href={rescanHref}
              className="inline-flex min-h-[2.75rem] items-center justify-center gap-1 rounded-[10px] border border-transparent bg-[#c4f542] px-3 py-2 text-xs font-semibold text-[#111111] shadow-[0_4px_14px_rgba(196,245,66,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:border-[#e8ff9a] hover:bg-[#d9f99d] hover:shadow-[0_8px_24px_rgba(196,245,66,0.5)] sm:min-h-[2.5rem] lg:min-h-0 lg:rounded-lg lg:px-3 lg:py-1.5"
            >
              <RotateCw className="h-3.5 w-3.5 shrink-0 transition-transform duration-500 group-hover/history-row:rotate-180" {...lucideDefaults} />
              {toHeadingCase("Rescan")}
            </Link>
            <Link
              href={storeHref}
              className="inline-flex min-h-[2.75rem] items-center justify-center gap-1 rounded-[10px] border border-[#e5e7eb] bg-white px-3 py-2 text-xs font-semibold text-[#111111] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/55 hover:bg-white hover:shadow-[0_6px_16px_rgba(17,17,17,0.1)] sm:min-h-[2.5rem] lg:min-h-0 lg:rounded-lg lg:px-3 lg:py-1.5 dark:border-[#3f3f46] dark:bg-[#141416] dark:text-[#f4f4f5] dark:hover:border-[rgba(196,245,66,0.35)] dark:hover:bg-[#1c1c1f] dark:hover:text-[#c4f542]"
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