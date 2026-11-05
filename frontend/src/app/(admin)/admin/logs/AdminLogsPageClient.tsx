"use client";

import Link from "next/link";
import {
  Fragment,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { AdminShell } from "@/components/admin/AdminShell";
import {
  fetchAdminLogs,
  type AdminLogItem,
  type AdminLogStats,
} from "@/api/admin";
import { ROUTES } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

import "../admin-logs-responsive.css";

const ACTION_FILTERS = [
  { value: "", label: "All" },
  { value: "enable", label: "Enable" },
  { value: "disable", label: "Disable" },
  { value: "bulk", label: "Bulk" },
  { value: "retry", label: "Retry" },
] as const;

const RANGE_FILTERS = [
  { value: "", label: "All Time" },
  { value: "today", label: "Today" },
  { value: "7d", label: "7d" },
  { value: "30d", label: "30d" },
] as const;

const PAGE_SIZE = 20;

function actionBadgeClass(action: string) {
  if (action.includes("disable")) {
    return "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300";
  }
  if (action.includes("enable")) {
    return "bg-[#c4f542] text-black";
  }
  if (action.includes("retry")) {
    return "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300";
  }
  if (action.includes("bulk")) {
    return "bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300";
  }
  return "bg-[#f3f4f6] text-[#111111] dark:bg-[#27272a] dark:text-[#e4e4e7]";
}

function isUserTarget(log: AdminLogItem) {
  return log.target_type === "user" && Boolean(log.target_id);
}

function downloadLogsCsv(rows: AdminLogItem[]) {
  const header = [
    "id",
    "created_at",
    "actor_email",
    "action",
    "target_type",
    "target_id",
    "note",
  ];
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = [
    header.join(","),
    ...rows.map((l) =>
      [
        l.id,
        l.created_at,
        escape(l.actor_email ?? ""),
        escape(l.action),
        l.target_type,
        l.target_id ?? "",
        escape(l.note ?? ""),
      ].join(","),
    ),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `signalcart-admin-logs-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="al-stat">
      <p className="al-stat-label">{toHeadingCase(label)}</p>
      <p className="al-stat-value">{value}</p>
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

function TargetCell({ log }: { log: AdminLogItem }) {
  return (
    <span className="text-xs text-[#6b7280] dark:text-[#a1a1aa]">
      <span>{toHeadingCase(log.target_type)}</span>
      {log.target_id ? (
        isUserTarget(log) ? (
          <>
            {" "}
            <Link
              href={`${ROUTES.adminUsers}/${log.target_id}`}
              className="font-semibold text-[#111111] underline-offset-2 hover:underline dark:text-[#fafafa]"
            >
              {log.target_id.slice(0, 8)}…
            </Link>
          </>
        ) : (
          <span className="text-[#111111] dark:text-[#e4e4e7]">
            {" "}
            {log.target_id.slice(0, 8)}…
          </span>
        )
      ) : null}
    </span>
  );
}

function MetaBlock({ meta }: { meta: Record<string, unknown> }) {
  return (
    <pre className="mt-2 overflow-x-auto rounded-xl border border-[#e5e7eb] bg-white p-2.5 text-[11px] leading-relaxed text-[#111111] dark:border-[#2a2a2a] dark:bg-[#0a0a0a] dark:text-[#e4e4e7] sm:p-3">
      {JSON.stringify(meta, null, 2)}
    </pre>
  );
}

export default function AdminLogsPageClient() {
  const [q, setQ] = useState("");
  const [action, setAction] = useState("");
  const [range, setRange] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<AdminLogItem[]>([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState<AdminLogStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminLogs({
        q: q || undefined,
        action: action || undefined,
        range: range || undefined,
        limit: PAGE_SIZE,
        offset: (page - 1) * PAGE_SIZE,
      });
      setItems(res.items);
      setTotal(res.total);
      setStats(res.stats);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load logs");
    } finally {
      setLoading(false);
    }
  }, [q, action, range, page]);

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

  function toggleExpand(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <AdminShell
      title="Admin Action Log"
      description="Who changed what — disable/enable and future ops actions."
    >
      <div className="admin-logs">
      <div className="al-stats">
        <StatCard label="Total Events" value={stats?.events_total ?? "—"} />
        <StatCard label="Today" value={stats?.events_today ?? "—"} />
        <StatCard label="Disables" value={stats?.disables ?? "—"} />
        <StatCard
          label="Enables / Retries"
          value={stats ? `${stats.enables} / ${stats.retries}` : "—"}
        />
      </div>

      <div className="al-toolbar">
        <input
          value={q}
          onChange={(e) => {
            setPage(1);
            setQ(e.target.value);
          }}
          placeholder="Search actor, action, note…"
          className="al-search focus:border-[#111111] dark:focus:border-[#c4f542]"
        />
        <div className="al-toolbar-row">
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="rounded-xl border border-[#e5e7eb] bg-white px-3 py-2 text-xs font-bold text-[#111111] disabled:opacity-50 dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:text-[#fafafa]"
          >
            {loading ? "Refreshing…" : "Refresh"}
          </button>
          <button
            type="button"
            onClick={() => downloadLogsCsv(items)}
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

      <div className="al-filters">
        {ACTION_FILTERS.map((f) => (
          <FilterPill
            key={f.value || "action-all"}
            active={action === f.value}
            onClick={() => {
              setPage(1);
              setAction(f.value);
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
      <div className="al-cards">
        {loading ? (
          <p className="rounded-[14px] border border-[#e5e7eb] bg-white px-3 py-4 text-sm text-[#6b7280] dark:border-[#2a2a2a] dark:bg-[#141414] dark:text-[#a1a1aa]">
            Loading…
          </p>
        ) : items.length === 0 ? (
          <p className="rounded-[14px] border border-[#e5e7eb] bg-white px-3 py-4 text-sm text-[#6b7280] dark:border-[#2a2a2a] dark:bg-[#141414] dark:text-[#a1a1aa]">
            No admin actions yet.
          </p>
        ) : (
          items.map((log) => {
            const open = expanded.has(log.id);
            return (
              <article
                key={log.id}
                className="min-w-0 rounded-[14px] border border-[#e5e7eb] bg-white p-3 dark:border-[#2a2a2a] dark:bg-[#141414]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#111111] dark:text-[#fafafa]">
                      {log.actor_email ?? "unknown"}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#6b7280] dark:text-[#a1a1aa]">
                      {new Date(log.created_at).toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                      actionBadgeClass(log.action),
                    )}
                  >
                    {toHeadingCase(log.action.replaceAll(".", " "))}
                  </span>
                </div>
                <div className="mt-2 space-y-1 text-[11px] text-[#6b7280] dark:text-[#a1a1aa]">
                  <p>
                    <span className="font-semibold text-[#111111] dark:text-[#e4e4e7]">
                      Target
                    </span>{" "}
                    <TargetCell log={log} />
                  </p>
                  <p className="break-words">
                    <span className="font-semibold text-[#111111] dark:text-[#e4e4e7]">
                      Note
                    </span>{" "}
                    {log.note || "—"}
                  </p>
                </div>
                {log.meta ? (
                  <div className="mt-2.5">
                    <button
                      type="button"
                      onClick={() => toggleExpand(log.id)}
                      className="rounded-lg border border-[#e5e7eb] px-2.5 py-1 text-[10px] font-bold text-[#111111] dark:border-[#3f3f46] dark:text-[#fafafa]"
                    >
                      {open ? "Hide" : "Meta"}
                    </button>
                    {open ? <MetaBlock meta={log.meta} /> : null}
                  </div>
                ) : null}
              </article>
            );
          })
        )}
      </div>

      {/* Desktop table — visible from 768+ via CSS */}
      <div className="al-table-wrap">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-[#f4f5f3] text-xs font-semibold tracking-wide text-[#6b7280] dark:bg-[#1a1a1a] dark:text-[#a1a1aa]">
            <tr>
              <th className="px-4 py-3">When</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Target</th>
              <th className="px-4 py-3">Note</th>
              <th className="px-4 py-3">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f3f4f6] dark:divide-[#27272a]">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-[#6b7280] dark:text-[#a1a1aa]">
                  Loading…
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-[#6b7280] dark:text-[#a1a1aa]">
                  No admin actions yet.
                </td>
              </tr>
            ) : (
              items.map((log) => {
                const open = expanded.has(log.id);
                return (
                  <Fragment key={log.id}>
                    <tr className="hover:bg-[#f4f5f3] dark:hover:bg-[#1f1f1f]">
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-[#6b7280] dark:text-[#a1a1aa]">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-[#111111] dark:text-[#fafafa]">
                        {log.actor_email ?? "unknown"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                            actionBadgeClass(log.action),
                          )}
                        >
                          {toHeadingCase(log.action.replaceAll(".", " "))}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <TargetCell log={log} />
                      </td>
                      <td className="max-w-[240px] px-4 py-3 text-xs text-[#111111] dark:text-[#e4e4e7]">
                        {log.note || "—"}
                      </td>
                      <td className="px-4 py-3">
                        {log.meta ? (
                          <button
                            type="button"
                            onClick={() => toggleExpand(log.id)}
                            className="rounded-lg border border-[#e5e7eb] px-2.5 py-1 text-[10px] font-bold text-[#111111] dark:border-[#3f3f46] dark:text-[#fafafa]"
                          >
                            {open ? "Hide" : "Meta"}
                          </button>
                        ) : (
                          <span className="text-[10px] font-semibold text-[#9ca3af]">
                            —
                          </span>
                        )}
                      </td>
                    </tr>
                    {open && log.meta ? (
                      <tr className="bg-[#fafafa] dark:bg-[#121212]">
                        <td colSpan={6} className="px-4 py-3">
                          <MetaBlock meta={log.meta} />
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="al-pager">
        <p className="text-xs text-[#6b7280] sm:text-sm dark:text-[#a1a1aa]">
          {total === 0
            ? "No events"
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
