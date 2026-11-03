"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { AdminShell } from "@/components/admin/AdminShell";
import { fetchAdminUsers, type AdminUserListItem } from "@/api/admin";
import { ROUTES } from "@/constants/routes";

export const instant = false;

export default function AdminUsersPage() {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<AdminUserListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const handle = window.setTimeout(() => {
      void (async () => {
        setLoading(true);
        try {
          const res = await fetchAdminUsers(q);
          if (cancelled) return;
          setItems(res.items);
          setTotal(res.total);
          setError(null);
        } catch (err) {
          if (!cancelled) {
            setError(err instanceof Error ? err.message : "Failed to load users");
          }
        } finally {
          if (!cancelled) setLoading(false);
        }
      })();
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(handle);
    };
  }, [q]);

  return (
    <AdminShell
      title="Users"
      description="Find any customer account, see stores & scans, disable abuse."
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search email or name…"
          className="w-full max-w-md rounded-xl border border-[#e5e7eb] bg-white px-3 py-2 text-sm outline-none focus:border-[#111111]"
        />
        <p className="text-xs text-[#6b7280]">{total} users</p>
      </div>

      {error ? <p className="mb-3 text-sm text-red-600">{error}</p> : null}

      <div className="overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#f4f5f3] text-[10px] font-semibold uppercase tracking-wide text-[#6b7280]">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Stores</th>
              <th className="px-4 py-3">Scans</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f3f4f6]">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-[#6b7280]">
                  Loading…
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-[#6b7280]">
                  No users found.
                </td>
              </tr>
            ) : (
              items.map((u) => (
                <tr key={u.id} className="hover:bg-[#fafafa]">
                  <td className="px-4 py-3">
                    <Link
                      href={`${ROUTES.adminUsers}/${u.id}`}
                      className="font-medium text-[#111111] underline-offset-2 hover:underline"
                    >
                      {u.full_name}
                    </Link>
                    <p className="text-xs text-[#6b7280]">{u.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold uppercase">{u.role}</td>
                  <td className="px-4 py-3 tabular-nums">{u.websites_count}</td>
                  <td className="px-4 py-3 tabular-nums">{u.audits_count}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        u.is_active
                          ? "rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700"
                          : "rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold uppercase text-red-700"
                      }
                    >
                      {u.is_active ? "Active" : "Disabled"}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
