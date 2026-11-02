"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  ExternalLink,
  MoreHorizontal,
  Plus,
  RefreshCw,
  ScanLine,
  Search,
  Settings2,
  Store,
  Trash2,
} from "lucide-react";

import { auditOpenPath, auditProgressPath, fetchAudits, startWebsiteAudit, type Audit } from "@/api/audits";
import {
  archiveWebsite,
  createWebsite,
  fetchWebsites,
  websiteDetailPath,
  type Website,
} from "@/api/websites";
import { IconWebsites } from "@/components/icons/NavIcons";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import {
  stripRedundantUrlSchemes,
  validateWebsiteUrlInput,
} from "@/utils/urlValidation";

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
  const [url, setUrl] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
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
    return { saved: items.length, withScan, best, stale };
  }, [items, latestBySite]);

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

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldError(null);
    setError(null);
    const validation = validateWebsiteUrlInput(url);
    if (!validation.valid) {
      setFieldError(validation.message);
      return;
    }
    setSubmitting(true);
    try {
      await createWebsite({
        url: validation.normalized,
        display_name: displayName.trim() || undefined,
      });
      setUrl("");
      setDisplayName("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add store");
    } finally {
      setSubmitting(false);
    }
  }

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
    <AppShell title="Reports" description="Tracked storefronts in your workspace">
      <section
        className="app-lower-surface dash-in relative overflow-hidden px-5 py-8 shadow-[0_22px_48px_rgba(17,17,17,0.06),0_12px_32px_rgba(196,245,66,0.14)] sm:px-8 sm:py-10 lg:px-10"
        data-motion-manual
      >
        <div
          className="pointer-events-none absolute -left-10 top-0 h-40 w-40 rounded-full bg-[#c4f542]/10 blur-3xl"
          aria-hidden
        />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6b7280]">
              Workspace · Reports
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#111111] sm:text-[2.35rem] sm:leading-[1.08]">
              Tracked stores
            </h1>
            <p className="mt-3 text-sm leading-6 text-[#6b7280] sm:text-[15px]">
              Save storefronts once, run the 21-point checklist anytime, and compare scores in History.
            </p>
          </div>
          <div className="relative flex flex-wrap gap-2">
            <Button href={ROUTES.scanner} size="md" className="bg-[#c4f542] text-[#111111] hover:bg-[#b8eb38]">
              New scan
            </Button>
            <Button href={ROUTES.history} variant="secondary" size="md">
              History
            </Button>
          </div>
        </div>
        <div className="relative mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <HeroStat label="Saved" value={loading ? "—" : String(stats.saved)} />
          <HeroStat label="Scanned" value={loading ? "—" : String(stats.withScan)} />
          <HeroStat label="Best score" value={loading || stats.best == null ? "—" : String(Math.round(stats.best))} />
          <HeroStat label="Awaiting scan" value={loading ? "—" : String(stats.stale)} accent={stats.stale > 0} />
        </div>
      </section>

      <section className="app-workspace mt-6 dash-in dash-d1">
        <div className="border-b border-[#e5e7eb] bg-[#fafaf9] px-5 py-6 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#111111] text-[#c4f542]">
                <Plus className="h-4 w-4" {...lucideDefaults} />
              </span>
              <div>
                <h2 className="text-base font-semibold text-[#111111]">Add storefront</h2>
                <p className="text-xs text-[#6b7280]">Public URL · optional label</p>
              </div>
            </div>
          </div>
          <form
            onSubmit={onSubmit}
            className="mt-5 grid gap-3 lg:grid-cols-[1fr_13rem_auto] lg:items-end"
          >
            <label className="block min-w-0 space-y-1.5">
              <span className="text-xs font-medium text-[#6b7280]">Store URL</span>
              <div className="flex items-center gap-2 rounded-xl border border-[#e5e7eb] bg-white px-3 shadow-sm focus-within:border-[#c4f542] focus-within:ring-2 focus-within:ring-[#c4f542]/30">
                <IconWebsites className="h-4 w-4 shrink-0 text-[#6b7280]" />
                <input
                  name="url"
                  type="text"
                  inputMode="url"
                  required
                  value={url}
                  onChange={(e) => {
                    setUrl(stripRedundantUrlSchemes(e.target.value));
                    setFieldError(null);
                  }}
                  onPaste={(e) => {
                    const pasted = e.clipboardData.getData("text");
                    if (!pasted) return;
                    e.preventDefault();
                    setUrl(stripRedundantUrlSchemes(pasted));
                    setFieldError(null);
                  }}
                  placeholder="your-store.myshopify.com"
                  className="h-11 w-full min-w-0 bg-transparent text-sm text-[#111111] outline-none"
                />
              </div>
            </label>
            <label className="block min-w-0 space-y-1.5">
              <span className="text-xs font-medium text-[#6b7280]">Label</span>
              <input
                name="display_name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Optional"
                className="h-11 w-full rounded-xl border border-[#e5e7eb] bg-white px-3 text-sm text-[#111111] shadow-sm outline-none focus:border-[#c4f542] focus:ring-2 focus:ring-[#c4f542]/30"
              />
            </label>
            <Button type="submit" disabled={submitting} className="h-11 w-full lg:w-auto">
              {submitting ? "Saving…" : "Save store"}
            </Button>
          </form>
          {(fieldError || error) && (
            <div className="mt-3 space-y-2">
              {fieldError && <p className="text-sm text-red-600">{fieldError}</p>}
              {error && <p className="text-sm text-red-600">{error}</p>}
            </div>
          )}
        </div>

        <div className="border-b border-[#e5e7eb] px-5 py-4 sm:px-8">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]"
                {...lucideDefaults}
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or domain…"
                className="h-11 w-full rounded-full border border-transparent bg-[#f4f5f3] pl-10 pr-4 text-sm text-[#111111] outline-none transition focus:border-[#e5e7eb] focus:bg-white focus:shadow-sm"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <FilterSelect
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
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[#e5e7eb] bg-white px-4 text-sm font-medium text-[#111111] transition hover:bg-[#f4f5f3] disabled:opacity-50"
              >
                <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} {...lucideDefaults} />
              </button>
            </div>
          </div>
          <p className="mt-2 text-xs text-[#6b7280]">
            {loading ? "Loading stores…" : `${filtered.length} active store${filtered.length === 1 ? "" : "s"}`}
          </p>
        </div>

        <div className="p-5 sm:p-8">
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-64 animate-pulse rounded-[1.35rem] bg-[#f4f5f3]" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#d1d5db] bg-[#fafaf9] px-6 py-16 text-center">
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-[#e5e7eb]">
                <Store className="h-7 w-7 text-[#111111]" {...lucideDefaults} />
              </span>
              <p className="mt-4 text-lg font-semibold text-[#111111]">
                {items.length === 0 ? "No stores saved yet" : "No results"}
              </p>
              <p className="mt-2 max-w-sm text-sm text-[#6b7280]">
                {items.length === 0
                  ? "Add your first storefront above to pin it in your workspace."
                  : "Try another search term."}
              </p>
              {items.length === 0 && (
                <Button href={ROUTES.scanner} className="mt-6">
                  Scan without saving
                </Button>
              )}
            </div>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((site) => (
                <StoreCard
                  key={site.id}
                  site={site}
                  latest={latestBySite.get(site.id)}
                  scanning={scanningId === site.id}
                  onScan={() => void onScanNow(site)}
                  onArchive={() => void onQuickArchive(site)}
                />
              ))}
            </ul>
          )}
        </div>
      </section>
    </AppShell>
  );
}

function HeroStat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "min-w-0 rounded-xl border border-[#e5e7eb] bg-[#f9faf8] px-4 py-[0.85rem]",
        accent && "border-[#c4f542]/40 bg-[#eef6c4]/50",
      )}
    >
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6b7280]">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-[#111111]">{value}</p>
    </div>
  );
}

function StoreCard({
  site,
  latest,
  scanning,
  onScan,
  onArchive,
}: {
  site: Website;
  latest?: Audit;
  scanning: boolean;
  onScan: () => void;
  onArchive: () => void;
}) {
  const reportHref = latest ? auditOpenPath(latest) : null;
  const score =
    latest?.status === "completed" && typeof latest.overall_score === "number"
      ? latest.overall_score
      : null;

  return (
    <li className="app-store-tile">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#111111] text-xs font-bold text-[#c4f542]">
            {siteMark(site.domain)}
          </span>
          <div className="min-w-0">
            <Link
              href={websiteDetailPath(site.id)}
              className="block truncate text-sm font-semibold text-[#111111] hover:underline"
            >
              {site.display_name ?? site.domain}
            </Link>
            <p className="truncate text-xs text-[#6b7280]">{site.domain}</p>
          </div>
        </div>
        <StoreCardMenu site={site} onArchive={onArchive} />
      </div>

      <p className="mt-3 line-clamp-1 text-xs text-[#9ca3af]">{site.url}</p>

      <p className="mt-4 flex flex-wrap items-center gap-2">
        {latest ? (
          <>
            <StatusBadge status={latest.status} />
            <span className="text-[11px] text-[#6b7280]">
              {new Date(latest.created_at).toLocaleDateString()}
            </span>
          </>
        ) : (
          <span className="text-[11px] font-medium text-[#9a3412]">Needs first scan</span>
        )}
      </p>

      <div className="mt-4 flex flex-1 flex-col items-center justify-center py-2">
        {score != null ? (
          <ScoreRing size="sm" label="Checklist" value={score} max={100} caption="Last run" />
        ) : (
          <div className="text-center">
            <p className="text-3xl font-semibold text-[#d1d5db]">—</p>
            <p className="mt-1 text-[11px] uppercase tracking-wide text-[#9ca3af]">No score yet</p>
          </div>
        )}
      </div>

      <div className="mt-4 grid gap-2">
        <button
          type="button"
          onClick={onScan}
          disabled={scanning}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#111111] text-sm font-semibold text-white transition hover:bg-black disabled:opacity-60"
        >
          <ScanLine className="h-4 w-4" {...lucideDefaults} />
          {scanning ? "Starting…" : "Run checklist scan"}
        </button>
        {reportHref && (
          <Link
            href={reportHref}
            className="inline-flex h-10 w-full items-center justify-center gap-1 rounded-xl border border-[#e5e7eb] text-sm font-medium text-[#111111] transition hover:bg-[#f4f5f3]"
          >
            View last report
            <ArrowUpRight className="h-4 w-4" {...lucideDefaults} />
          </Link>
        )}
      </div>

      <p className="mt-3 text-center text-[11px] text-[#9ca3af]">Added {formatAdded(site.created_at)}</p>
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
      <summary className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-lg border border-transparent text-[#6b7280] transition hover:border-[#e5e7eb] hover:bg-[#f4f5f3] [&::-webkit-details-marker]:hidden">
        <MoreHorizontal className="h-4 w-4" {...lucideDefaults} />
      </summary>
      <div className="absolute right-0 z-20 mt-1 min-w-[10.5rem] overflow-hidden rounded-xl border border-[#e5e7eb] bg-white py-1 shadow-[0_16px_40px_rgba(17,17,17,0.12)]">
        <Link
          href={websiteDetailPath(site.id)}
          className="flex items-center gap-2 px-3 py-2 text-sm text-[#111111] hover:bg-[#f4f5f3]"
        >
          <Settings2 className="h-4 w-4" {...lucideDefaults} />
          Manage
        </Link>
        <a
          href={site.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-3 py-2 text-sm text-[#111111] hover:bg-[#f4f5f3]"
        >
          <ExternalLink className="h-4 w-4" {...lucideDefaults} />
          Visit site
        </a>
        <button
          type="button"
          onClick={onArchive}
          className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50"
        >
          <Trash2 className="h-4 w-4" {...lucideDefaults} />
          Archive
        </button>
      </div>
    </details>
  );
}