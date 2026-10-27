"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  History,
  Plus,
  RefreshCw,
  ScanLine,
  Search,
  Sparkles,
  Store,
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
      <section className="dash-in relative overflow-hidden border border-[#e5e7eb] bg-white px-5 py-6 sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute -right-12 top-0 h-36 w-36 rounded-full bg-[#c4f542]/20 blur-3xl" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-wrap items-start gap-4">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#111111] text-[#c4f542]">
              <Store className="h-7 w-7" {...lucideDefaults} />
            </span>
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#6b7280]">
                <Sparkles className="h-3.5 w-3.5 text-[#111111]" {...lucideDefaults} />
                Store inventory
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#111111] sm:text-[2.1rem]">
                Your tracked stores
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#6b7280]">
                Pin Shopify storefronts you audit often. Start a checklist scan in one click, open the
                last report, or manage labels from each card.
              </p>
            </div>
          </div>
          <Button href={ROUTES.scanner} variant="secondary" size="md" className="shrink-0">
            Open store scanner
          </Button>
        </div>
      </section>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Saved stores" value={loading ? "—" : String(stats.saved)} hint="Active in workspace" />
        <StatCard label="With scans" value={loading ? "—" : String(stats.withScan)} hint="At least one audit" />
        <StatCard
          label="Best score"
          value={loading || stats.best == null ? "—" : String(Math.round(stats.best))}
          hint="Latest completed runs"
        />
        <StatCard
          label="Not scanned yet"
          value={loading ? "—" : String(stats.stale)}
          hint="Run first checklist"
          highlight={stats.stale > 0}
        />
      </div>

      <section className="dash-in mt-6 overflow-hidden border border-[#e5e7eb] bg-white px-5 py-6 sm:px-7">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6b7280]">How it works</p>
        <ol className="mt-4 grid list-none gap-3 p-0 sm:grid-cols-3">
          {[
            { step: "01", title: "Save the URL", body: "Add a public storefront with an optional label." },
            { step: "02", title: "Run checklist", body: "Scan now uses the same 21-point store audit as Scanner." },
            { step: "03", title: "Track in History", body: "Compare scores across runs from History and reports." },
          ].map((item) => (
            <li
              key={item.step}
              className="rounded-xl border border-[#e5e7eb] bg-[#f4f5f3]/50 px-4 py-3 transition-colors hover:border-[#c4f542]/40 hover:bg-white"
            >
              <span className="text-[11px] font-bold uppercase tracking-wide text-[#6b7280]">
                Step {item.step}
              </span>
              <p className="mt-1 text-sm font-semibold text-[#111111]">{item.title}</p>
              <p className="mt-0.5 text-xs leading-5 text-[#6b7280]">{item.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-6 space-y-4" data-motion-manual>
        <section className="dash-in dash-d1 w-full shrink-0 rounded-2xl border border-[#e5e7eb] bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
            <div className="flex min-w-0 items-start gap-3 lg:max-w-xs lg:shrink-0">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#c4f542] text-[#111111]">
                <Plus className="h-5 w-5" {...lucideDefaults} />
              </span>
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-[#111111]">Add a store</h2>
                <p className="mt-0.5 text-sm text-[#6b7280]">Public URL only — validated before save.</p>
              </div>
            </div>

            <form
              onSubmit={onSubmit}
              className="flex w-full min-w-0 flex-1 flex-col gap-3 lg:flex-row lg:items-end"
            >
              <label className="block min-w-0 flex-1 space-y-1.5">
                <span className="text-sm font-medium text-[#111111]">Store URL</span>
                <div className="flex items-center gap-2 rounded-xl border border-[#e5e7eb] bg-[#f4f5f3]/90 px-3 focus-within:border-[#c4f542] focus-within:ring-2 focus-within:ring-[#c4f542]/35">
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
                    className="h-11 w-full min-w-0 bg-transparent text-sm text-[#111111] outline-none placeholder:text-[#6b7280]"
                  />
                </div>
              </label>

              <label className="block min-w-0 flex-1 space-y-1.5 lg:max-w-[14rem]">
                <span className="text-sm font-medium text-[#111111]">Label (optional)</span>
                <input
                  name="display_name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Flagship storefront"
                  className="h-11 w-full rounded-xl border border-[#e5e7eb] bg-white px-4 text-sm text-[#111111] outline-none transition placeholder:text-[#6b7280] focus:border-[#c4f542] focus:ring-2 focus:ring-[#c4f542]/35"
                />
              </label>

              <Button type="submit" disabled={submitting} className="w-full shrink-0 lg:w-auto lg:min-w-[10.5rem]">
                {submitting ? "Saving…" : "Save to workspace"}
              </Button>
            </form>
          </div>

          {(fieldError || error) && (
            <div className="mt-3 space-y-2">
              {fieldError && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {fieldError}
                </p>
              )}
              {error && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {error}
                </p>
              )}
            </div>
          )}

          <p className="mt-3 text-[12px] leading-5 text-[#6b7280]">
            Before you save: public Shopify or D2C storefront, no password previews, and permission to
            audit this store.
          </p>
        </section>

        <div className="min-w-0 space-y-4">
          <section className="dash-in border border-[#e5e7eb] bg-white p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative min-w-0 flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]"
                  {...lucideDefaults}
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search stores…"
                  className="h-11 w-full rounded-xl border border-[#e5e7eb] bg-[#f4f5f3]/50 pl-10 pr-3 text-sm text-[#111111] outline-none focus:border-[#c4f542]/60 focus:bg-white focus:shadow-[0_0_0_3px_rgba(196,245,66,0.25)]"
                />
              </div>
              <div className="flex flex-wrap gap-2">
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
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#e5e7eb] bg-white px-4 text-sm font-medium text-[#111111] hover:bg-[#f4f5f3] disabled:opacity-60"
                >
                  <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} {...lucideDefaults} />
                  Refresh
                </button>
                <Link
                  href={ROUTES.history}
                  className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-[#c4f542] px-4 text-sm font-semibold text-[#111111] transition hover:bg-[#b0e030]"
                >
                  <History className="h-4 w-4" {...lucideDefaults} />
                  History
                </Link>
              </div>
            </div>
            <p className="mt-3 text-xs text-[#6b7280]">
              {loading ? "Loading…" : `${filtered.length} store${filtered.length === 1 ? "" : "s"} shown`}
            </p>
          </section>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-36 animate-pulse rounded-2xl border border-[#e5e7eb] bg-[#f4f5f3]"
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#e5e7eb] bg-white px-6 py-12 text-center">
              <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f4f5f3] text-[#111111]">
                <IconWebsites className="h-6 w-6" />
              </span>
              <p className="mt-4 text-base font-semibold text-[#111111]">
                {items.length === 0 ? "No stores yet" : "No matches"}
              </p>
              <p className="mt-1 text-sm text-[#6b7280]">
                {items.length === 0
                  ? "Add a URL above or open the scanner to create your first store."
                  : "Try a different search or clear filters."}
              </p>
              {items.length === 0 && (
                <Button href={ROUTES.scanner} size="sm" className="mt-5">
                  Open scanner
                </Button>
              )}
            </div>
          ) : (
            <ul className="space-y-3">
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
      </div>

      <section className="mt-6 rounded-2xl border border-[#e5e7eb] bg-gradient-to-r from-[#eef6c4]/70 via-white to-[#f4f5f3] px-5 py-5 sm:flex sm:items-center sm:justify-between sm:gap-4 sm:px-6">
        <div>
          <p className="text-sm font-semibold text-[#111111]">Stores Power History and Scanner</p>
          <p className="mt-1 text-sm text-[#6b7280]">
            Every scan is tied to a saved URL so you can rescan and compare checklist scores over time.
          </p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2 sm:mt-0">
          <Button href={ROUTES.history} size="sm">
            Audit history
          </Button>
          <Button href={ROUTES.scanner} variant="secondary" size="sm">
            New scan URL
          </Button>
        </div>
      </section>
    </AppShell>
  );
}

function StatCard({
  label,
  value,
  hint,
  highlight,
}: {
  label: string;
  value: string;
  hint: string;
  highlight?: boolean;
}) {
  return (
    <article
      className={cn(
        "dash-in rounded-2xl border border-[#e5e7eb] bg-white px-4 py-4 transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(17,17,17,0.06)]",
        highlight && "border-[#c4f542]/50 ring-1 ring-[#c4f542]/30",
      )}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6b7280]">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums text-[#111111]">{value}</p>
      <p className="mt-1 text-xs text-[#6b7280]">{hint}</p>
    </article>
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
      ? Math.round(latest.overall_score)
      : null;

  return (
    <li className="group dash-card overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white p-4 sm:p-5">
      <div className="flex gap-4">
        <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#c4f542] text-sm font-bold text-[#111111] shadow-sm transition-transform duration-300 group-hover:scale-105">
          {siteMark(site.domain)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <Link
                href={websiteDetailPath(site.id)}
                className="text-base font-semibold text-[#111111] hover:underline underline-offset-2"
              >
                {site.display_name ?? site.domain}
              </Link>
              <p className="mt-0.5 truncate text-sm text-[#6b7280]">{site.url}</p>
              <p className="mt-1 text-xs text-[#6b7280]">Added {formatAdded(site.created_at)}</p>
            </div>
            {score != null && (
              <span className="rounded-xl border border-[#c4f542]/50 bg-[#eef6c4] px-3 py-1 text-lg font-semibold tabular-nums text-[#111111]">
                {score}
              </span>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {latest ? (
              <>
                <StatusBadge status={latest.status} />
                <span className="text-xs text-[#6b7280]">
                  Last scan {new Date(latest.created_at).toLocaleDateString()}
                </span>
              </>
            ) : (
              <span className="rounded-full border border-[#fed7aa] bg-[#fff7ed] px-2.5 py-0.5 text-xs font-medium text-[#9a3412]">
                No scans yet
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onScan}
              disabled={scanning}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#111111] px-3.5 text-xs font-semibold text-[#f4f5f3] transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              <ScanLine className="h-3.5 w-3.5" {...lucideDefaults} />
              {scanning ? "Starting…" : "Scan now"}
            </button>
            {reportHref && (
              <Link
                href={reportHref}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#e5e7eb] bg-white px-3 text-xs font-semibold text-[#111111] hover:bg-[#f4f5f3]"
              >
                Last report
                <ArrowUpRight className="h-3.5 w-3.5" {...lucideDefaults} />
              </Link>
            )}
            <Link
              href={websiteDetailPath(site.id)}
              className="inline-flex h-9 items-center justify-center rounded-lg border border-[#e5e7eb] px-3 text-xs font-semibold text-[#111111] hover:bg-[#f4f5f3]"
            >
              Manage
            </Link>
            <a
              href={site.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center justify-center rounded-lg border border-[#e5e7eb] px-3 text-xs font-medium text-[#6b7280] hover:text-[#111111]"
            >
              Visit
            </a>
            <button
              type="button"
              onClick={onArchive}
              className="inline-flex h-9 items-center justify-center rounded-lg border border-red-200 px-3 text-xs font-medium text-red-700 hover:bg-red-50"
            >
              Archive
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}