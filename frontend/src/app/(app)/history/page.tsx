"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import {
  auditOpenPath,
  fetchAudits,
  type Audit,
} from "@/api/audits";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ROUTES } from "@/constants/routes";

export default function HistoryPage() {
  const [items, setItems] = useState<Audit[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
    void load();
  }, [load]);

  return (
    <AppShell title="History" description="Previous audit runs">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-[var(--muted)]">
          {loading ? "Loading..." : `${total} audit${total === 1 ? "" : "s"}`}
        </p>
        <Link
          href={ROUTES.scanner}
          className="text-sm font-medium text-[var(--primary)] hover:underline"
        >
          Start a scan
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-[var(--muted)]">Loading history...</p>
      ) : error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : items.length === 0 ? (
        <EmptyState
          title="No audit history"
          description="Start a scan from a website or the scanner to see runs here."
          actionLabel="Start a scan"
          actionHref={ROUTES.scanner}
        />
      ) : (
        <ul className="space-y-3">
          {items.map((audit) => {
            const href = auditOpenPath(audit);
            const openLabel =
              audit.status === "completed"
                ? "Overview"
                : audit.status === "failed"
                  ? "Details"
                  : "Progress";
            return (
              <li
                key={audit.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)] p-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-[var(--foreground)]">
                      {audit.website?.display_name ??
                        audit.website?.domain ??
                        "Website"}
                    </p>
                    <StatusBadge status={audit.status} />
                    {audit.overall_score != null ? (
                      <span className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-xs font-semibold tabular-nums text-[var(--foreground)]">
                        {Number(audit.overall_score).toFixed(0)}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 truncate text-sm text-[var(--muted)]">
                    {audit.website?.url}
                  </p>
                  <p className="mt-2 text-xs text-[var(--muted)]">
                    {new Date(audit.created_at).toLocaleString()}
                    {audit.overall_score != null
                      ? ` · Score ${Number(audit.overall_score).toFixed(1)}`
                      : ` · ${audit.progress}%`}
                  </p>
                </div>
                <Link
                  href={href}
                  className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--surface)]"
                >
                  {openLabel}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </AppShell>
  );
}
