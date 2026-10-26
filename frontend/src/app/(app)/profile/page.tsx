"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { fetchAudits } from "@/api/audits";
import { fetchWebsites } from "@/api/websites";
import { AppShell } from "@/components/layout/AppShell";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";

function initialsFor(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "A") + (parts[1]?.[0] ?? "")).toUpperCase();
}

function formatJoined(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [websiteCount, setWebsiteCount] = useState<number | null>(null);
  const [auditCount, setAuditCount] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([
      fetchWebsites().catch(() => ({ total: 0, items: [] })),
      fetchAudits().catch(() => ({ total: 0, items: [] })),
    ]).then(([sites, reports]) => {
      if (!alive) return;
      setWebsiteCount(sites.total);
      setAuditCount(reports.total);
    });
    return () => {
      alive = false;
    };
  }, []);

  if (!user) return null;

  const details = [
    { label: "Full name", value: user.full_name },
    { label: "Email", value: user.email },
    { label: "Account status", value: user.is_active ? "Active" : "Inactive" },
    { label: "Email verification", value: user.is_verified ? "Verified" : "Not verified" },
    { label: "Member since", value: formatJoined(user.created_at) },
  ];

  const shortcuts = [
    {
      href: ROUTES.scanner,
      title: "Run an audit",
      body: "Analyze a public website and save the report to this account.",
    },
    {
      href: ROUTES.history,
      title: "Audit history",
      body: "Revisit scores, issues, and past reports tied to your workspace.",
    },
    {
      href: ROUTES.websites,
      title: "Tracked reports",
      body: "See the websites attached to this profile.",
    },
    {
      href: ROUTES.settings,
      title: "Account settings",
      body: "Preferences and security options for this profile.",
    },
  ];

  return (
    <AppShell title="Profile" description="Your Analyzer account, identity, and workspace.">
      <section className="relative overflow-hidden rounded-[24px] border border-[#1b211814] bg-white px-6 py-7 shadow-[0_18px_50px_rgba(27,33,24,0.05)] sm:px-8">
        <div className="pointer-events-none absolute -left-[70px] -top-[90px] h-[220px] w-[220px] rounded-[999px] bg-[#505b3b] blur-[70px]" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-col items-start gap-5 sm:flex-row sm:items-center">
            <span className="inline-flex h-[92px] w-[92px] shrink-0 items-center justify-center rounded-[999px] bg-[#505b3b] text-[28px] font-semibold tracking-tight text-[#f7f9f4] shadow-[0_8px_24px_rgba(80, 91, 59,0.35)]">
              {initialsFor(user.full_name)}
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#687064]">
                Your profile
              </p>
              <h2 className="mt-1 text-[28px] font-semibold leading-tight tracking-tight text-[#1b2118] sm:text-[32px]">
                {user.full_name}
              </h2>
              <p className="mt-1 break-words text-[15px] text-[#687064]">{user.email}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span
                  className={
                    user.is_verified
                      ? "inline-flex items-center rounded-[999px] bg-[#505b3b] px-[12px] py-[5px] text-[12px] font-semibold text-[#f7f9f4]"
                      : "inline-flex items-center rounded-[999px] bg-[#f3f6ea] px-[12px] py-[5px] text-[12px] font-semibold text-[#687064]"
                  }
                >
                  {user.is_verified ? "Verified account" : "Email not verified"}
                </span>
                <span className="inline-flex items-center rounded-[999px] bg-[#f3f6ea] px-[12px] py-[5px] text-[12px] font-medium text-[#1b2118]">
                  {user.is_active ? "Active" : "Inactive"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2 sm:items-end">
            <Link
              href={ROUTES.scanner}
              className="inline-flex h-[44px] items-center justify-center rounded-[999px] bg-[#505b3b] px-[20px] text-[14px] font-medium text-[#f7f9f4] transition hover:bg-[#434d32]"
            >
              Analyze a website
            </Link>
            <Link
              href={ROUTES.settings}
              className="inline-flex h-[44px] items-center justify-center rounded-[999px] border border-[#1b211828] bg-white px-[20px] text-[14px] font-medium text-[#1b2118] transition hover:bg-[#f7f9f4]"
            >
              Open settings
            </Link>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-[24px] border border-[#1b211814] bg-white p-6 sm:p-7">
          <h3 className="text-[18px] font-semibold tracking-tight text-[#1b2118]">Account details</h3>
          <p className="mt-1 text-[13px] text-[#687064]">
            Information attached to this Analyzer profile.
          </p>
          <dl className="mt-5 divide-y divide-[#1b211814]">
            {details.map((row) => (
              <div key={row.label} className="flex flex-col gap-1 py-[14px] sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                <dt className="text-[13px] font-medium text-[#687064]">{row.label}</dt>
                <dd className="text-[14px] font-medium text-[#1b2118] sm:text-right">{row.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="grid gap-4">
          <section className="rounded-[24px] border border-[#1b211814] bg-white p-6 sm:p-7">
            <h3 className="text-[18px] font-semibold tracking-tight text-[#1b2118]">Workspace</h3>
            <p className="mt-1 text-[13px] text-[#687064]">Saved under this profile.</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {[
                { label: "Websites", value: websiteCount },
                { label: "Audits", value: auditCount },
              ].map((stat) => (
                <article
                  key={stat.label}
                  className="rounded-[16px] bg-[#f3f6ea] px-4 py-4"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#687064]">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-[28px] font-semibold tracking-tight text-[#1b2118]">
                    {stat.value == null ? "—" : stat.value}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-[24px] border border-[#1b211814] bg-white p-6 sm:p-7">
            <h3 className="text-[18px] font-semibold tracking-tight text-[#1b2118]">Account actions</h3>
            <button
              type="button"
              onClick={() => void logout()}
              className="mt-4 inline-flex h-[44px] w-full items-center justify-center rounded-[999px] border border-[#1b211814] bg-white text-[14px] font-medium text-[#1b2118] transition hover:bg-[#f7f9f4]"
            >
              Sign out
            </button>
          </section>
        </div>
      </div>

      <section className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {shortcuts.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-[24px] border border-[#1b211814] bg-white p-5 transition hover:border-[#505b3b]/40 hover:shadow-[0_10px_28px_rgba(27,33,24,0.06)]"
          >
            <h3 className="text-[16px] font-semibold text-[#1b2118]">{item.title}</h3>
            <p className="mt-2 text-[13px] leading-[1.55] text-[#687064]">{item.body}</p>
            <span className="mt-4 inline-flex text-[13px] font-medium text-[#1b2118]">Open →</span>
          </Link>
        ))}
      </section>
    </AppShell>
  );
}
