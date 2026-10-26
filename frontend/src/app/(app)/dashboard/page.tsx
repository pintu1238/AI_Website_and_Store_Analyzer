"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { fetchWebsites } from "@/api/websites";
import { AppShell } from "@/components/layout/AppShell";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { APP_NAV_ITEMS } from "@/constants/navigation";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";

export default function DashboardPage() {
  const { user } = useAuth();
  const [websiteCount, setWebsiteCount] = useState<number | null>(null);

  useEffect(() => {
    void fetchWebsites()
      .then((data) => setWebsiteCount(data.total))
      .catch(() => setWebsiteCount(0));
  }, []);

  if (!user) return null;

  const statCards = [
    { label: "Stores tracked", value: String(websiteCount ?? "…") },
    { label: "Audits completed", value: "0" },
    { label: "Missing checklist points", value: "—" },
    { label: "Avg. store score", value: "—" },
  ];

  return (
    <AppShell
      title="Dashboard"
      description="Overview of your Shopify store audit workspace"
    >
      <section className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6">
          <p className="text-sm text-[var(--muted)]">Welcome back</p>
          <h2 className="mt-1 text-2xl font-semibold text-[var(--foreground)]">
            {user.full_name}
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)]">{user.email}</p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {statCards.map((card) => (
              <a
                key={card.label}
                href="#"
                onClick={(e) => e.preventDefault()}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4"
              >
                <p className="text-xs text-[var(--muted)]">{card.label}</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums text-[var(--foreground)]">
                  {card.value}
                </p>
              </a>
            ))}
          </div>
        </div>

        <aside className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6">
          <ScoreRing preview label="Latest audit score" caption="No audits yet" />
          <Link
            href={ROUTES.scanner}
            className="btn-brand mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl text-sm font-medium"
          >
            Run first scan
          </Link>
        </aside>
      </section>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {APP_NAV_ITEMS.filter((item) => item.href !== ROUTES.dashboard).map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group rounded-2xl border border-[var(--border)] bg-[var(--background)] p-5 transition hover:border-[var(--primary)] hover:shadow-md hover:shadow-blue-500/10"
          >
            <h3 className="font-medium text-[var(--foreground)] group-hover:text-[var(--primary)]">
              {item.label}
            </h3>
            <p className="mt-1 text-sm text-[var(--muted)]">{item.description}</p>
          </Link>
        ))}
      </div>
    </AppShell>
  );
}