"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { LogOut } from "lucide-react";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const NAV = [
  { href: ROUTES.admin, label: "Overview", exact: true },
  { href: ROUTES.adminUsers, label: "Users" },
  { href: ROUTES.adminAudits, label: "Audits" },
  { href: ROUTES.adminSystem, label: "System" },
  { href: ROUTES.adminLogs, label: "Logs" },
] as const;

function isActive(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({
  children,
  title,
  description,
}: {
  children: ReactNode;
  title: string;
  description?: string;
}) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-full flex-1 flex-col bg-[#f4f5f3]">
      <header className="border-b border-[#e5e7eb] bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4">
            <BrandLogo href={ROUTES.admin} />
            <span className="rounded-full bg-[#111111] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-[var(--lime)]">
              Admin
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-[#6b7280] sm:inline">{user?.email}</span>
            <Link
              href={ROUTES.dashboard}
              className="rounded-lg border border-[#e5e7eb] px-3 py-1.5 text-xs font-semibold text-[#111111] hover:bg-[#f4f5f3]"
            >
              Customer app
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-[#6b7280] hover:bg-[#f4f5f3] hover:text-[#111111]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log out
            </button>
          </div>
        </div>
        <nav className="mx-auto flex w-full max-w-6xl gap-1 overflow-x-auto px-4 pb-3 sm:px-6">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition",
                isActive(pathname, item.href, "exact" in item ? item.exact : false)
                  ? "bg-[#111111] text-[var(--lime)]"
                  : "text-[#6b7280] hover:bg-[#f4f5f3] hover:text-[#111111]",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-[#111111] sm:text-[1.75rem]">
            {title}
          </h1>
          {description ? (
            <p className="mt-1 text-sm text-[#6b7280]">{description}</p>
          ) : null}
        </div>
        {children}
      </main>
    </div>
  );
}
