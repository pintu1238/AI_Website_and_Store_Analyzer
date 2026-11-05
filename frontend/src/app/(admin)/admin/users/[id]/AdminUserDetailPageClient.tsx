"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { AdminShell } from "@/components/admin/AdminShell";
import {
  fetchAdminUser,
  setAdminUserActive,
  type AdminUserDetail,
} from "@/api/admin";
import { ROUTES } from "@/constants/routes";

export default function AdminUserDetailPageClient() {
  const params = useParams<{ id: string }>();
  const userId = params.id;
  const [user, setUser] = useState<AdminUserDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      setUser(await fetchAdminUser(userId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load user");
    }
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  async function toggleActive() {
    if (!user) return;
    const next = !user.is_active;
    const ok = window.confirm(
      next
        ? `Enable ${user.email}?`
        : `Disable ${user.email}? They will not be able to log in.`,
    );
    if (!ok) return;
    setBusy(true);
    try {
      const updated = await setAdminUserActive(user.id, next);
      setUser(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminShell
      title={user?.full_name ?? "User"}
      description={user?.email ?? "Customer account detail"}
    >
      <Link href={ROUTES.adminUsers} className="mb-4 inline-block text-xs font-semibold text-[#6b7280] underline">
        ← All users
      </Link>

      {error ? <p className="mb-3 text-sm text-red-600">{error}</p> : null}

      {!user ? (
        <p className="text-sm text-[#6b7280]">Loading…</p>
      ) : (
        <div className="space-y-6">
          <section className="rounded-2xl border border-[#e5e7eb] bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-lg font-semibold text-[#111111] dark:text-[#fafafa]">{user.full_name}</p>
                <p className="text-sm text-[#6b7280]">{user.email}</p>
                <p className="mt-2 text-xs text-[#6b7280]">
                  Role <span className="font-semibold uppercase text-[#111111]">{user.role}</span>
                  {" · "}
                  Joined {new Date(user.created_at).toLocaleDateString()}
                </p>
              </div>
              {user.role !== "admin" ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void toggleActive()}
                  className="rounded-xl bg-[#111111] px-4 py-2 text-xs font-bold text-[var(--lime)] disabled:opacity-50"
                >
                  {user.is_active ? "Disable account" : "Enable account"}
                </button>
              ) : null}
            </div>
          </section>

          <section className="rounded-2xl border border-[#e5e7eb] bg-white p-5">
            <h2 className="text-xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">Stores</h2>
            {user.websites.length === 0 ? (
              <p className="mt-2 text-sm text-[#6b7280]">No websites yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-[#f3f4f6]">
                {user.websites.map((w) => (
                  <li key={w.id} className="flex justify-between gap-2 py-2 text-sm">
                    <span className="font-medium text-[#111111]">{w.domain}</span>
                    <span className="text-xs uppercase text-[#6b7280]">{w.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-[#e5e7eb] bg-white p-5">
            <h2 className="text-xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">Recent scans</h2>
            {user.recent_audits.length === 0 ? (
              <p className="mt-2 text-sm text-[#6b7280]">No audits yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-[#f3f4f6]">
                {user.recent_audits.map((a) => (
                  <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                    <div>
                      <p className="font-medium text-[#111111]">{a.domain ?? a.id.slice(0, 8)}</p>
                      <p className="text-xs text-[#6b7280]">
                        {new Date(a.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold uppercase text-[#6b7280]">{a.status}</span>
                      {a.status === "completed" ? (
                        <Link
                          href={`/admin/audits/${a.id}`}
                          className="text-xs font-semibold text-[#111111] underline"
                        >
                          Open report
                        </Link>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </AdminShell>
  );
}
