"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { History, RotateCw } from "lucide-react";

import { auditOpenPath, fetchAudits, type Audit } from "@/api/audits";
import { fetchWebsites, type Website } from "@/api/websites";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const RECENT_AUDIT_LIMIT = 5;
const RECENT_STORE_LIMIT = 16;

export function ScannerRecentActivity({
  className,
}: {
  className?: string;
  embedded?: boolean;
}) {
  const [audits, setAudits] = useState<Audit[]>([]);
  const [auditTotal, setAuditTotal] = useState(0);
  const [websites, setWebsites] = useState<Website[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isLoading: authLoading, isAuthenticated } = useAuth();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [auditResult, siteResult] = await Promise.allSettled([
      fetchAudits(RECENT_AUDIT_LIMIT),
      fetchWebsites(),
    ]);
    const auditData =
      auditResult.status === "fulfilled" ? auditResult.value : { items: [] as Audit[] };
    const siteData =
      siteResult.status === "fulfilled" ? siteResult.value : { items: [] as Website[] };
    setAudits(auditData.items.slice(0, RECENT_AUDIT_LIMIT));
    setAuditTotal("total" in auditData ? (auditData.total ?? auditData.items.length) : auditData.items.length);
    setWebsites(siteData.items.filter((w) => !w.archived_at).slice(0, RECENT_STORE_LIMIT));
    const failed =
      auditResult.status === "rejected" && siteResult.status === "rejected";
    setError(failed ? "unavailable" : null);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (authLoading) {
      return;
    }
    if (!isAuthenticated) {
      setLoading(false);
      setError("Not authenticated");
      setAudits([]);
      setWebsites([]);
      return;
    }
    void load();
  }, [authLoading, isAuthenticated, load]);

  const showEmpty = !loading && !error && audits.length === 0 && websites.length === 0;

  return (
    <section
      className={cn(
        "relative flex h-full min-h-[inherit] w-full flex-1 flex-col overflow-hidden rounded-2xl border border-[#c4f542]/25 bg-gradient-to-br from-[#eef6c4] via-[#f8faf3] to-white shadow-[0_12px_32px_rgba(17,17,17,0.05)]",
        className,
      )}
      aria-labelledby="scanner-recent-heading"
    >
      <div
        className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#c4f542]/30 blur-3xl"
        aria-hidden
      />
      <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-[#c4f542]/20 bg-white/50 px-4 py-3 backdrop-blur-sm sm:px-5 sm:py-4 md:px-6">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#111111] text-[#c4f542]">
            <History className="h-4 w-4" {...lucideDefaults} />
          </span>
          <h2 id="scanner-recent-heading" className="text-sm font-semibold text-[#111111]">
            {toHeadingCase("Recent activity")}
          </h2>
        </div>
        <Link
          href={ROUTES.history}
          className="text-xs font-semibold text-[#505b3b] underline decoration-[#637a1c]/40 underline-offset-4 hover:text-[#111111] hover:decoration-[#637a1c]"
        >
          {toHeadingCase("View all")}
        </Link>
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col p-4 sm:p-5 md:p-6">
        {authLoading || loading ? (
          <div
            className="flex min-h-0 flex-1 flex-col gap-2.5"
            aria-busy="true"
            aria-label="Loading recent activity"
          >
            {Array.from({ length: RECENT_AUDIT_LIMIT }, (_, i) => i + 1).map((row) => (
              <div
                key={row}
                className="h-[4.75rem] shrink-0 animate-pulse rounded-2xl border border-[#e5e7eb] bg-white/80 sm:h-14 sm:rounded-xl"
              />
            ))}
          </div>
        ) : error === "Not authenticated" ? (
          <p className="text-sm leading-6 text-[#6b7280]">
            Sign in to see saved stores and scan history.{" "}
            <Link href={ROUTES.login} className="font-medium text-[#3f6212] underline underline-offset-2">
              Sign in
            </Link>
          </p>
        ) : showEmpty || error ? (
          <div className="flex min-h-0 flex-1 flex-col">
            <p className="text-sm leading-6 text-[#6b7280]">
              No scans yet. Start your first checklist run with the form above — reports will show up
              here and in{" "}
              <Link
                href={ROUTES.history}
                className="font-medium text-[#3f6212] underline underline-offset-2"
              >
                History
              </Link>
              .
            </p>
            {error ? (
              <button
                type="button"
                onClick={() => void load()}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#e5e7eb] bg-white px-3 py-1.5 text-xs font-semibold text-[#111111] transition-colors hover:border-[#c4f542]/50 hover:bg-[#eef6c4]/50"
              >
                <RotateCw className="h-3 w-3" {...lucideDefaults} />
                {toHeadingCase("Refresh")}
              </button>
            ) : null}
            <div className="min-h-0 flex-1" aria-hidden />
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-0">
            {audits.length > 0 && (
              <div className="flex min-h-0 flex-1 flex-col">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6b7280]">
                  {toHeadingCase("Latest audits")}
                </p>
                <ul className="mt-3 flex flex-col gap-2.5 sm:gap-2">
                  {audits.map((audit) => {
                    const domain = audit.website?.domain ?? "Unknown store";
                    const href = auditOpenPath(audit);
                    const rescanUrl = audit.website?.url
                      ? `${ROUTES.scanner}?url=${encodeURIComponent(audit.website.url)}`
                      : ROUTES.scanner;
                    return (
                      <li
                        key={audit.id}
                        className="group shrink-0 rounded-2xl border border-[#e5e7eb] bg-white/90 p-3.5 shadow-sm transition-[border-color,box-shadow] hover:border-[#c4f542]/45 hover:shadow-[0_8px_20px_rgba(17,17,17,0.06)] sm:rounded-xl sm:p-0 sm:px-4 sm:py-3.5 md:py-4"
                      >
                        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[15px] font-semibold leading-snug text-[#111111] sm:text-sm">
                              {domain}
                            </p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-2 sm:mt-1">
                              <StatusBadge status={audit.status} />
                              {typeof audit.overall_score === "number" ? (
                                <span className="rounded-full bg-[#f4f5f3] px-2 py-0.5 text-[11px] font-medium tabular-nums text-[#505b3b] sm:bg-transparent sm:px-0 sm:text-[12px] sm:text-[#6b7280]">
                                  Score {Math.round(audit.overall_score)}
                                </span>
                              ) : null}
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
                            <Link
                              href={href}
                              className="inline-flex min-h-[2.75rem] items-center justify-center rounded-xl border border-[#e5e7eb] bg-[#f4f5f3] px-3 text-xs font-semibold text-[#111111] transition-colors hover:border-[#111111]/15 hover:bg-white sm:min-h-0 sm:rounded-lg sm:px-2.5 sm:py-1"
                            >
                              {toHeadingCase("Open")}
                            </Link>
                            <Link
                              href={rescanUrl}
                              className="inline-flex min-h-[2.75rem] items-center justify-center gap-1 rounded-xl bg-[#c4f542] px-3 text-xs font-semibold text-[#111111] shadow-sm transition-opacity hover:opacity-90 sm:min-h-0 sm:rounded-lg sm:px-2.5 sm:py-1"
                            >
                              <RotateCw className="h-3.5 w-3.5 sm:h-3 sm:w-3" {...lucideDefaults} />
                              {toHeadingCase("Rescan")}
                            </Link>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                {auditTotal > RECENT_AUDIT_LIMIT ? (
                  <p className="mt-3 text-center text-xs text-[#6b7280]">
                    {auditTotal - RECENT_AUDIT_LIMIT} more in{" "}
                    <Link
                      href={ROUTES.history}
                      className="font-semibold text-[#3f6212] underline underline-offset-2"
                    >
                      {toHeadingCase("History")}
                    </Link>
                  </p>
                ) : null}
              </div>
            )}

            {websites.length > 0 && (
              <div className="mt-auto shrink-0 border-t border-[#c4f542]/20 pt-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6b7280]">
                  Saved stores
                </p>
                <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {websites.map((site) => (
                    <li key={site.id} className="min-w-0">
                      <Link
                        href={`${ROUTES.scanner}?url=${encodeURIComponent(site.url)}`}
                        className="flex min-h-[2.85rem] items-center rounded-xl border border-[#e5e7eb] bg-white/90 px-3.5 py-2.5 text-[13px] font-medium text-[#111111] transition-all hover:border-[#c4f542]/50 hover:bg-[#eef6c4]/60 sm:min-h-[2.75rem] sm:px-3 sm:py-2 sm:text-xs"
                      >
                        <span className="truncate">{site.display_name ?? site.domain}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}