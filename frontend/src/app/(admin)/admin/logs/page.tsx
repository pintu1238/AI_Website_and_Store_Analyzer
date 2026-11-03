"use client";

import { useEffect, useState } from "react";

import { AdminShell } from "@/components/admin/AdminShell";
import { fetchAdminLogs, type AdminLogItem } from "@/api/admin";

export const instant = false;

export default function AdminLogsPage() {
  const [items, setItems] = useState<AdminLogItem[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetchAdminLogs();
        if (cancelled) return;
        setItems(res.items);
        setTotal(res.total);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load logs");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AdminShell
      title="Admin action log"
      description="Who changed what — disable/enable and future ops actions."
    >
      <p className="mb-3 text-xs text-[#6b7280]">{total} events</p>
      {error ? <p className="mb-3 text-sm text-red-600">{error}</p> : null}

      <div className="overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white">
        <ul className="divide-y divide-[#f3f4f6]">
          {items.length === 0 ? (
            <li className="px-4 py-6 text-sm text-[#6b7280]">No admin actions yet.</li>
          ) : (
            items.map((log) => (
              <li key={log.id} className="px-4 py-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-[#111111]">{log.action}</p>
                  <p className="text-xs text-[#6b7280]">
                    {new Date(log.created_at).toLocaleString()}
                  </p>
                </div>
                <p className="mt-1 text-xs text-[#6b7280]">
                  {log.actor_email ?? "unknown"} → {log.target_type}
                  {log.target_id ? ` ${log.target_id.slice(0, 8)}…` : ""}
                </p>
                {log.note ? (
                  <p className="mt-1 text-xs text-[#111111]">{log.note}</p>
                ) : null}
              </li>
            ))
          )}
        </ul>
      </div>
    </AdminShell>
  );
}
