"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { History, RotateCw } from "lucide-react";

import { auditOpenPath, fetchAudits, type Audit } from "@/api/audits";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { toHeadingCase } from "@/lib/headingCase";
import { scannerTheme } from "@/components/scanner/scannerTheme";
import { cn } from "@/lib/utils";

const RECENT_AUDIT_LIMIT = 9;

export function ScannerRecentActivity({
  className,
}: {
  className?: string;
  embedded?: boolean;
}) {
  const [audits, setAudits] = useState<Audit[]>([]);
  const [auditTotal, setAuditTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isLoading: authLoading, isAuthenticated } = useAuth();

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const auditData = await fetchAudits(RECENT_AUDIT_LIMIT);
      setAudits(auditData.items.slice(0, RECENT_AUDIT_LIMIT));
      setAuditTotal(auditData.total ?? auditData.items.length);
      setError(null);
    } catch {
      setError("unavailable");
      setAudits([]);
      setAuditTotal(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) {
      return;
    }
    if (!isAuthenticated) {
      setLoading(false);
      setError("Not authenticated");
      setAudits([]);
      return;
    }
    void load();
  }, [authLoading, isAuthenticated, load]);

  const showEmpty = !loading && !error && audits.length === 0;

  return (
    <section
      className={cn(
        scannerTheme.outlineSection,
        "group/scanner-recent flex w-full flex-col",
        className,
      )}
      aria-labelledby="scanner-recent-heading"
    >
      <div
        className={cn(
          "relative flex flex-wrap items-center justify-between gap-2 border-b border-[#eef6c4] bg-white px-4 py-3 transition-colors duration-300 group-hover/scanner-recent:bg-[#fcfef8] dark:border-[#333338] dark:bg-[#171717] dark:group-hover/scanner-recent:bg-[#1a1c1a] sm:px-5 sm:py-4 md:px-6",
        )}
      >
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "h-8 w-8 transition-transform duration-300 group-hover/scanner-recent:scale-110",
              scannerTheme.iconBadge,
            )}
          >
            <History className="h-4 w-4" {...lucideDefaults} />
          </span>
          <h2
            id="scanner-recent-heading"
            className={cn(
              "text-sm transition-colors duration-300 group-hover/scanner-recent:text-[#3f6212] dark:group-hover/scanner-recent:text-[#d9f99d]",
              scannerTheme.title,
            )}
          >
            {toHeadingCase("Recent activity")}
          </h2>
        </div>
        <Link
          href={ROUTES.history}
          className="rounded-md text-xs font-semibold text-[#505b3b] underline decoration-[#637a1c]/40 underline-offset-4 transition-[transform,color,background-color,box-shadow] duration-200 hover:-translate-y-px hover:bg-[#eef6c4]/70 hover:px-2 hover:py-0.5 hover:text-[#111111] hover:decoration-[#637a1c] hover:shadow-[0_2px_10px_rgba(196,245,66,0.12)] dark:text-[#d4d4d8] dark:hover:bg-[#2a3218] dark:hover:text-[#e8ff9a]"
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
                className="h-[4.75rem] shrink-0 animate-pulse rounded-[10px] border border-[#e5e7eb] bg-white/80 sm:h-14 sm:rounded-[10px]"
              />
            ))}
          </div>
        ) : error === "Not authenticated" ? (
          <p className="text-sm leading-6 text-[#6b7280]">
            {toHeadingCase("Sign in to see saved stores and scan history.")}{" "}
            <Link href={ROUTES.login} className="font-medium text-[#3f6212] underline underline-offset-2">
              {toHeadingCase("Sign in")}
            </Link>
          </p>
        ) : showEmpty || error ? (
          <div className="flex flex-col">
            <p className="text-sm leading-6 text-[#6b7280] dark:text-[#a1a1aa]">
              {toHeadingCase(
                "No scans yet. Start your first checklist run with the form above — reports will show up here and in",
              )}{" "}
              <Link
                href={ROUTES.history}
                className="font-medium text-[#3f6212] underline underline-offset-2 dark:text-[#c4f542]"
              >
                History
              </Link>
              .
            </p>
            {error ? (
              <button
                type="button"
                onClick={() => void load()}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#e5e7eb] bg-white px-3 py-1.5 text-xs font-semibold text-[#111111] transition-colors hover:border-[#c4f542]/50 hover:bg-[#eef6c4]/50 dark:border-[#3f3f46] dark:bg-[#141416] dark:text-[#fafafa]"
              >
                <RotateCw className="h-3 w-3" {...lucideDefaults} />
                {toHeadingCase("Refresh")}
              </button>
            ) : null}
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-0">
            {audits.length > 0 && (
              <div className="flex min-h-0 flex-1 flex-col">
                <p className="text-[11px] font-semibold text-[#6b7280]">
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
                        className={cn(
                          "group shrink-0 p-3.5 sm:rounded-[10px] sm:p-0 sm:px-4 sm:py-3.5 md:py-4",
                          scannerTheme.listRow,
                        )}
                      >
                        <div className="relative z-[1] flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[15px] font-semibold leading-snug text-[#111111] transition-colors duration-200 group-hover/scanner-row:text-[#0f172a] sm:text-sm dark:text-[#fafafa] dark:group-hover/scanner-row:text-[#e8ff9a]">
                              {domain}
                            </p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-2 sm:mt-1">
                              <StatusBadge status={audit.status} />
                              {typeof audit.overall_score === "number" ? (
                                <span className="rounded-full bg-[#f4f5f3] px-2 py-0.5 text-[11px] font-medium tabular-nums text-[#505b3b] sm:bg-transparent sm:px-0 sm:text-[12px] sm:text-[#6b7280]">
                                  {toHeadingCase(`Score ${Math.round(audit.overall_score)}`)}
                                </span>
                              ) : null}
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
                            <Link
                              href={href}
                              className="relative z-[1] inline-flex min-h-[2.75rem] items-center justify-center rounded-[10px] border border-[#e5e7eb] bg-[#f4f5f3] px-3 text-xs font-semibold text-[#111111] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c4f542]/55 hover:bg-white hover:shadow-[0_6px_16px_rgba(17,17,17,0.1)] sm:min-h-0 sm:rounded-lg sm:px-2.5 sm:py-1 dark:border-[#3f3f46] dark:bg-[#141416] dark:text-[#fafafa] dark:hover:border-[#c4f542]/45 dark:hover:bg-[#0a0a0a] dark:hover:text-[#c4f542] dark:hover:shadow-[0_0_20px_rgba(196,245,66,0.15)]"
                            >
                              {toHeadingCase("Open")}
                            </Link>
                            <Link
                              href={rescanUrl}
                              className="relative z-[1] inline-flex min-h-[2.75rem] items-center justify-center gap-1 rounded-[10px] border border-transparent bg-[#c4f542] px-3 text-xs font-semibold text-[#111111] shadow-[0_4px_14px_rgba(196,245,66,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.02] hover:border-[#e8ff9a] hover:bg-[#d9f99d] hover:shadow-[0_8px_24px_rgba(196,245,66,0.5)] sm:min-h-0 sm:rounded-lg sm:px-2.5 sm:py-1"
                            >
                              <RotateCw className="h-3.5 w-3.5 transition-transform duration-500 group-hover/scanner-row:rotate-180 sm:h-3 sm:w-3" {...lucideDefaults} />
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
                    {toHeadingCase(`${auditTotal - RECENT_AUDIT_LIMIT} more in`)}{" "}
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

          </div>
        )}
      </div>
    </section>
  );
}