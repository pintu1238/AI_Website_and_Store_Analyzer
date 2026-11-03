"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { AdminShell } from "@/components/admin/AdminShell";
import {
  fetchAdminAudits,
  fetchAdminOverview,
  type AdminAuditListItem,
  type AdminOverview,
} from "@/api/admin";
import { ROUTES } from "@/constants/routes";

export const instant = false;

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-[#e5e7eb] bg-white p-4 shadow-sm">
      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9ca3af]">
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold tabular-nums text-[#111111]">{value}</p>
      {hint ? <p className="mt-1 text-xs text-[#6b7280]">{hint}</p> : null}
    </div>
  );
}

export default function AdminOverviewPage() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [failed, setFailed] = useState<AdminAuditListItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [ov, audits] = await Promise.all([
          fetchAdminOverview(),
          fetchAdminAudits("failed"),
        ]);
        if (cancelled) return;
        setOverview(ov);
        setFailed(audits.items.slice(0, 8));
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load overview");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AdminShell
      title="Platform overview"
      description="Users, scans, and health across the whole Analyzer SaaS — not a customer store report."
    >
      {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Users" value={overview?.users_total ?? "—"} hint={`${overview?.users_active ?? 0} active`} />
        <Stat label="Stores" value={overview?.websites_total ?? "—"} hint="Non-archived websites" />
        <Stat label="Scans today" value={overview?.audits_today ?? "—"} hint={`${overview?.audits_7d ?? 0} in 7 days`} />
        <Stat
          label="Avg score (7d)"
          value={overview?.avg_score_7d != null ? overview.avg_score_7d.toFixed(1) : "—"}
          hint={`${overview?.audits_failed_7d ?? 0} failed · ${overview?.audits_running ?? 0} running`}
        />
      </div>

      <section className="mt-8 rounded-2xl border border-[#e5e7eb] bg-white p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-[#111111]">Recent failed scans</h2>
          <Link href={ROUTES.adminAudits} className="text-xs font-semibold text-[#6b7280] underline">
            View all audits
          </Link>
        </div>
        {failed.length === 0 ? (
          <p className="mt-3 text-sm text-[#6b7280]">No failed scans in the latest page.</p>
        ) : (
          <ul className="mt-3 divide-y divide-[#f3f4f6]">
            {failed.map((row) => (
              <li key={row.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <div>
                  <p className="font-medium text-[#111111]">{row.domain ?? "Unknown domain"}</p>
                  <p className="text-xs text-[#6b7280]">{row.user_email}</p>
                </div>
                <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-red-700">
                  {row.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AdminShell>
  );
}
