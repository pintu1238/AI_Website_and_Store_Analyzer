"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  ExternalLink,
  Globe,
  ScanLine,
  Store,
  Trash2,
} from "lucide-react";

import {
  auditOpenPath,
  auditProgressPath,
  fetchAudits,
  startWebsiteAudit,
  type Audit,
} from "@/api/audits";
import {
  archiveWebsite,
  fetchWebsiteById,
  updateWebsite,
  type Website,
} from "@/api/websites";
import { HealthRing } from "@/components/dashboard/HealthRing";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ROUTES } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

function siteMark(domain: string) {
  const clean = domain.replace(/^www\./i, "").replace(/[^a-z0-9]/gi, "");
  return (clean.slice(0, 2) || "W").toUpperCase();
}

function score100(value: number | null | undefined): number | null {
  if (value == null || Number.isNaN(Number(value))) return null;
  const n = Number(value);
  return n <= 10 ? Math.round(n * 10) : Math.round(n);
}

function formatWhen(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function latestAuditForSite(audits: Audit[], websiteId: string): Audit | undefined {
  return [...audits]
    .filter((a) => a.website_id === websiteId)
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))[0];
}

function MetaRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 border-b border-[#e5e7eb] py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
      <dt className="text-xs font-semibold uppercase tracking-wide text-[#6b7280]">
        {toHeadingCase(label)}
      </dt>
      <dd className="text-sm font-medium text-[#111111]">{children}</dd>
    </div>
  );
}

export default function WebsiteDetailClient() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const websiteId = params.id;

  const [website, setWebsite] = useState<Website | null>(null);
  const [latestAudit, setLatestAudit] = useState<Audit | undefined>(undefined);
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [data, auditData] = await Promise.all([
        fetchWebsiteById(websiteId),
        fetchAudits().catch(() => ({ items: [], total: 0 })),
      ]);
      setWebsite(data);
      setDisplayName(data.display_name ?? "");
      setLatestAudit(latestAuditForSite(auditData.items, websiteId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Website not found");
    } finally {
      setLoading(false);
    }
  }, [websiteId]);

  useEffect(() => {
    void load();
  }, [load]);

  const score = useMemo(
    () => score100(latestAudit?.overall_score),
    [latestAudit?.overall_score],
  );

  async function onSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!website) return;
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const updated = await updateWebsite(website.id, {
        display_name: displayName.trim() || null,
      });
      setWebsite(updated);
      setSuccess(toHeadingCase("Display name updated"));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  }

  async function onStartScan() {
    if (!website) return;
    setScanning(true);
    setError(null);
    try {
      const audit = await startWebsiteAudit(website.id);
      router.push(auditProgressPath(audit.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start scan");
      setScanning(false);
    }
  }

  async function onArchive() {
    if (!website) return;
    const confirmed = window.confirm(
      `Archive "${website.display_name ?? website.domain}"? It will disappear from your active list.`,
    );
    if (!confirmed) return;

    setRemoving(true);
    setError(null);
    try {
      await archiveWebsite(website.id);
      router.push(ROUTES.websites);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Archive failed");
      setRemoving(false);
    }
  }

  if (loading) {
    return (
      <AppShell title="Store" description="">
        <section className="app-lower-surface dash-in h-72 animate-pulse rounded-[10px] bg-[#f4f5f3]" />
      </AppShell>
    );
  }

  if (!website) {
    return (
      <AppShell title="Store" description="">
        <section className="app-lower-surface dash-in p-6">
          <p className="text-sm text-red-600">{error ?? "Website not found"}</p>
          <Button href={ROUTES.websites} variant="secondary" className="mt-4">
            {toHeadingCase("Back to websites")}
          </Button>
        </section>
      </AppShell>
    );
  }

  const title = website.display_name ?? website.domain;
  const reportHref =
    latestAudit?.status === "completed"
      ? auditOpenPath(latestAudit)
      : latestAudit &&
          ["pending", "queued", "running"].includes(latestAudit.status)
        ? auditProgressPath(latestAudit.id)
        : latestAudit
          ? auditOpenPath(latestAudit)
          : null;

  return (
    <AppShell title="Store profile" description="">
      <div className="grid gap-6 lg:grid-cols-[1fr_min(20rem,34%)]">
        <section className="app-lower-surface dash-in overflow-hidden">
          <div className="border-b border-[#e5e7eb] px-5 py-5 sm:px-6">
            <Link
              href={ROUTES.websites}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6b7280] transition-colors hover:text-[#111111]"
            >
              <ArrowLeft className="h-4 w-4" {...lucideDefaults} />
              {toHeadingCase("Back to websites")}
            </Link>
            <div className="mt-4 flex flex-wrap items-start gap-4">
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-[10px] bg-[#c4f542] text-lg font-semibold text-[#111111] shadow-sm">
                {siteMark(website.domain)}
              </span>
              <div className="min-w-0 flex-1">
                <h1 className="text-2xl font-semibold tracking-tight text-[#111111]">{title}</h1>
                <a
                  href={website.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex max-w-full items-center gap-1 truncate text-sm text-[#6b7280] hover:text-[#111111]"
                >
                  {website.url}
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" {...lucideDefaults} />
                </a>
                <p className="mt-2 text-sm text-[#6b7280]">
                  {toHeadingCase("Saved storefront")} — scan, rename, and open reports from here.
                </p>
              </div>
            </div>
          </div>

          <div className="px-5 py-5 sm:px-6">
            <dl>
              <MetaRow label="Domain">
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-[#6b7280]" {...lucideDefaults} />
                  {website.domain}
                </span>
              </MetaRow>
              <MetaRow label="Added">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#6b7280]" {...lucideDefaults} />
                  {formatWhen(website.created_at)}
                </span>
              </MetaRow>
              <MetaRow label="Last scan">
                {latestAudit ? (
                  <span className="inline-flex flex-wrap items-center gap-2">
                    {formatWhen(latestAudit.created_at)}
                    <StatusBadge status={latestAudit.status} />
                  </span>
                ) : (
                  <span className="text-[#6b7280]">{toHeadingCase("No scans yet")}</span>
                )}
              </MetaRow>
            </dl>

            <form
              onSubmit={onSave}
              className="mt-6 space-y-4 rounded-[10px] border border-[#e5e7eb] bg-[#f4f5f3]/40 p-4 sm:p-5"
            >
              <p className="text-sm font-semibold text-[#111111]">
                {toHeadingCase("Workspace label")}
              </p>
              <p className="text-xs leading-5 text-[#6b7280]">
                Optional friendly name for dashboards and history — URL stays the same.
              </p>
              <Input
                label="Display name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={website.domain}
              />
              {success ? (
                <p className="text-sm font-medium text-[#3f6212]">{success}</p>
              ) : null}
              {error ? <p className="text-sm text-red-600">{error}</p> : null}
              <Button
                type="submit"
                disabled={saving}
                variant="secondary"
                className="border-[#e5e7eb]"
              >
                {saving ? "Saving…" : toHeadingCase("Save changes")}
              </Button>
            </form>
          </div>
        </section>

        <aside className="space-y-4">
          <section className="app-lower-surface dash-in p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Store className="h-4 w-4 text-[#111111]" {...lucideDefaults} />
              <h2 className="text-sm font-semibold text-[#111111]">{toHeadingCase("Health")}</h2>
            </div>
            <div className="mt-4 flex justify-center py-2">
              <HealthRing value={score} size={132} label="Score" />
            </div>
            <p className="mt-2 text-center text-xs text-[#6b7280]">
              {score != null
                ? toHeadingCase("Latest completed checklist score")
                : toHeadingCase("Run a scan to see score")}
            </p>
          </section>

          <section className="app-lower-surface dash-in p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-[#111111]">{toHeadingCase("Quick actions")}</h2>
            <div className="mt-4 flex flex-col gap-2">
              <Button
                type="button"
                disabled={scanning}
                onClick={() => void onStartScan()}
                className="bg-[#c4f542] text-[#111111] hover:bg-[#b8eb38] hover:text-[#111111]"
              >
                <ScanLine className="mr-1.5 h-4 w-4" {...lucideDefaults} />
                {scanning ? "Starting…" : toHeadingCase("Start scan")}
              </Button>
              {reportHref ? (
                <Link
                  href={reportHref}
                  className="inline-flex h-11 items-center justify-center gap-1 rounded-full border border-[#e5e7eb] bg-white px-4 text-sm font-semibold text-[#111111] transition-colors hover:bg-[#f4f5f3]"
                >
                  {toHeadingCase(
                    latestAudit?.status === "completed" ? "Open last report" : "View last run",
                  )}
                  <ArrowUpRight className="h-3.5 w-3.5" {...lucideDefaults} />
                </Link>
              ) : null}
              <Link
                href={`${ROUTES.scanner}?url=${encodeURIComponent(website.url)}`}
                className="inline-flex h-11 items-center justify-center rounded-full border border-[#e5e7eb] bg-white px-4 text-sm font-semibold text-[#111111] transition-colors hover:bg-[#f4f5f3]"
              >
                {toHeadingCase("Open in scanner")}
              </Link>
              <Button href={ROUTES.history} variant="secondary" size="sm">
                {toHeadingCase("Audit history")}
              </Button>
            </div>
          </section>

          <section className="rounded-[10px] border border-red-200 bg-red-50/80 p-5 sm:p-6">
            <div className="flex items-center gap-2 text-red-900">
              <Trash2 className="h-4 w-4" {...lucideDefaults} />
              <h2 className="text-sm font-semibold">{toHeadingCase("Archive store")}</h2>
            </div>
            <p className="mt-2 text-sm leading-6 text-red-800/90">
              Removes this storefront from your active list. Past audits stay in history.
            </p>
            <button
              type="button"
              disabled={removing}
              onClick={() => void onArchive()}
              className={cn(
                "mt-4 inline-flex h-10 w-full items-center justify-center rounded-[10px] border border-red-300 bg-white px-4 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-60",
              )}
            >
              {removing ? "Archiving…" : toHeadingCase("Archive website")}
            </button>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}