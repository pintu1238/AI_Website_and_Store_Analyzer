"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Clock3,
  ExternalLink,
  FileText,
  Hourglass,
  MoreHorizontal,
  RefreshCw,
  ScanLine,
  Search,
  Settings2,
  Sparkles,
  Store,
  Trophy,
  Trash2,
} from "lucide-react";

import { auditOpenPath, auditProgressPath, fetchAudits, startWebsiteAudit, type Audit } from "@/api/audits";
import {
  archiveWebsite,
  fetchWebsites,
  websiteDetailPath,
  type Website,
} from "@/api/websites";
import { AppPageBanner, BannerAccent } from "@/components/app/AppPageBanner";
import { AppSummaryStat } from "@/components/app/AppSummaryStat";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ROUTES } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const WEBSITES_REPORT_CTA = cn(
  "group/report-cta border border-[#c4f542]/50 bg-[#fafaf9] font-semibold text-[#111111]",
  "shadow-[inset_0_0_0_1px_rgba(196,245,66,0.1)]",
  "transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
  "hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-[#eef6c4]/60",
  "hover:shadow-[0_10px_26px_rgba(196,245,66,0.28)]",
  "dark:border-[rgba(196,245,66,0.45)] dark:bg-[#141416] dark:text-[#c4f542]",
  "dark:shadow-[inset_0_0_14px_rgba(196,245,66,0.08)]",
  "dark:hover:border-[rgba(196,245,66,0.65)] dark:hover:bg-[rgba(196,245,66,0.14)]",
  "dark:hover:text-[#e8ff9a] dark:hover:shadow-[0_0_32px_rgba(196,245,66,0.22)]",
);

import "./websites-responsive.css";

type SortKey = "added" | "name" | "lastScan" | "score";

const ACTIVE = new Set(["pending", "queued", "running"]);

function siteMark(domain: string) {
  const clean = domain.replace(/^www\./i, "").replace(/[^a-z0-9]/gi, "");
  return (clean.slice(0, 2) || "W").toUpperCase();
}

function formatAdded(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function latestAuditByWebsite(audits: Audit[]): Map<string, Audit> {
  const map = new Map<string, Audit>();
  const sorted = [...audits].sort(
    (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at),
  );
  for (const audit of sorted) {
    if (!audit.website_id || map.has(audit.website_id)) continue;
    map.set(audit.website_id, audit);
  }
  return map;
}

export default function WebsitesClient() {
  const router = useRouter();
  const [items, setItems] = useState<Website[]>([]);
  const [audits, setAudits] = useState<Audit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("lastScan");
  const [scanningId, setScanningId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [sites, auditData] = await Promise.all([
        fetchWebsites(),
        fetchAudits().catch(() => ({ items: [], total: 0 })),
      ]);
      setItems(sites.items.filter((w) => !w.archived_at));
      setAudits(auditData.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load stores");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const latestBySite = useMemo(() => latestAuditByWebsite(audits), [audits]);

  const stats = useMemo(() => {
    const withScan = items.filter((w) => latestBySite.has(w.id)).length;
    const scores = items
      .map((w) => latestBySite.get(w.id)?.overall_score)
      .filter((s): s is number => typeof s === "number");
    const best = scores.length > 0 ? Math.max(...scores) : null;
    const stale = items.filter((w) => !latestBySite.has(w.id)).length;
    const activeRuns = audits.filter((a) => ACTIVE.has(a.status)).length;
    return { saved: items.length, withScan, best, stale, activeRuns };
  }, [items, latestBySite, audits]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = [...items];
    if (q) {
      list = list.filter((w) => {
        const name = (w.display_name ?? "").toLowerCase();
        return (
          name.includes(q) ||
          w.domain.toLowerCase().includes(q) ||
          w.url.toLowerCase().includes(q)
        );
      });
    }
    list.sort((a, b) => {
      if (sortKey === "name") {
        return (a.display_name ?? a.domain).localeCompare(b.display_name ?? b.domain);
      }
      if (sortKey === "score") {
        const sa = latestBySite.get(a.id)?.overall_score ?? -1;
        const sb = latestBySite.get(b.id)?.overall_score ?? -1;
        return sb - sa;
      }
      if (sortKey === "added") {
        return Date.parse(b.created_at) - Date.parse(a.created_at);
      }
      const ta = latestBySite.get(a.id)?.created_at;
      const tb = latestBySite.get(b.id)?.created_at;
      if (!ta && !tb) return Date.parse(b.created_at) - Date.parse(a.created_at);
      if (!ta) return 1;
      if (!tb) return -1;
      return Date.parse(tb) - Date.parse(ta);
    });
    return list;
  }, [items, search, sortKey, latestBySite]);

  async function onQuickArchive(site: Website) {
    const confirmed = window.confirm(
      `Archive "${site.display_name ?? site.domain}"? You can add it again later.`,
    );
    if (!confirmed) return;
    try {
      await archiveWebsite(site.id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Archive failed");
    }
  }

  async function onScanNow(site: Website) {
    setScanningId(site.id);
    setError(null);
    try {
      const audit = await startWebsiteAudit(site.id);
      router.push(auditProgressPath(audit.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start scan");
      setScanningId(null);
    }
  }

  return (
    <AppShell
      title="Reports"
      description={toHeadingCase("Tracked storefronts in your workspace")}
    >
      <div className="websites-page dash-sharp">
        <AppPageBanner
          badge="Report"
          BadgeIcon={FileText}
          title={
            <>
              Download <BannerAccent>{toHeadingCase("detailed reports")}</BannerAccent>
            </>
          }
          description={toHeadingCase(
            "Save storefronts once, run the conversion checklist anytime, and open comprehensive SEO, performance, and accessibility-ready reports from your workspace.",
          )}
          imageSrc="/images/app-banners/reports.jpg"
          darkImageSrc="/images/app-banners/reports-user-dark.jpg"
          imageAlt="Website audit report preview with score and download"
          primaryCta={{ href: ROUTES.scanner, label: "New scan" }}
          secondaryCta={{ href: ROUTES.history, label: "View history" }}
          className="app-page-banner--reports mb-4"
        />

        <aside className="group/ws-snapshot app-lower-surface dash-in dash-d1 mb-4 flex flex-col justify-between gap-6 border border-transparent p-5 transition-all duration-300 hover:border-[#c4f542]/20 hover:shadow-[0_14px_36px_rgba(17,17,17,0.06)] dark:hover:border-[rgba(196,245,66,0.15)] dark:hover:shadow-[0_16px_40px_rgba(0,0,0,0.42)] sm:flex-row sm:items-end sm:p-6">
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#505b3b] transition-colors duration-300 group-hover/ws-snapshot:text-[#637a1c] dark:group-hover/ws-snapshot:text-[#c4f542]">
              <Sparkles className="h-3.5 w-3.5 text-[#637a1c] transition-transform duration-300 group-hover/ws-snapshot:scale-110 group-hover/ws-snapshot:text-[#c4f542]" {...lucideDefaults} />
              {toHeadingCase("Workspace snapshot")}
            </p>
            <ul className="ws-snapshot-list mt-4 text-sm leading-6 text-[#6b7280]">
              <li className="group/snap-row flex gap-2 rounded-lg px-1 py-1 transition-colors duration-300 hover:bg-[#eef6c4]/35 dark:hover:bg-[#2a3218]/50">
                <Store className="mt-0.5 h-4 w-4 shrink-0 text-[#111111] transition-colors duration-300 group-hover/snap-row:text-[#3f6212] dark:text-[#fafafa] dark:group-hover/snap-row:text-[#c4f542]" {...lucideDefaults} />
                <span>
                  <span className="font-semibold text-[#111111]">
                    {loading ? "—" : stats.saved}
                  </span>{" "}
                  {toHeadingCase("saved storefront")}
                  {stats.saved === 1 ? "" : "s"} in this workspace.
                </span>
              </li>
              <li className="group/snap-row flex gap-2 rounded-lg px-1 py-1 transition-colors duration-300 hover:bg-[#eef6c4]/35 dark:hover:bg-[#2a3218]/50">
                <ScanLine className="mt-0.5 h-4 w-4 shrink-0 text-[#111111] transition-colors duration-300 group-hover/snap-row:text-[#3f6212] dark:text-[#fafafa] dark:group-hover/snap-row:text-[#c4f542]" {...lucideDefaults} />
                <span>
                  {loading ? (
                    toHeadingCase("Loading scan coverage…")
                  ) : stats.stale > 0 ? (
                    <>
                      <span className="font-semibold text-[#111111]">{stats.stale}</span>{" "}
                      {toHeadingCase("still need a first checklist run")}.
                    </>
                  ) : (
                    toHeadingCase("Every saved store has at least one scan.")
                  )}
                </span>
              </li>
              <li className="group/snap-row flex gap-2 rounded-lg px-1 py-1 transition-colors duration-300 hover:bg-[#eef6c4]/35 dark:hover:bg-[#2a3218]/50">
                <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-[#111111] transition-colors duration-300 group-hover/snap-row:text-[#3f6212] dark:text-[#fafafa] dark:group-hover/snap-row:text-[#c4f542]" {...lucideDefaults} />
                <span>
                  {loading ? (
                    toHeadingCase("Checking active runs…")
                  ) : stats.activeRuns > 0 ? (
                    <>
                      <span className="font-semibold text-[#111111]">{stats.activeRuns}</span>{" "}
                      {toHeadingCase("scan runs in progress right now")}.
                    </>
                  ) : (
                    toHeadingCase("No scans running — queue one anytime.")
                  )}
                </span>
              </li>
            </ul>
          </div>
          <Link
            href={ROUTES.dashboard}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#c4f542]/25 bg-[#fafaf9]/80 px-3 py-2 text-center text-xs font-semibold text-[#6b7280] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/45 hover:bg-[#eef6c4]/60 hover:text-[#111111] hover:shadow-[0_6px_16px_rgba(196,245,66,0.15)] dark:border-[rgba(196,245,66,0.2)] dark:bg-[#141416] dark:text-[#d4d4d8] dark:hover:text-[#e8ff9a]"
          >
            {toHeadingCase("Back to dashboard")}
            <ArrowUpRight className="h-3.5 w-3.5" {...lucideDefaults} />
          </Link>
        </aside>

        <section className="ws-stats mt-4" aria-label="Store inventory stats">
          <AppSummaryStat label="Saved" value={loading ? "—" : String(stats.saved)} icon={Store} />
          <AppSummaryStat
            label="Scanned"
            value={loading ? "—" : String(stats.withScan)}
            icon={ScanLine}
          />
          <AppSummaryStat
            label="Best score"
            value={loading || stats.best == null ? "—" : String(Math.round(stats.best))}
            icon={Trophy}
          />
          <AppSummaryStat
            label="Awaiting scan"
            value={loading ? "—" : String(stats.stale)}
            icon={Hourglass}
            accent={stats.stale > 0}
          />
        </section>

        <section className="group/ws-workspace app-workspace mt-6 dash-in dash-d1 border border-transparent transition-all duration-300 hover:border-[#c4f542]/15 dark:hover:border-[rgba(196,245,66,0.12)]">
          {error ? (
            <div className="border-b border-[#e5e7eb] bg-red-50 px-5 py-3 sm:px-8 dark:border-[#333338] dark:bg-red-950/30">
              <p className="text-sm text-red-600 dark:text-red-300">{error}</p>
            </div>
          ) : null}

          <div className="border-b border-[#e5e7eb] px-4 py-4 transition-colors duration-300 group-hover/ws-workspace:border-[#c4f542]/20 dark:border-[#333338] sm:px-8">
            <div className="ws-toolbar">
              <div className="ws-toolbar__search relative min-w-0">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280] transition-colors duration-300 group-hover/ws-workspace:text-[#637a1c] dark:group-hover/ws-workspace:text-[#c4f542]"
                  {...lucideDefaults}
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={toHeadingCase("Search by name or domain…")}
                  className="h-11 w-full rounded-full border border-transparent bg-[#f4f5f3] pl-10 pr-4 text-sm text-[#111111] outline-none transition-[border-color,box-shadow,background-color] duration-300 hover:border-[#c4f542]/30 hover:bg-white focus:border-[#c4f542]/50 focus:bg-white focus:shadow-[0_0_0_3px_rgba(196,245,66,0.2)] dark:bg-[#141416] dark:text-[#fafafa] dark:hover:border-[rgba(196,245,66,0.28)] dark:hover:bg-[#1a1c1a] dark:focus:border-[#3f3f46] dark:focus:bg-[#171717]"
                />
              </div>
              <div className="ws-toolbar__controls">
                <FilterSelect
                  className="min-w-0 flex-1"
                  ariaLabel="Sort stores"
                  value={sortKey}
                  onChange={setSortKey}
                  options={[
                    { value: "lastScan", label: "Last scanned" },
                    { value: "added", label: "Date added" },
                    { value: "name", label: "Name A–Z" },
                    { value: "score", label: "Highest score" },
                  ]}
                />
                <button
                  type="button"
                  onClick={() => void load()}
                  disabled={loading}
                  aria-label="Refresh stores"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-[#e5e7eb] bg-white text-[#111111] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/45 hover:bg-[#eef6c4]/50 hover:shadow-[0_6px_16px_rgba(196,245,66,0.15)] disabled:opacity-50 dark:border-[#3f3f46] dark:bg-[#141416] dark:text-[#fafafa] dark:hover:border-[rgba(196,245,66,0.35)] dark:hover:bg-[#1c1c1f] dark:hover:shadow-[0_0_20px_rgba(196,245,66,0.12)]"
                >
                  <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} {...lucideDefaults} />
                </button>
              </div>
            </div>
            <p className="mt-2 text-xs text-[#6b7280] dark:text-[#a1a1aa]">
              {loading
                ? toHeadingCase("Loading stores…")
                : toHeadingCase(
                    `${filtered.length} active store${filtered.length === 1 ? "" : "s"}`,
                  )}
            </p>
          </div>

          <div className="p-4 sm:p-6 lg:p-8">
            {loading ? (
              <div className="ws-cards">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-64 animate-pulse rounded-[10px] bg-[#f4f5f3] dark:bg-[#27272a]" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-[10px] border border-dashed border-[#d1d5db] bg-[#fafaf9] px-6 py-16 text-center dark:border-[#3f3f46] dark:bg-[#141416]">
                <span className="inline-flex h-14 w-14 items-center justify-center rounded-[10px] bg-white shadow-sm ring-1 ring-[#e5e7eb] dark:bg-[#171717] dark:ring-[#333338]">
                  <Store className="h-7 w-7 text-[#111111] dark:text-[#fafafa]" {...lucideDefaults} />
                </span>
                <p className="mt-4 text-lg font-semibold text-[#111111] dark:text-[#fafafa]">
                  {items.length === 0
                    ? toHeadingCase("No stores saved yet")
                    : toHeadingCase("No results")}
                </p>
                <p className="mt-2 max-w-sm text-sm text-[#6b7280] dark:text-[#a1a1aa]">
                  {items.length === 0
                    ? toHeadingCase(
                        "Run a scan from Analyze to save a storefront in your workspace.",
                      )
                    : toHeadingCase("Try another search term.")}
                </p>
                {items.length === 0 && (
                  <Button href={ROUTES.scanner} className="mt-6">
                    {toHeadingCase("Scan without saving")}
                  </Button>
                )}
              </div>
            ) : (
              <ul className="ws-cards">
                {filtered.map((site, index) => (
                  <StoreCard
                    key={site.id}
                    site={site}
                    latest={latestBySite.get(site.id)}
                    scanning={scanningId === site.id}
                    index={index}
                    onScan={() => void onScanNow(site)}
                    onArchive={() => void onQuickArchive(site)}
                  />
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function storeAccent(latest?: Audit) {
  if (!latest) return { bar: "bg-[#f59e0b]", glow: "bg-[#fbbf24]/40" };
  if (latest.status === "failed" || latest.status === "cancelled") {
    return { bar: "bg-[#e11d48]", glow: "bg-[#fb7185]/35" };
  }
  if (latest.status === "completed") return { bar: "bg-[#84cc16]", glow: "bg-[#c4f542]/45" };
  return { bar: "bg-[#c4f542]", glow: "bg-[#c4f542]/55" };
}

function StoreCard({
  site,
  latest,
  scanning,
  index = 0,
  onScan,
  onArchive,
}: {
  site: Website;
  latest?: Audit;
  scanning: boolean;
  index?: number;
  onScan: () => void;
  onArchive: () => void;
}) {
  const reportHref = latest ? auditOpenPath(latest) : null;
  const score =
    latest?.status === "completed" && typeof latest.overall_score === "number"
      ? Math.round(latest.overall_score)
      : null;
  const accent = storeAccent(latest);
  const name = site.display_name ?? site.domain;

  return (
    <li
      className={cn(
        "checklist-card group/store-card relative flex h-full flex-col overflow-hidden rounded-[10px] border border-[#e8ebe4] bg-white",
        "shadow-[0_8px_24px_rgba(17,17,17,0.06)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
        "hover:-translate-y-1 hover:border-[#c4f542]/55",
        "hover:shadow-[0_16px_40px_rgba(17,17,17,0.1),0_0_0_1px_rgba(196,245,66,0.12)]",
        "dark:bg-[#171717] dark:shadow-[0_12px_32px_rgba(0,0,0,0.4)]",
        "dark:hover:border-[rgba(196,245,66,0.45)] dark:hover:shadow-[0_18px_44px_rgba(196,245,66,0.08)]",
      )}
      style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
    >
      <span
        className={cn(
          "absolute inset-x-0 top-0 h-1 transition-all duration-300 group-hover/store-card:h-1.5",
          accent.bar,
        )}
        aria-hidden
      />
      <div
        className={cn(
          "pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-0 blur-2xl transition-opacity duration-300 group-hover/store-card:opacity-100 dark:group-hover/store-card:opacity-40",
          accent.glow,
        )}
        aria-hidden
      />
      <div className="relative flex h-full flex-col p-4 pt-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#111111] text-[11px] font-bold text-[#c4f542] shadow-[0_4px_12px_rgba(196,245,66,0.2)] transition-all duration-300 group-hover/store-card:scale-110 group-hover/store-card:shadow-[0_6px_16px_rgba(196,245,66,0.35)] dark:bg-[#0a0a0a]">
              {siteMark(site.domain)}
            </span>
            <div className="min-w-0">
              <Link
                href={websiteDetailPath(site.id)}
                className="block truncate text-sm font-semibold text-[#111111] transition-colors duration-300 group-hover/store-card:text-[#3f6212] dark:text-[#fafafa] dark:group-hover/store-card:text-[#e8ff9a]"
              >
                {name}
              </Link>
              <p className="truncate text-xs text-[#6b7280] dark:text-[#d4d4d8]">
                {site.display_name && site.display_name !== site.domain ? site.domain : site.url}
              </p>
            </div>
          </div>
          <StoreCardMenu site={site} onArchive={onArchive} />
        </div>

        <div className="mt-4 flex items-end justify-between gap-3">
          <div className="min-w-0">
            {latest ? (
              <StatusBadge status={latest.status} />
            ) : (
              <span className="inline-flex rounded-full bg-[#fff7ed] px-2 py-0.5 text-[10px] font-semibold text-[#c2410c]">
                {toHeadingCase("Needs scan")}
              </span>
            )}
            <p className="mt-2 text-[11px] text-[#9ca3af]">
              {latest
                ? toHeadingCase(
                    `Last run ${new Date(latest.created_at).toLocaleDateString()}`,
                  )
                : toHeadingCase(`Added ${formatAdded(site.created_at)}`)}
            </p>
          </div>
          <p className="text-right transition-transform duration-300 group-hover/store-card:scale-105">
            <span className="block text-2xl font-semibold tabular-nums leading-none text-[#111111] transition-colors duration-300 group-hover/store-card:text-[#3f6212] dark:text-[#fafafa] dark:group-hover/store-card:text-[#c4f542]">
              {score != null ? score : "—"}
            </span>
            <span className="mt-1 block text-[10px] font-semibold text-[#6b7280]">
              {toHeadingCase("Score")}
            </span>
          </p>
        </div>

        <div className="mt-4 flex gap-2 border-t border-[#f0f1ef] pt-3">
          <button
            type="button"
            onClick={onScan}
            disabled={scanning}
            className="inline-flex h-9 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-transparent bg-[#c4f542] px-2 text-xs font-semibold text-[#111111] shadow-[0_4px_14px_rgba(196,245,66,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:border-[#e8ff9a] hover:bg-[#d9f99d] hover:shadow-[0_8px_24px_rgba(196,245,66,0.5)] disabled:opacity-60"
          >
            <ScanLine className="h-3.5 w-3.5 shrink-0 transition-transform duration-500 group-hover/store-card:scale-110" {...lucideDefaults} />
            {scanning ? toHeadingCase("Starting…") : toHeadingCase("Scan")}
          </button>
          {reportHref ? (
            <Link
              href={reportHref}
              className={cn(
                WEBSITES_REPORT_CTA,
                "inline-flex h-9 min-w-0 flex-1 items-center justify-center gap-1 rounded-[10px] px-2 text-xs",
              )}
            >
              {toHeadingCase("Report")}
              <ArrowUpRight
                className="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover/report-cta:translate-x-0.5 group-hover/report-cta:-translate-y-0.5"
                {...lucideDefaults}
              />
            </Link>
          ) : null}
        </div>
      </div>
    </li>
  );
}

function StoreCardMenu({
  site,
  onArchive,
}: {
  site: Website;
  onArchive: () => void;
}) {
  return (
    <details className="group/menu relative">
      <summary className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-lg border border-transparent text-[#6b7280] transition-all duration-300 hover:border-[#c4f542]/40 hover:bg-[#eef6c4]/50 hover:text-[#3f6212] hover:shadow-[0_4px_12px_rgba(196,245,66,0.12)] dark:hover:border-[rgba(196,245,66,0.35)] dark:hover:bg-[#2a3218] dark:hover:text-[#c4f542] [&::-webkit-details-marker]:hidden">
        <MoreHorizontal className="h-4 w-4" {...lucideDefaults} />
      </summary>
      <div className="absolute right-0 z-20 mt-1 min-w-[10.5rem] overflow-hidden rounded-[10px] border border-[#e5e7eb] bg-white py-1 shadow-[0_16px_40px_rgba(17,17,17,0.12)]">
        <Link
          href={websiteDetailPath(site.id)}
          className="flex items-center gap-2 px-3 py-2 text-sm text-[#111111] transition-colors duration-300 hover:bg-[#eef6c4]/50 hover:text-[#3f6212] dark:hover:bg-[#2a3218] dark:hover:text-[#e8ff9a]"
        >
          <Settings2 className="h-4 w-4" {...lucideDefaults} />
          {toHeadingCase("Manage")}
        </Link>
        <a
          href={site.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-3 py-2 text-sm text-[#111111] transition-colors duration-300 hover:bg-[#eef6c4]/50 hover:text-[#3f6212] dark:hover:bg-[#2a3218] dark:hover:text-[#e8ff9a]"
        >
          <ExternalLink className="h-4 w-4" {...lucideDefaults} />
          {toHeadingCase("Visit site")}
        </a>
        <button
          type="button"
          onClick={onArchive}
          className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50"
        >
          <Trash2 className="h-4 w-4" {...lucideDefaults} />
          {toHeadingCase("Archive")}
        </button>
      </div>
    </details>
  );
}