"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  auditDetailPath,
  fetchAuditById,
  fetchAuditPages,
  type Audit,
  type AuditPage,
  type AuditPageType,
} from "@/api/audits";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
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
        "inline-flex rounded-md px-2 py-1 text-xs font-medium capitalize",
        resolved === "home" && "bg-[#c4f542] text-[#111111] ring-1 ring-[#b0e030]",
        resolved === "product" && "bg-[#f0f1ef] text-[#111111] ring-1 ring-[#e5e7eb]",
        resolved === "cart" && "bg-[#fff7ed] text-[#9a3412] ring-1 ring-[#fed7aa]",
        resolved === "other" &&
          "bg-[var(--surface)] text-[var(--muted)] ring-1 ring-[var(--border)]",
      )}
    >
      {pageTypeLabel(resolved)}
    </span>
  );
}

export default function AuditPagesClient() {
  const params = useParams<{ id: string }>();
  const auditId = params.id;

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

  return (
    <AppShell
      title="Crawled store pages"
      description={
        audit?.website?.domain
          ? `${audit.website.domain} · home / product / cart priority`
          : "Shopify crawl page list"
      }
    >
      <div className="mb-4 flex flex-wrap gap-3">
        <Button href={auditDetailPath(auditId)} variant="secondary">
          Back to overview
        </Button>
        <Button href={ROUTES.history} variant="secondary">
          History
        </Button>
      </div>

      {loading ? (
        <p className="text-sm text-[var(--muted)]">Loading pages...</p>
      ) : error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : pages.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">
          No pages recorded for this audit.
        </p>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 text-xs text-[var(--muted)]">
            <span className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-1.5">
              Home {typeCounts.home}
            </span>
            <span className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-1.5">
              Product {typeCounts.product}
            </span>
            <span className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-1.5">
              Cart {typeCounts.cart}
            </span>
            <span className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-1.5">
              Other {typeCounts.other}
            </span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--background)]">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--surface)] text-xs uppercase tracking-wide text-[var(--muted)]">
                <tr>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Depth</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">URL</th>
                  <th className="px-4 py-3 font-medium">HTTP</th>
                </tr>
              </thead>
              <tbody>
                {sortedPages.map((page) => (
                  <tr
                    key={page.id}
                    className="border-b border-[var(--border)] last:border-b-0"
                  >
                    <td className="px-4 py-3">
                      <PageTypeBadge type={page.page_type} />
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[var(--muted)]">
                      {page.depth}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-[var(--surface)] px-2 py-1 text-xs">
                        {page.status}
                      </span>
                      {page.error_code ? (
                        <span className="ml-2 text-xs text-red-600">
                          {page.error_code}
                        </span>
                      ) : null}
                    </td>
                    <td className="max-w-[220px] truncate px-4 py-3">
                      {page.title ?? "—"}
                    </td>
                    <td className="max-w-[360px] px-4 py-3">
                      <Link
                        href={page.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block truncate text-[var(--primary)] hover:underline"
                      >
                        {page.url}
                      </Link>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[var(--muted)]">
                      {page.status_code ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppShell>
  );
}
