"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { History, RotateCw } from "lucide-react";

import { auditOpenPath, fetchAudits, type Audit } from "@/api/audits";
import { fetchWebsites, type Website } from "@/api/websites";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

const RECENT_AUDIT_LIMIT = 12;
const RECENT_STORE_LIMIT = 16;

export function ScannerRecentActivity({ className }: { className?: string }) {
  const [audits, setAudits] = useState<Audit[]>([]);
  const [websites, setWebsites] = useState<Website[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [auditData, siteData] = await Promise.all([fetchAudits(), fetchWebsites()]);
      setAudits(auditData.items.slice(0, RECENT_AUDIT_LIMIT));
      setWebsites(
        siteData.items.filter((w) => !w.archived_at).slice(0, RECENT_STORE_LIMIT),
      );
    } catch {
      setAudits([]);
      setWebsites([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const showEmpty = !loading && audits.length === 0 && websites.length === 0;

  return (
    <section
      className={cn(
        "dash-in dash-d4 flex min-h-[min(24rem,60vh)] flex-1 flex-col overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white lg:min-h-0",
        className,
      )}
      aria-labelledby="scanner-recent-heading"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5e7eb] px-5 py-4 sm:px-6">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-[#111111]" {...lucideDefaults} />
          <h2 id="scanner-recent-heading" className="text-sm font-semibold text-[#111111]">
            Recent activity
          </h2>
        </div>
        <Link
          href={ROUTES.history}
          className="text-xs font-semibold text-[#111111] underline decoration-[#111111]/25 underline-offset-4 hover:decoration-[#111111]"
        >
          View all
        </Link>
      </div>

      <div className="flex min-h-0 flex-1 flex-col p-5 sm:p-6">
        {loading ? (
          <p className="text-sm text-[#6b7280]">Loading recent scans…</p>
        ) : showEmpty ? (
          <p className="text-sm leading-6 text-[#6b7280]">
            No scans yet. Start your first checklist run with the form above — reports will show up
            here and in{" "}
            <Link href={ROUTES.history} className="font-medium text-[#111111] underline underline-offset-2">
              History
            </Link>
            .
          </p>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-0">
            {audits.length > 0 && (
              <div className="flex min-h-0 flex-1 flex-col">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6b7280]">
                  Latest audits
                </p>
                <ul className="mt-3 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-0.5 [-ms-overflow-style:none] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5">
                  {audits.map((audit) => {
                    const domain = audit.website?.domain ?? "Unknown store";
                    const href = auditOpenPath(audit);
                    const rescanUrl = audit.website?.url
                      ? `${ROUTES.scanner}?url=${encodeURIComponent(audit.website.url)}`
                      : ROUTES.scanner;
                    return (
                      <li
                        key={audit.id}
                        className="group flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e5e7eb] bg-[#f4f5f3]/50 px-4 py-3.5 transition-colors hover:border-[#111111]/12 hover:bg-white sm:py-4"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#111111]">{domain}</p>
                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            <StatusBadge status={audit.status} />
                            {typeof audit.overall_score === "number" && (
                              <span className="text-[12px] text-[#6b7280]">
                                Score {Math.round(audit.overall_score)}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex shrink-0 gap-2">
                          <Link
                            href={href}
                            className="rounded-lg border border-[#e5e7eb] bg-white px-2.5 py-1 text-xs font-semibold text-[#111111] transition-colors hover:border-[#111111]/20"
                          >
                            Open
                          </Link>
                          <Link
                            href={rescanUrl}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#111111] px-2.5 py-1 text-xs font-semibold text-[#f4f5f3] transition-opacity hover:opacity-90"
                          >
                            <RotateCw className="h-3 w-3" {...lucideDefaults} />
                            Rescan
                          </Link>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {websites.length > 0 && (
              <div className="mt-auto shrink-0 border-t border-[#e5e7eb] pt-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6b7280]">
                  Saved stores
                </p>
                <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {websites.map((site) => (
                    <li key={site.id} className="min-w-0">
                      <Link
                        href={`${ROUTES.scanner}?url=${encodeURIComponent(site.url)}`}
                        className="flex min-h-[2.75rem] items-center rounded-xl border border-[#e5e7eb] bg-white px-3 py-2 text-xs font-medium text-[#111111] transition-all hover:border-[#c4f542] hover:bg-[#eef6c4]/80"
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