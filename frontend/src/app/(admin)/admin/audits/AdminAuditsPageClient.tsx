"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";

import { AdminShell } from "@/components/admin/AdminShell";
import {
  fetchAdminAudits,
  retryAdminAudit,
  type AdminAuditListItem,
  type AdminAuditPipelineItem,
  type AdminAuditStats,
} from "@/api/admin";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

import "../admin-audits-responsive.css";

const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "completed", label: "Completed" },
  { value: "failed", label: "Failed" },
  { value: "running", label: "Running" },
  { value: "queued", label: "Queued" },
  { value: "pending", label: "Pending" },
] as const;

const RANGE_FILTERS = [
  { value: "", label: "All Time" },
  { value: "today", label: "Today" },
  { value: "7d", label: "7d" },
  { value: "30d", label: "30d" },
] as const;

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "score_desc", label: "Score High → Low" },
  { value: "score_asc", label: "Score Low → High" },
] as const;

const PAGE_SIZE = 20;

const STATUS_BADGE: Record<string, string> = {
  completed:
    "bg-[#c4f542] text-[#111111]",
  failed:
    "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300",
  running:
    "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300",
  queued:
    "bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300",
  pending:
    "bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300",
};

function scoreClass(score: number | null) {
  if (score == null) return "text-[#9ca3af] dark:text-[#71717a]";
  if (score >= 70) return "text-emerald-600 dark:text-emerald-400";
  if (score >= 40) return "text-amber-600 dark:text-amber-400";
  return "text-red-600 dark:text-red-400";
}

function shortError(msg: string | null | undefined) {
  if (!msg) return "—";
  const clean = msg.replace(/^\[.*?\]\s*/, "").trim();
  return clean.length > 56 ? `${clean.slice(0, 56)}…` : clean;
}

function downloadAuditsCsv(rows: AdminAuditListItem[]) {
  const header = [
    "id",
    "domain",
    "user_email",
    "status",
    "score",
    "progress",
    "error",
    "created_at",
  ];
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = [
    header.join(","),
    ...rows.map((a) =>
      [
        a.id,
        escape(a.domain ?? ""),
        escape(a.user_email ?? ""),
        a.status,
        a.overall_score != null ? String(a.overall_score) : "",
        String(a.progress),
        escape(a.error_message ?? ""),
        a.created_at,
      ].join(","),
    ),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `signalcart-audits-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="aa-stat">
      <p className="aa-stat-label">{toHeadingCase(label)}</p>
      <p className="aa-stat-value">{value}</p>
    </div>
  );
}

function FilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full px-2.5 py-1 text-[11px] font-bold transition sm:px-3 sm:py-1.5 sm:text-xs",
        active
          ? "bg-[#c4f542] text-[#111111]"
          : "border border-[#e5e7eb] bg-white text-[#6b7280] dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:text-[#a1a1aa]",
      )}
    >
      {children}
    </button>
  );
}

function AuditRowActions({
  a,
  retryingId,
  onRetry,
}: {
  a: AdminAuditListItem;
  retryingId: string | null;
  onRetry: (a: AdminAuditListItem) => void;
}) {
  if (a.status === "completed") {
    return (
      <Link
        href={`/audits/${a.id}`}
        className="rounded-lg border border-[#e5e7eb] px-2.5 py-1 text-[10px] font-bold text-[#111111] dark:border-[#3f3f46] dark:text-[#fafafa]"
      >
        Open Report
      </Link>
    );
  }
  if (a.status === "failed" || a.status === "cancelled") {
    return (
      <button
        type="button"
        disabled={retryingId === a.id}
        onClick={() => onRetry(a)}
        className="rounded-lg border border-[#e5e7eb] px-2.5 py-1 text-[10px] font-bold text-[#111111] disabled:opacity-50 dark:border-[#3f3f46] dark:text-[#fafafa]"
      >
        {retryingId === a.id ? "…" : "Retry"}
      </button>
    );
  }
  return (
    <span className="text-[10px] font-semibold text-[#9ca3af]">—</span>
  );
}

export default function AdminAuditsPageClient() {
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [range, setRange] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<AdminAuditListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState<AdminAuditStats | null>(null);
  const [pipeline, setPipeline] = useState<AdminAuditPipelineItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [retryingId, setRetryingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminAudits({
        status: status || undefined,
        q: q || undefined,
        range: range || undefined,
        sort,
        limit: PAGE_SIZE,
        offset: (page - 1) * PAGE_SIZE,
      });
      setItems(res.items);
      setTotal(res.total);
      setStats(res.stats);
      setPipeline(res.pipeline ?? []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load audits");
    } finally {
      setLoading(false);
    }
  }, [status, q, range, sort, page]);

  useEffect(() => {
    let cancelled = false;
    const delay = q.trim() ? 220 : 0;
    const handle = window.setTimeout(() => {
      void (async () => {
        if (cancelled) return;
        await load();
      })();
    }, delay);
    return () => {
      cancelled = true;
      window.clearTimeout(handle);
    };
  }, [load]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const rangeStart = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, total);

  async function onRetry(a: AdminAuditListItem) {
    const ok = window.confirm(`Retry scan for ${a.domain ?? a.id.slice(0, 8)}?`);
    if (!ok) return;
    setRetryingId(a.id);
    try {
      await retryAdminAudit(a.id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Retry failed");
    } finally {
      setRetryingId(null);
    }
  }

  return (
    <AdminShell
      title="All Audits"
      description="Every scan on the platform — filter by status for support."
    >
      <div className="admin-audits">
      <div className="aa-stats">
        <StatCard label="Total" value={stats?.audits_total ?? "—"} />
        <StatCard label="Completed" value={stats?.audits_completed ?? "—"} />
        <StatCard label="Failed" value={stats?.audits_failed ?? "—"} />
        <StatCard label="Running" value={stats?.audits_running ?? "—"} />
      </div>

      <section className="aa-pipeline">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h2 className="aa-pipeline-title">Live Pipeline</h2>
            <p className="aa-pipeline-sub">
              Queued, pending, and running scans — not affected by filters below
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[#c4f542] px-2.5 py-0.5 text-[10px] font-bold text-black">
            {pipeline.length} Active
          </span>
        </div>
        {pipeline.length === 0 ? (
          <p className="mt-4 text-sm text-[#6b7280] dark:text-[#a1a1aa]">
            No scans in the pipeline right now.
          </p>
        ) : (
          <ul className="mt-3 space-y-2.5 sm:mt-4 sm:space-y-3">
            {pipeline.map((row) => {
              const isRunning = row.status === "running";
              const waiting = row.status === "queued" || row.status === "pending";
              return (
                <li
                  key={row.id}
                  className="min-w-0 rounded-xl border border-[#f3f4f6] px-2.5 py-2 dark:border-[#27272a] sm:px-3 sm:py-2.5"
                >
                  <div className="flex items-start justify-between gap-2 text-sm">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-[#111111] dark:text-[#fafafa]">
                        {row.domain ?? "Unknown domain"}
                      </p>
                      <p className="mt-0.5 flex min-w-0 flex-wrap items-center gap-1.5 text-[11px] text-[#6b7280] sm:text-xs dark:text-[#a1a1aa]">
                        <span className="truncate">{row.user_email ?? "—"}</span>
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold",
                            STATUS_BADGE[row.status] ??
                              "bg-[#f3f4f6] text-[#111111] dark:bg-[#27272a] dark:text-[#e4e4e7]",
                          )}
                        >
                          {toHeadingCase(row.status)}
                        </span>
                      </p>
                    </div>
                    <span className="shrink-0 tabular-nums text-xs font-semibold text-[#111111] dark:text-[#fafafa]">
                      {waiting
                        ? "Waiting"
                        : isRunning
                          ? `${row.progress}%`
                          : toHeadingCase(row.status)}
                    </span>
                  </div>
                  {isRunning ? (
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#f3f4f6] dark:bg-[#27272a]">
                      <div
                        className="h-full rounded-full bg-[#c4f542] transition-[width]"
                        style={{
                          width: `${Math.min(100, Math.max(0, row.progress))}%`,
                        }}
                      />
                    </div>
                  ) : waiting ? (
                    <p className="mt-2 text-[11px] leading-snug text-[#9ca3af] dark:text-[#71717a]">
                      Waiting for worker / Redis — progress starts when job runs
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="aa-toolbar">
        <input
          value={q}
          onChange={(e) => {
            setPage(1);
            setQ(e.target.value);
          }}
          placeholder="Search store or email…"
          className="aa-search focus:border-[#111111] dark:focus:border-[#c4f542]"
        />
        <div className="aa-toolbar-row">
          <select
            value={sort}
            onChange={(e) => {
              setPage(1);
              setSort(e.target.value);
            }}
            className="min-w-0 flex-1 rounded-xl border border-[#e5e7eb] bg-white px-3 py-2 text-xs font-semibold text-[#111111] min-[425px]:flex-none dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:text-[#fafafa]"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => downloadAuditsCsv(items)}
            disabled={items.length === 0}
            className="rounded-xl border border-[#e5e7eb] bg-white px-3 py-2 text-xs font-bold text-[#111111] disabled:opacity-50 dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:text-[#fafafa]"
          >
            Export CSV
          </button>
          <p className="text-xs text-[#6b7280] sm:text-sm dark:text-[#a1a1aa]">
            {total} matched
          </p>
        </div>
      </div>

      <div className="aa-filters">
        {STATUS_FILTERS.map((f) => (
          <FilterPill
            key={f.value || "all"}
            active={status === f.value}
            onClick={() => {
              setPage(1);
              setStatus(f.value);
            }}
          >
            {f.label}
          </FilterPill>
        ))}
        <span className="mx-0.5 hidden h-4 w-px self-center bg-[#e5e7eb] min-[425px]:inline-block dark:bg-[#3f3f46]" />
        {RANGE_FILTERS.map((f) => (
          <FilterPill
            key={f.value || "range-all"}
            active={range === f.value}
            onClick={() => {
              setPage(1);
              setRange(f.value);
            }}
          >
            {f.label}
          </FilterPill>
        ))}
      </div>

      {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}

      {/* Mobile cards — visible below 768 via CSS */}
      <div className="aa-cards">
        {loading ? (
          <p className="rounded-[14px] border border-[#e5e7eb] bg-white px-3 py-4 text-sm text-[#6b7280] dark:border-[#2a2a2a] dark:bg-[#141414] dark:text-[#a1a1aa]">
            Loading…
          </p>
        ) : items.length === 0 ? (
          <p className="rounded-[14px] border border-[#e5e7eb] bg-white px-3 py-4 text-sm text-[#6b7280] dark:border-[#2a2a2a] dark:bg-[#141414] dark:text-[#a1a1aa]">
            No audits found.
          </p>
        ) : (
          items.map((a) => (
            <article
              key={a.id}
              className="min-w-0 rounded-[14px] border border-[#e5e7eb] bg-white p-3 dark:border-[#2a2a2a] dark:bg-[#141414]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="break-all text-sm font-medium text-[#111111] dark:text-[#fafafa]">
                    {a.domain ?? a.id.slice(0, 8)}
                  </p>
                  <p className="truncate text-[11px] text-[#6b7280] dark:text-[#a1a1aa]">
                    {a.user_email}
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                    STATUS_BADGE[a.status] ??
                      "bg-[#f3f4f6] text-[#111111] dark:bg-[#27272a] dark:text-[#e4e4e7]",
                  )}
                >
                  {toHeadingCase(a.status)}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] text-[#6b7280] dark:text-[#a1a1aa]">
                <p>
                  <span className="font-semibold text-[#111111] dark:text-[#e4e4e7]">
                    Score
                  </span>{" "}
                  <span
                    className={cn(
                      "font-semibold tabular-nums",
                      scoreClass(
                        a.overall_score != null ? Number(a.overall_score) : null,
                      ),
                    )}
                  >
                    {a.overall_score != null
                      ? Number(a.overall_score).toFixed(1)
                      : "—"}
                  </span>
                </p>
                <p className="truncate">
                  <span className="font-semibold text-[#111111] dark:text-[#e4e4e7]">
                    When
                  </span>{" "}
                  {new Date(a.created_at).toLocaleString()}
                </p>
                {a.status === "failed" ? (
                  <p className="col-span-2 break-words">
                    <span className="font-semibold text-[#111111] dark:text-[#e4e4e7]">
                      Error
                    </span>{" "}
                    {shortError(a.error_message)}
                  </p>
                ) : null}
              </div>
              <div className="mt-2.5">
                <AuditRowActions
                  a={a}
                  retryingId={retryingId}
                  onRetry={(row) => void onRetry(row)}
                />
              </div>
            </article>
          ))
        )}
      </div>

      {/* Desktop table — visible from 768+ via CSS */}
      <div className="aa-table-wrap">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead className="bg-[#f4f5f3] text-xs font-semibold tracking-wide text-[#6b7280] dark:bg-[#1a1a1a] dark:text-[#a1a1aa]">
            <tr>
              <th className="px-4 py-3">Store</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">When</th>
              <th className="px-4 py-3">Error</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f3f4f6] dark:divide-[#27272a]">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-[#6b7280] dark:text-[#a1a1aa]">
                  Loading…
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-[#6b7280] dark:text-[#a1a1aa]">
                  No audits found.
                </td>
              </tr>
            ) : (
              items.map((a) => (
                <tr
                  key={a.id}
                  className="hover:bg-[#f4f5f3] dark:hover:bg-[#1f1f1f]"
                >
                  <td className="px-4 py-3 font-medium text-[#111111] dark:text-[#fafafa]">
                    {a.domain ?? a.id.slice(0, 8)}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#6b7280] dark:text-[#a1a1aa]">
                    {a.user_email}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                        STATUS_BADGE[a.status] ??
                          "bg-[#f3f4f6] text-[#111111] dark:bg-[#27272a] dark:text-[#e4e4e7]",
                      )}
                    >
                      {toHeadingCase(a.status)}
                    </span>
                  </td>
                  <td
                    className={cn(
                      "px-4 py-3 tabular-nums font-semibold",
                      scoreClass(
                        a.overall_score != null ? Number(a.overall_score) : null,
                      ),
                    )}
                  >
                    {a.overall_score != null
                      ? Number(a.overall_score).toFixed(1)
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#6b7280] dark:text-[#a1a1aa]">
                    {new Date(a.created_at).toLocaleString()}
                  </td>
                  <td className="max-w-[220px] px-4 py-3 text-xs text-[#6b7280] dark:text-[#a1a1aa]">
                    {a.status === "failed" ? shortError(a.error_message) : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <AuditRowActions
                      a={a}
                      retryingId={retryingId}
                      onRetry={(row) => void onRetry(row)}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="aa-pager">
        <p className="text-xs text-[#6b7280] sm:text-sm dark:text-[#a1a1aa]">
          {total === 0
            ? "No audits"
            : `Showing ${rangeStart}–${rangeEnd} of ${total}`}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-xl border border-[#e5e7eb] bg-white px-3 py-2 text-xs font-bold text-[#111111] disabled:opacity-40 dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:text-[#fafafa]"
          >
            Prev
          </button>
          <span className="min-w-[4.5rem] text-center text-xs font-bold tabular-nums text-[#111111] dark:text-[#fafafa]">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-xl border border-[#e5e7eb] bg-white px-3 py-2 text-xs font-bold text-[#111111] disabled:opacity-40 dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:text-[#fafafa]"
          >
            Next
          </button>
        </div>
      </div>
      </div>
    </AdminShell>
  );
}
