"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Check, ChevronDown, LayoutGrid, List } from "lucide-react";

import { AdminShell } from "@/components/admin/AdminShell";
import {
  bulkSetAdminUsersActive,
  fetchAdminUsers,
  setAdminUserActive,
  type AdminTopScannerItem,
  type AdminUserListItem,
  type AdminUserStats,
  type AdminSignupItem,
} from "@/api/admin";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

import "../admin-users-responsive.css";

const ROLE_FILTERS = [
  { value: "", label: "All Roles" },
  { value: "user", label: "User" },
  { value: "admin", label: "Admin" },
] as const;

const STATUS_FILTERS = [
  { value: "", label: "All Status" },
  { value: "active", label: "Active" },
  { value: "disabled", label: "Disabled" },
] as const;

const SORT_OPTIONS = [
  { value: "joined_desc", label: "Newest Joined" },
  { value: "joined_asc", label: "Oldest Joined" },
  { value: "scans_desc", label: "Most Scans" },
  { value: "scans_asc", label: "Fewest Scans" },
  { value: "stores_desc", label: "Most Stores" },
  { value: "stores_asc", label: "Fewest Stores" },
  { value: "name_asc", label: "Name A–Z" },
] as const;

const PAGE_SIZE = 20;

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts[1]?.[0] ?? "")).toUpperCase();
}

function formatDate(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function downloadUsersCsv(rows: AdminUserListItem[]) {
  const header = [
    "id",
    "full_name",
    "email",
    "role",
    "is_active",
    "stores",
    "scans",
    "joined",
    "last_scan",
  ];
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = [
    header.join(","),
    ...rows.map((u) =>
      [
        u.id,
        escape(u.full_name),
        escape(u.email),
        u.role,
        u.is_active ? "active" : "disabled",
        String(u.websites_count),
        String(u.audits_count),
        u.created_at,
        u.last_audit_at ?? "",
      ].join(","),
    ),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `signalcart-users-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function StatCard({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="au-stat">
      <p className="au-stat-label">{toHeadingCase(label)}</p>
      <p className="au-stat-value">{value}</p>
    </div>
  );
}

function ModernSelect({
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
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = options.find((option) => option.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn("au-menu", open && "is-open")}>
      <button
        type="button"
        className="au-menu-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}, ${current?.label ?? ""}`}
        onClick={() => setOpen((currentOpen) => !currentOpen)}
      >
        <span className="au-menu-value">{current?.label}</span>
        <ChevronDown className="au-menu-chev" aria-hidden />
      </button>
      <div className="au-menu-panel" role="listbox" aria-label={label}>
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.label}
              type="button"
              role="option"
              aria-selected={active}
              className={cn("au-menu-item", active && "is-active")}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
            >
              <span>{option.label}</span>
              <Check className="au-menu-check" aria-hidden />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function UserActionButton({
  u,
  meId,
  busyId,
  onToggle,
}: {
  u: AdminUserListItem;
  meId: string | undefined;
  busyId: string | null;
  onToggle: (u: AdminUserListItem) => void;
}) {
  if (u.id === meId) {
    return <span className="au-card-note">You</span>;
  }
  if (u.role === "admin" && u.is_active) {
    return <span className="au-card-note">Protected</span>;
  }
  return (
    <button
      type="button"
      disabled={busyId === u.id}
      onClick={() => onToggle(u)}
      className="rounded-lg border border-[#e5e7eb] px-2.5 py-1 text-[10px] font-bold text-[#111111] disabled:opacity-50 dark:border-[#3f3f46] dark:text-[#fafafa]"
    >
      {busyId === u.id ? "…" : u.is_active ? "Disable" : "Enable"}
    </button>
  );
}

export default function AdminUsersPageClient() {
  const { user: me } = useAuth();
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("joined_desc");
  const [items, setItems] = useState<AdminUserListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState<AdminUserStats | null>(null);
  const [signups, setSignups] = useState<AdminSignupItem[]>([]);
  const [topScanners, setTopScanners] = useState<AdminTopScannerItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [view, setView] = useState<"list" | "cards">("list");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminUsers({
        q,
        role: role || undefined,
        status: status || undefined,
        sort,
        limit: PAGE_SIZE,
        offset: (page - 1) * PAGE_SIZE,
      });
      setItems(res.items);
      setTotal(res.total);
      setStats(res.stats);
      setSignups(res.recent_signups ?? []);
      setTopScanners(res.top_scanners ?? []);
      setError(null);
      setSelected(new Set());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [q, role, status, sort, page]);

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

  const allSelectable = useMemo(
    () =>
      items.filter(
        (u) => u.id !== me?.id && !(u.role === "admin" && u.is_active),
      ),
    [items, me?.id],
  );

  const allSelected =
    allSelectable.length > 0 &&
    allSelectable.every((u) => selected.has(u.id));

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    if (allSelected) {
      setSelected(new Set());
      return;
    }
    setSelected(new Set(allSelectable.map((u) => u.id)));
  }

  async function toggleActive(u: AdminUserListItem) {
    if (u.id === me?.id) return;
    if (u.role === "admin" && u.is_active) {
      window.alert("Cannot disable another admin account.");
      return;
    }
    const next = !u.is_active;
    const ok = window.confirm(
      next ? `Enable ${u.email}?` : `Disable ${u.email}? They will not be able to log in.`,
    );
    if (!ok) return;
    setBusyId(u.id);
    try {
      await setAdminUserActive(u.id, next);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusyId(null);
    }
  }

  async function bulkDisable() {
    const ids = [...selected];
    if (ids.length === 0) return;
    const ok = window.confirm(
      `Disable ${ids.length} selected account(s)? They will not be able to log in.`,
    );
    if (!ok) return;
    setBulkBusy(true);
    try {
      const res = await bulkSetAdminUsersActive(ids, false);
      setError(
        res.errors.length
          ? `Updated ${res.updated}, skipped ${res.skipped}. ${res.errors[0]}`
          : null,
      );
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bulk disable failed");
    } finally {
      setBulkBusy(false);
    }
  }

  return (
    <AdminShell
      title="Users"
      description="Find any customer account, see stores & scans, disable abuse."
    >
      <div className={cn("admin-users", view === "list" ? "au-view-list" : "au-view-cards")}>
      <div className="au-stats">
        <StatCard label="Total Users" value={stats?.users_total ?? "—"} />
        <StatCard label="Active" value={stats?.users_active ?? "—"} />
        <StatCard label="Disabled" value={stats?.users_disabled ?? "—"} />
        <StatCard label="New This Week" value={stats?.users_new_7d ?? "—"} />
      </div>

      <div className="au-toolbar">
        <input
          value={q}
          onChange={(e) => {
            setPage(1);
            setQ(e.target.value);
          }}
          placeholder="Search email or name…"
          className="au-search focus:border-[#111111] dark:focus:border-[#c4f542]"
        />
        <ModernSelect
          label="Role"
          value={role}
          options={ROLE_FILTERS}
          onChange={(value) => {
            setPage(1);
            setRole(value);
          }}
        />
        <ModernSelect
          label="Status"
          value={status}
          options={STATUS_FILTERS}
          onChange={(value) => {
            setPage(1);
            setStatus(value);
          }}
        />
        <ModernSelect
          label="Sort"
          value={sort}
          options={SORT_OPTIONS}
          onChange={(value) => {
            setPage(1);
            setSort(value);
          }}
        />
        <div className="au-view-toggle" role="group" aria-label="View mode">
          <button
            type="button"
            aria-pressed={view === "list"}
            onClick={() => setView("list")}
            className={cn("au-view-btn", view === "list" && "au-view-btn--active")}
          >
            <List className="h-3.5 w-3.5" aria-hidden />
            List
          </button>
          <button
            type="button"
            aria-pressed={view === "cards"}
            onClick={() => setView("cards")}
            className={cn("au-view-btn", view === "cards" && "au-view-btn--active")}
          >
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden />
            Cards
          </button>
        </div>
        <button
          type="button"
          onClick={() => downloadUsersCsv(items)}
          disabled={items.length === 0}
          className="au-export"
        >
          Export CSV
        </button>
        <p className="au-count">{total} users</p>
      </div>

      {selected.size > 0 ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-[14px] border border-[#e8ebe4] bg-white px-3 py-2.5 sm:mt-4 sm:gap-3 sm:px-4 sm:py-3 dark:border-[#2a2a2a] dark:bg-[#141414]">
          <p className="text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
            {selected.size} Selected
          </p>
          <button
            type="button"
            disabled={bulkBusy}
            onClick={() => void bulkDisable()}
            className="rounded-xl bg-[#111111] px-3 py-1.5 text-xs font-bold text-[#c4f542] disabled:opacity-50 dark:bg-[#c4f542] dark:text-[#111111]"
          >
            {bulkBusy ? "Working…" : "Bulk Disable"}
          </button>
          <button
            type="button"
            onClick={() => setSelected(new Set())}
            className="text-xs font-semibold text-[#6b7280] underline dark:text-[#a1a1aa]"
          >
            Clear
          </button>
        </div>
      ) : null}

      {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}

      {/* Mobile cards — visible below 768 via CSS */}
      <div className="au-cards">
        {loading ? (
          <p className="rounded-[14px] border border-[#e5e7eb] bg-white px-3 py-4 text-sm text-[#6b7280] dark:border-[#2a2a2a] dark:bg-[#141414] dark:text-[#a1a1aa]">
            Loading…
          </p>
        ) : items.length === 0 ? (
          <p className="rounded-[14px] border border-[#e5e7eb] bg-white px-3 py-4 text-sm text-[#6b7280] dark:border-[#2a2a2a] dark:bg-[#141414] dark:text-[#a1a1aa]">
            No users found.
          </p>
        ) : (
          items.map((u) => {
            const canSelect =
              u.id !== me?.id && !(u.role === "admin" && u.is_active);
            return (
              <article key={u.id} className="au-card">
                <div className="au-card-top">
                  <input
                    type="checkbox"
                    checked={selected.has(u.id)}
                    disabled={!canSelect}
                    onChange={() => toggleOne(u.id)}
                    aria-label={`Select ${u.email}`}
                    className="au-card-check"
                  />
                  <div className="au-card-id">
                    <Link
                      href={`${ROUTES.adminUsers}/${u.id}`}
                      className="au-card-name"
                    >
                      {toHeadingCase(u.full_name)}
                    </Link>
                    <p className="au-card-email">{u.email}</p>
                  </div>
                  <span
                    className={
                      u.is_active ? "au-card-status" : "au-card-status au-card-status--off"
                    }
                  >
                    {u.is_active ? "Active" : "Disabled"}
                  </span>
                </div>
                <dl className="au-card-meta">
                  <div>
                    <dt>Role</dt>
                    <dd>{toHeadingCase(u.role)}</dd>
                  </div>
                  <div className="au-card-meta-right">
                    <dt>Stores</dt>
                    <dd>{u.websites_count}</dd>
                  </div>
                  <div>
                    <dt>Scans</dt>
                    <dd>{u.audits_count}</dd>
                  </div>
                  <div className="au-card-meta-right">
                    <dt>Joined</dt>
                    <dd>{formatDate(u.created_at)}</dd>
                  </div>
                  <div className="au-card-meta-wide">
                    <dt>Last scan</dt>
                    <dd>{formatDate(u.last_audit_at)}</dd>
                  </div>
                </dl>
                <div className="au-card-action">
                  <UserActionButton
                    u={u}
                    meId={me?.id}
                    busyId={busyId}
                    onToggle={(row) => void toggleActive(row)}
                  />
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Desktop table — visible from 768+ via CSS */}
      <div className="au-table-wrap">
        <table className="au-table w-full min-w-0 text-left text-sm">
          <thead className="bg-[#f4f5f3] text-xs font-semibold tracking-wide text-[#6b7280] dark:bg-[#1a1a1a] dark:text-[#a1a1aa]">
            <tr>
              <th className="px-3 py-3">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                  aria-label="Select All"
                  className="h-4 w-4 accent-[#c4f542]"
                />
              </th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="au-col-right px-4 py-3">Stores</th>
              <th className="px-4 py-3">Scans</th>
              <th className="au-col-right px-4 py-3">Joined</th>
              <th className="px-4 py-3">Last Scan</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f3f4f6] dark:divide-[#27272a]">
            {loading ? (
              <tr>
                <td colSpan={9} className="px-4 py-6 text-[#6b7280] dark:text-[#a1a1aa]">
                  Loading…
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-6 text-[#6b7280] dark:text-[#a1a1aa]">
                  No users found.
                </td>
              </tr>
            ) : (
              items.map((u) => {
                const canSelect =
                  u.id !== me?.id && !(u.role === "admin" && u.is_active);
                return (
                  <tr
                    key={u.id}
                    className="hover:bg-[#f4f5f3] dark:hover:bg-[#1f1f1f]"
                  >
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        checked={selected.has(u.id)}
                        disabled={!canSelect}
                        onChange={() => toggleOne(u.id)}
                        aria-label={`Select ${u.email}`}
                        className="h-4 w-4 accent-[#c4f542] disabled:opacity-30"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`${ROUTES.adminUsers}/${u.id}`}
                        className="font-medium text-[#111111] underline-offset-2 hover:underline dark:text-[#fafafa]"
                      >
                        {toHeadingCase(u.full_name)}
                      </Link>
                      <p className="text-xs text-[#4b5563] dark:text-[#a1a1aa]">
                        {u.email}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-[#111111] dark:text-[#fafafa]">
                      {toHeadingCase(u.role)}
                    </td>
                    <td className="au-col-right px-4 py-3 tabular-nums text-[#111111] dark:text-[#fafafa]">
                      {u.websites_count}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[#111111] dark:text-[#fafafa]">
                      {u.audits_count}
                    </td>
                    <td className="au-col-right px-4 py-3 text-xs text-[#4b5563] dark:text-[#a1a1aa]">
                      {formatDate(u.created_at)}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#4b5563] dark:text-[#a1a1aa]">
                      {formatDate(u.last_audit_at)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          u.is_active
                            ? "rounded-full bg-[#c4f542] px-2 py-0.5 text-[10px] font-bold text-black"
                            : "rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700 dark:bg-red-950/40 dark:text-red-300"
                        }
                      >
                        {u.is_active ? "Active" : "Disabled"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <UserActionButton
                        u={u}
                        meId={me?.id}
                        busyId={busyId}
                        onToggle={(row) => void toggleActive(row)}
                      />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="au-pager">
        <p className="text-xs text-[#6b7280] sm:text-sm dark:text-[#a1a1aa]">
          {total === 0
            ? "No users"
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

      <div className="au-side">
        <section className="au-panel">
          <h2 className="au-panel-title">Recent Signups</h2>
          <p className="au-panel-sub">Latest accounts on the platform</p>
          {signups.length === 0 ? (
            <p className="mt-4 text-sm text-[#6b7280] dark:text-[#a1a1aa]">No users yet.</p>
          ) : (
            <ul className="mt-3 space-y-2.5 sm:space-y-3">
              {signups.map((u) => (
                <li key={u.id} className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#c4f542] text-[10px] font-bold text-black sm:h-9 sm:w-9 sm:text-[11px]">
                    {initials(u.full_name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`${ROUTES.adminUsers}/${u.id}`}
                      className="truncate text-sm font-medium text-[#111111] hover:underline dark:text-[#fafafa]"
                    >
                      {toHeadingCase(u.full_name)}
                    </Link>
                    <p className="truncate text-[11px] text-[#6b7280] sm:text-xs dark:text-[#a1a1aa]">
                      {u.email}
                    </p>
                  </div>
                  <span className="shrink-0 text-[10px] font-semibold text-[#111111] dark:text-[#a1a1aa]">
                    {formatDate(u.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="au-panel">
          <h2 className="au-panel-title">Top Scanners</h2>
          <p className="au-panel-sub">Users with the most audits</p>
          {topScanners.length === 0 ? (
            <p className="mt-4 text-sm text-[#6b7280] dark:text-[#a1a1aa]">No scans yet.</p>
          ) : (
            <ul className="mt-3 space-y-2.5 sm:space-y-3">
              {topScanners.map((u, i) => (
                <li key={u.id} className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#c4f542] text-[10px] font-bold text-black sm:h-9 sm:w-9 sm:text-[11px]">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`${ROUTES.adminUsers}/${u.id}`}
                      className="truncate text-sm font-medium text-[#111111] hover:underline dark:text-[#fafafa]"
                    >
                      {toHeadingCase(u.full_name)}
                    </Link>
                    <p className="truncate text-[11px] text-[#6b7280] sm:text-xs dark:text-[#a1a1aa]">
                      {u.email}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-bold tabular-nums text-[#111111] dark:text-[#fafafa]">
                    {u.audits_count}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      </div>
    </AdminShell>
  );
}
