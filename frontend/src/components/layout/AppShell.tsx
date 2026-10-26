"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  IconDashboard,
  IconHistory,
  IconProfile,
  IconScanner,
  IconSettings,
  IconWebsites,
} from "@/components/icons/NavIcons";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { APP_NAV_ITEMS, type AppNavIcon } from "@/constants/navigation";
import { APP_NAME } from "@/constants/app";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

type AppShellProps = {
  children: React.ReactNode;
  title: string;
  description?: string;
};

const navIconMap: Record<AppNavIcon, ReactNode> = {
  dashboard: <IconDashboard />,
  scanner: <IconScanner />,
  websites: <IconWebsites />,
  history: <IconHistory />,
  settings: <IconSettings />,
};

export function AppShell({ children, title, description }: AppShellProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-full flex-1 bg-[var(--surface)]">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-800 bg-[var(--sidebar)] text-[var(--sidebar-fg)] md:flex">
        <div className="border-b border-slate-800 px-5 py-5">
          <Link href={ROUTES.dashboard} className="flex items-center gap-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white">
              AW
            </span>
            <div>
              <p className="text-sm font-semibold">{APP_NAME}</p>
              <p className="text-xs text-[var(--sidebar-muted)]">Analyzer workspace</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {APP_NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  active
                    ? "bg-[var(--sidebar-active)] text-white"
                    : "text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-active)] hover:text-white",
                )}
              >
                {navIconMap[item.icon]}
                {item.label}
              </Link>
            );
          })}
          <Link
            href={ROUTES.profile}
            className={cn(
              "mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium",
              pathname === ROUTES.profile
                ? "bg-[var(--sidebar-active)] text-white"
                : "text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-active)] hover:text-white",
            )}
          >
            <IconProfile />
            Profile
          </Link>
        </nav>

        <div className="border-t border-slate-800 p-4">
          <p className="truncate text-sm font-medium text-white">{user?.full_name}</p>
          <p className="truncate text-xs text-[var(--sidebar-muted)]">{user?.email}</p>
          <button
            type="button"
            onClick={() => void logout()}
            className="mt-3 w-full rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 hover:bg-slate-800"
          >
            Logout
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-[var(--border)] bg-[var(--background)]">
          <Container className="flex min-h-[4.5rem] flex-wrap items-center justify-between gap-3 py-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)] md:hidden">
                {APP_NAME}
              </p>
              <h1 className="text-xl font-semibold text-[var(--foreground)]">{title}</h1>
              {description && (
                <p className="text-sm text-[var(--muted)]">{description}</p>
              )}
            </div>
            <div className="flex items-center gap-2 md:hidden">
              <Button href={ROUTES.scanner} size="sm">
                Scan
              </Button>
            </div>
            <div className="hidden items-center gap-2 md:flex">
          <Button href={ROUTES.scanner} size="sm">
            New scan
          </Button>
              <Button href={ROUTES.home} variant="secondary" size="sm">
                Marketing site
              </Button>
            </div>
          </Container>

          <nav className="flex gap-1 overflow-x-auto border-t border-[var(--border)] px-3 py-2 md:hidden">
            {APP_NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium",
                    active
                      ? "bg-[var(--primary-soft)] text-[var(--primary)]"
                      : "text-[var(--muted)]",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        <main className="flex-1 py-6">
          <Container size="wide">{children}</Container>
        </main>
      </div>
    </div>
  );
}