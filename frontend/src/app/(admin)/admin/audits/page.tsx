"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { AdminShell } from "@/components/admin/AdminShell";
import { fetchAdminAudits, type AdminAuditListItem } from "@/api/admin";

export const instant = false;

const FILTERS = ["", "completed", "failed", "running", "queued", "pending"] as const;

export default function AdminAuditsPage() {
  const [status, setStatus] = useState("");
  const [items, setItems] = useState<AdminAuditListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetchAdminAudits(status || undefined);
        if (cancelled) return;
        setItems(res.items);
        setTotal(res.total);
        setError(null);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load audits");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [status]);

  return (
    <AdminShell
      title="All audits"
      description="Every scan on the platform — filter by status for support."
    >
      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f || "all"}
            type="button"
            onClick={() => setStatus(f)}
            className={
              status === f
                ? "rounded-full bg-[#111111] px-3 py-1.5 text-xs font-bold text-[var(--lime)]"
                : "rounded-full border border-[#e5e7eb] bg-white px-3 py-1.5 text-xs font-semibold text-[#6b7280]"
            }
          >
            {f || "all"}
          </button>
        ))}
        <span className="self-center text-xs text-[#6b7280]">{total} total</span>
      </div>

      {error ? <p className="mb-3 text-sm text-red-600">{error}</p> : null}

      <div className="overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#f4f5f3] text-[10px] font-semibold uppercase tracking-wide text-[#6b7280]">
            <tr>
              <th className="px-4 py-3">Store</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">When</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f3f4f6]">
            {items.map((a) => (
              <tr key={a.id} className="hover:bg-[#fafafa]">
                <td className="px-4 py-3 font-medium text-[#111111]">
                  {a.status === "completed" ? (
                    <Link href={`/audits/${a.id}`} className="underline-offset-2 hover:underline">
                      {a.domain ?? a.id.slice(0, 8)}
                    </Link>
                  ) : (
                    a.domain ?? a.id.slice(0, 8)
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-[#6b7280]">{a.user_email}</td>
                <td className="px-4 py-3 text-xs font-semibold uppercase">{a.status}</td>
                <td className="px-4 py-3 tabular-nums">
                  {a.overall_score != null ? Number(a.overall_score).toFixed(1) : "—"}
                </td>
                <td className="px-4 py-3 text-xs text-[#6b7280]">
                  {new Date(a.created_at).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
