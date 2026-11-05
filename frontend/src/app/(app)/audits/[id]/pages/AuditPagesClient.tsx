"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, FileStack, RefreshCw } from "lucide-react";

import {
  fetchAuditById,
  fetchAuditPages,
  type Audit,
  type AuditPage,
  type AuditPageType,
} from "@/api/audits";
import {
  ReportShell,
  useReportChrome,
  useSendAdminToAdminReport,
} from "@/components/audit/reportChrome";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { Button } from "@/components/ui/Button";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const PAGE_TYPE_ORDER: Record<string, number> = {
  home: 0,
  product: 1,
  cart: 2,
  other: 3,
};

function pageTypeLabel(type: string | undefined): string {
  switch (type) {
    case "home":
      return "Home";
    case "product":
      return "Product";
    case "cart":
      return "Cart";
    default:
      return "Other";
  }
}

function PageTypeBadge({ type }: { type?: AuditPageType | string }) {
  const resolved = type || "other";
  return (
    <span
      className={cn(
        "inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize",
        resolved === "home" && "bg-[#c4f542] text-[#111111]",
        resolved === "product" && "bg-[#f4f5f3] text-[#111111] ring-1 ring-[#e5e7eb]",
        resolved === "cart" && "bg-[#fff7ed] text-[#9a3412] ring-1 ring-[#fed7aa]",
        resolved === "other" && "bg-[#f4f5f3] text-[#6b7280] ring-1 ring-[#e5e7eb]",
      )}
    >
      {pageTypeLabel(resolved)}
    </span>
  );
}

function httpTone(code: number | null | undefined) {
  if (code == null) return "text-[#6b7280]";
  if (code >= 200 && code < 300) return "font-semibold text-[#3f6212]";
  if (code >= 400) return "font-semibold text-[#b91c1c]";
  return "text-[#9a3412]";
}

function StatChip({
  label,
  count,
  accent,
}: {
  label: string;
  count: number;
  accent?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-[10px] border px-3 py-1.5 text-xs font-medium",
        accent
          ? "border-[#c4f542]/50 bg-[#eef6c4]/80 text-[#111111]"
          : "border-[#e5e7eb] bg-white text-[#6b7280]",
      )}
    >
      {toHeadingCase(label)}
      <span className="tabular-nums font-semibold text-[#111111]">{count}</span>
    </span>
  );
}

export default function AuditPagesClient() {
  const params = useParams<{ id: string }>();
  const auditId = params.id;
  const { detailPath, listPath, listLabel } = useReportChrome();
  const leavingForAdmin = useSendAdminToAdminReport();

  const [audit, setAudit] = useState<Audit | null>(null);
  const [pages, setPages] = useState<AuditPage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [auditData, pagesData] = await Promise.all([
        fetchAuditById(auditId),
        fetchAuditPages(auditId),
      ]);
      setAudit(auditData);
      setPages(pagesData.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load pages");
    } finally {
      setLoading(false);
    }
  }, [auditId]);

  useEffect(() => {
    void load();
  }, [load]);

  const sortedPages = useMemo(() => {
    return [...pages].sort((a, b) => {
      const ta = PAGE_TYPE_ORDER[a.page_type || "other"] ?? 3;
      const tb = PAGE_TYPE_ORDER[b.page_type || "other"] ?? 3;
      if (ta !== tb) return ta - tb;
      return a.depth - b.depth;
    });
  }, [pages]);

  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {
      home: 0,
      product: 0,
      cart: 0,
      other: 0,
    };
    for (const page of pages) {
      const key = page.page_type || "other";
      counts[key] = (counts[key] ?? 0) + 1;
    }
    return counts;
  }, [pages]);

  const domain = audit?.website?.domain ?? audit?.website?.display_name ?? "Store";

  if (leavingForAdmin) {
    return (
      <div className="px-4 py-10 text-sm text-[#6b7280] dark:text-[#a1a1aa]">
        Opening this report in admin…
      </div>
    );
  }

  return (
    <ReportShell title="Crawled pages" description="">
      <section className="app-lower-surface dash-in overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-[#e5e7eb] px-5 py-5 sm:flex-row sm:items-start sm:justify-between sm:px-6">
          <div className="min-w-0">
            <Link
              href={detailPath(auditId)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6b7280] transition-colors hover:text-[#111111]"
            >
              <ArrowLeft className="h-4 w-4" {...lucideDefaults} />
              {toHeadingCase("Back to report")}
            </Link>
            <div className="mt-4 flex items-center gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#111111] text-[#c4f542]">
                <FileStack className="h-4 w-4" {...lucideDefaults} />
              </span>
              <div>
                <h1 className="text-xl font-semibold tracking-tight text-[#111111] sm:text-2xl">
                  {toHeadingCase("Crawled pages")}
                </h1>
                <p className="mt-0.5 text-sm text-[#6b7280]">
                  {domain} · {loading ? "…" : `${pages.length} URL${pages.length === 1 ? "" : "s"}`}
                </p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 sm:shrink-0">
            <Button href={listPath} variant="secondary" size="sm">
              {toHeadingCase(listLabel)}
            </Button>
            <button
              type="button"
              onClick={() => void load()}
              disabled={loading}
              className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-[#e5e7eb] bg-white px-3 text-xs font-semibold text-[#111111] transition-colors hover:bg-[#f4f5f3] disabled:opacity-60"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} {...lucideDefaults} />
              {toHeadingCase("Refresh")}
            </button>
          </div>
        </div>

        <div className="px-5 py-5 sm:px-6">
          {loading ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-8 w-24 animate-pulse rounded-[10px] bg-[#e5e7eb]" />
                ))}
              </div>
              <div className="h-64 animate-pulse rounded-[10px] bg-[#f4f5f3]" />
            </div>
          ) : error ? (
            <div className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          ) : pages.length === 0 ? (
            <p className="rounded-[10px] border border-dashed border-[#e5e7eb] bg-[#f4f5f3]/50 px-4 py-10 text-center text-sm text-[#6b7280]">
              No pages recorded for this audit.
            </p>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <StatChip label="Home" count={typeCounts.home} accent />
                <StatChip label="Product" count={typeCounts.product} />
                <StatChip label="Cart" count={typeCounts.cart} />
                <StatChip label="Other" count={typeCounts.other} />
              </div>

              <div className="overflow-hidden rounded-[10px] border border-[#e5e7eb] bg-white shadow-[0_8px_24px_rgba(17,17,17,0.04)]">
                <div className="overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="border-b border-[#e5e7eb] bg-[#f4f5f3]/80 text-[10px] font-bold uppercase tracking-[0.12em] text-[#6b7280]">
                      <tr>
                        <th className="px-4 py-3 font-bold">Type</th>
                        <th className="px-4 py-3 font-bold">Depth</th>
                        <th className="px-4 py-3 font-bold">Status</th>
                        <th className="px-4 py-3 font-bold">Title</th>
                        <th className="px-4 py-3 font-bold">URL</th>
                        <th className="px-4 py-3 font-bold">HTTP</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedPages.map((page, index) => (
                        <tr
                          key={page.id}
                          className={cn(
                            "border-b border-[#e5e7eb] last:border-b-0 transition-colors hover:bg-[#f4f5f3]/40",
                            index % 2 === 1 && "bg-[#fafaf9]/80",
                          )}
                        >
                          <td className="px-4 py-3">
                            <PageTypeBadge type={page.page_type} />
                          </td>
                          <td className="px-4 py-3 tabular-nums text-[#6b7280]">
                            {page.depth}
                          </td>
                          <td className="px-4 py-3">
                            <span className="rounded-md bg-[#f4f5f3] px-2 py-0.5 text-xs font-medium text-[#111111]">
                              {page.status}
                            </span>
                            {page.error_code ? (
                              <span className="ml-2 text-xs font-medium text-red-600">
                                {page.error_code}
                              </span>
                            ) : null}
                          </td>
                          <td className="max-w-[200px] truncate px-4 py-3 font-medium text-[#111111]">
                            {page.title ?? "—"}
                          </td>
                          <td className="max-w-[min(24rem,40vw)] px-4 py-3">
                            <Link
                              href={page.url}
                              target="_blank"
                              rel="noreferrer"
                              className="group inline-flex max-w-full items-center gap-1 truncate text-[#111111] underline decoration-[#c4f542]/40 underline-offset-2 hover:decoration-[#c4f542]"
                            >
                              <span className="truncate">{page.url}</span>
                              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-50 group-hover:opacity-100" {...lucideDefaults} />
                            </Link>
                          </td>
                          <td className={cn("px-4 py-3 tabular-nums", httpTone(page.status_code))}>
                            {page.status_code ?? "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </ReportShell>
  );
}