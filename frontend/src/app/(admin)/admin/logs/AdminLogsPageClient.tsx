"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Download,
  RefreshCw,
  ScrollText,
  Search,
  Shield,
} from "lucide-react";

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
  { value: "", label: "All actions" },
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

function FilterMenu({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const [shown, setShown] = useState(false);
  const [open, setOpen] = useState(false);
  const current = options.find((option) => option.value === value) ?? options[0];

  function clearCloseTimer() {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }

  function openMenu() {
    clearCloseTimer();
    window.dispatchEvent(new CustomEvent("al-filter-menu", { detail: label }));
    setShown(true);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setOpen(true));
    });
  }

  function closeMenu() {
    setOpen(false);
    clearCloseTimer();
    closeTimer.current = window.setTimeout(() => setShown(false), 220);
  }

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  useEffect(() => {
    function onOther(event: Event) {
      if ((event as CustomEvent<string>).detail !== label) closeMenu();
    }
    window.addEventListener("al-filter-menu", onOther);
    return () => window.removeEventListener("al-filter-menu", onOther);
  }, [label]);

  useEffect(() => {
    if (!shown) return;

    function onPointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) closeMenu();
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") closeMenu();
    }

    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [shown]);

  return (
    <div ref={rootRef} className={cn("al-menu", open && "al-menu--open")}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${label}, ${current.label}`}
        onClick={() => (open ? closeMenu() : openMenu())}
        className={cn("al-menu-trigger", open && "al-menu-trigger--open")}
      >
        <span>{current.label}</span>
        <ChevronDown className="al-menu-chevron" aria-hidden />
      </button>
      {shown ? (
        <ul
          id={listId}
          role="listbox"
          aria-label={label}
          className={cn("al-menu-panel", open && "al-menu-panel--open")}
        >
          {options.map((option, index) => {
            const active = option.value === value;
            return (
              <li key={option.value || option.label}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  style={{ animationDelay: `${index * 36}ms` }}
                  className={cn("al-menu-option", active && "al-menu-option--active")}
                  onClick={() => {
                    onChange(option.value);
                    closeMenu();
                  }}
                >
                  <span>{option.label}</span>
                  <Check className="al-menu-check" strokeWidth={2.5} aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

const PAGE_SIZE = 20;

function actionBadgeClass(action: string) {
  if (action.includes("disable")) {
    return "al-badge al-badge--danger";
  }
  if (action.includes("enable")) {
    return "al-badge al-badge--lime";
  }
  if (action.includes("retry")) {
    return "al-badge al-badge--sky";
  }
  if (action.includes("bulk")) {
    return "al-badge al-badge--violet";
  }
  return "al-badge al-badge--muted";
}

function actionDotClass(action: string) {
  if (action.includes("disable")) return "al-dot al-dot--danger";
  if (action.includes("enable")) return "al-dot al-dot--lime";
  if (action.includes("retry")) return "al-dot al-dot--sky";
  if (action.includes("bulk")) return "al-dot al-dot--violet";
  return "al-dot";
}

function isUserTarget(log: AdminLogItem) {
  return log.target_type === "user" && Boolean(log.target_id);
}

function formatWhen(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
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

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint: string;
}) {
  return (
    <article className="al-stat">
      <p className="al-stat-label">{toHeadingCase(label)}</p>
      <p className="al-stat-value">{value}</p>
      <p className="al-stat-hint">{hint}</p>
    </article>
  );
}

function TargetLink({ log }: { log: AdminLogItem }) {
  const shortId = log.target_id ? `${log.target_id.slice(0, 8)}…` : null;
  return (
    <span className="al-target">
      <span className="al-target__type">{toHeadingCase(log.target_type)}</span>
      {shortId ? (
        isUserTarget(log) ? (
          <Link
            href={`${ROUTES.adminUsers}/${log.target_id}`}
            className="al-target__id al-target__id--link"
          >
            {shortId}
          </Link>
        ) : (
          <span className="al-target__id">{shortId}</span>
        )
      ) : (
        <span className="al-target__id">—</span>
      )}
    </span>
  );
}

function EmptyState() {
  return (
    <div className="al-empty">
      <span className="al-empty__icon" aria-hidden>
        <ScrollText className="h-6 w-6" strokeWidth={2} />
      </span>
      <h3 className="al-empty__title">No admin actions yet</h3>
      <p className="al-empty__copy">
        This log fills when an admin enables/disables users, runs bulk access
        changes, or retries a failed audit. Browsing Overview does not create
        events.
      </p>
      <div className="al-empty__actions">
        <Link href={ROUTES.adminUsers} className="al-btn al-btn--primary">
          Go to Users
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
        <Link href={ROUTES.adminAudits} className="al-btn al-btn--ghost">
          Go to Audits
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
    </div>
  );
}

function LogsSkeleton() {
  return (
    <div className="al-skeleton" aria-hidden>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="al-skel-row" />
      ))}
    </div>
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
  const isEmpty = !loading && items.length === 0 && !q && !action && !range;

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
      description="Accountability trail — who changed access, bulk actions, and audit retries."
    >
      <div className="admin-logs">
        <section className="al-hero">
          <div className="al-hero__icon" aria-hidden>
            <Shield className="h-5 w-5" strokeWidth={2} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="al-eyebrow">Audit trail</p>
            <h2 className="al-hero__title">Platform ops history</h2>
            <p className="al-hero__copy">
              Every sensitive admin change lands here: user enable/disable, bulk
              access updates, and failed-audit retries — with actor, time, and
              notes.
            </p>
          </div>
        </section>

        <div className="al-stats">
          <StatCard
            label="Total Events"
            value={stats?.events_total ?? (loading ? "—" : 0)}
            hint="All logged admin actions"
          />
          <StatCard
            label="Today"
            value={stats?.events_today ?? (loading ? "—" : 0)}
            hint="Actions since midnight UTC"
          />
          <StatCard
            label="Disables"
            value={stats?.disables ?? (loading ? "—" : 0)}
            hint="Accounts turned off"
          />
          <StatCard
            label="Enables / Retries"
            value={
              stats ? `${stats.enables} / ${stats.retries}` : loading ? "—" : "0 / 0"
            }
            hint="Access restores · scan retries"
          />
        </div>

        <section className="al-panel">
          <div className="al-panel__head">
            <div className="min-w-0">
              <p className="al-eyebrow">Feed</p>
              <h2 className="al-panel__title">Action timeline</h2>
              <p className="al-panel__sub">
                Newest first. Filter by action type or date range.
              </p>
            </div>
          </div>

          <div className="al-toolbar">
            <div className="al-toolbar__search">
              <label className="al-search-wrap">
                <Search className="al-search-icon" aria-hidden />
                <input
                  value={q}
                  onChange={(e) => {
                    setPage(1);
                    setQ(e.target.value);
                  }}
                  placeholder="Search actor, action, note…"
                  className="al-search"
                />
              </label>
            </div>

            <div className="al-toolbar__filters">
              <FilterMenu
                label="Action"
                value={action}
                options={ACTION_FILTERS}
                onChange={(value) => {
                  setPage(1);
                  setAction(value);
                }}
              />
              <FilterMenu
                label="Time range"
                value={range}
                options={RANGE_FILTERS}
                onChange={(value) => {
                  setPage(1);
                  setRange(value);
                }}
              />
            </div>

            <div className="al-toolbar__actions">
              <button
                type="button"
                onClick={() => void load()}
                disabled={loading}
                className="al-btn al-btn--ghost"
              >
                <RefreshCw
                  className={cn("h-3.5 w-3.5", loading && "animate-spin")}
                  aria-hidden
                />
                {loading ? "Refreshing" : "Refresh"}
              </button>
              <button
                type="button"
                onClick={() => downloadLogsCsv(items)}
                disabled={items.length === 0}
                className="al-btn al-btn--ghost"
              >
                <Download className="h-3.5 w-3.5" aria-hidden />
                Export CSV
              </button>
              <p className="al-match">
                <strong>{total}</strong> matched
              </p>
            </div>
          </div>

          {error ? (
            <p className="al-error">{error}</p>
          ) : null}

          <div className="al-feed">
            {loading && items.length === 0 ? (
              <LogsSkeleton />
            ) : items.length === 0 ? (
              isEmpty ? (
                <EmptyState />
              ) : (
                <div className="al-empty al-empty--compact">
                  <h3 className="al-empty__title">No matching events</h3>
                  <p className="al-empty__copy">
                    Try clearing search or switching filters.
                  </p>
                </div>
              )
            ) : (
              <ol className="al-timeline">
                {items.map((log, idx) => {
                  const open = expanded.has(log.id);
                  const actionLabel = toHeadingCase(
                    log.action.replaceAll(".", " "),
                  );
                  return (
                    <li key={log.id} className="al-event">
                      <div className="al-event__rail" aria-hidden>
                        <span className={actionDotClass(log.action)} />
                        {idx < items.length - 1 ? (
                          <span className="al-event__line" />
                        ) : null}
                      </div>
                      <article className="al-event__card">
                        <div className="al-event__top">
                          <div className="min-w-0 flex-1">
                            <div className="al-event__meta">
                              <span className={actionBadgeClass(log.action)}>
                                {actionLabel}
                              </span>
                              <time dateTime={log.created_at}>
                                {formatWhen(log.created_at)}
                              </time>
                            </div>
                            <p className="al-event__actor">
                              {log.actor_email ?? "Unknown admin"}
                            </p>
                          </div>
                          <TargetLink log={log} />
                        </div>

                        <p className="al-event__note">
                          {log.note?.trim()
                            ? log.note
                            : "No note attached to this action."}
                        </p>

                        {log.meta ? (
                          <div className="al-event__detail">
                            <button
                              type="button"
                              onClick={() => toggleExpand(log.id)}
                              className="al-btn al-btn--tiny"
                            >
                              {open ? "Hide detail" : "Show detail"}
                            </button>
                            {open ? (
                              <pre className="al-meta">
                                {JSON.stringify(log.meta, null, 2)}
                              </pre>
                            ) : null}
                          </div>
                        ) : null}
                      </article>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          <div className="al-pager">
            <p className="al-pager__copy">
              {total === 0
                ? "No events in this view"
                : `Showing ${rangeStart}–${rangeEnd} of ${total}`}
            </p>
            <div className="al-pager__controls">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="al-btn al-btn--ghost"
              >
                Prev
              </button>
              <span className="al-pager__page">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="al-btn al-btn--ghost"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
