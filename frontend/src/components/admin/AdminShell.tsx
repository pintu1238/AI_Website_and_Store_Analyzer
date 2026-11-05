"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  Activity,
  LayoutDashboard,
  LogOut,
  Menu,
  ScrollText,
  Server,
  Users,
  X,
} from "lucide-react";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { SiteMotion } from "@/components/motion/SiteMotion";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { ROUTES } from "@/constants/routes";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/hooks/useAuth";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  {
    href: ROUTES.admin,
    label: "Overview",
    description: "Platform health & volume",
    exact: true,
    Icon: LayoutDashboard,
  },
  {
    href: ROUTES.adminUsers,
    label: "Users",
    description: "Accounts & access",
    Icon: Users,
  },
  {
    href: ROUTES.adminAudits,
    label: "Audits",
    description: "All store scans",
    Icon: Activity,
  },
  {
    href: ROUTES.adminSystem,
    label: "System",
    description: "DB, Redis, crawl",
    Icon: Server,
  },
  {
    href: ROUTES.adminLogs,
    label: "Logs",
    description: "Admin actions",
    Icon: ScrollText,
  },
] as const;

function isNavActive(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function initialsFor(name: string | undefined) {
  const parts = (name ?? "A").trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "A") + (parts[1]?.[0] ?? "")).toUpperCase();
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
  const { theme } = useTheme();
  const logoTone = theme === "dark" ? "light" : "dark";
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const mobileNavId = useId();

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileNavOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileNavOpen]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const prevOverflow = document.body.style.overflow;
    const prevTouch = document.body.style.touchAction;
    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.touchAction = prevTouch;
    };
  }, [mobileNavOpen]);

  return (
    <div className="app-shell flex min-h-full min-h-[100dvh] w-full max-w-full min-w-0 flex-1 bg-[#ececea] max-[1279px]:overflow-x-clip dark:bg-[#171717]">
      <aside className="sticky top-0 hidden h-[100dvh] w-[17.25rem] shrink-0 flex-col border-r border-[#e8ebe4] bg-white shadow-[8px_0_32px_rgba(17,17,17,0.03)] dark:border-[#2a2a2a] dark:bg-[#141414] dark:shadow-none lg:flex">
        <div className="px-5 pb-3 pt-5">
          <BrandLogo href={ROUTES.admin} size="header" tone={logoTone} />
          <span className="mt-3 inline-flex rounded-full bg-[#111111] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#c4f542] dark:bg-[#c4f542] dark:text-[#0a0a0a]">
            Admin
          </span>
        </div>

        <nav aria-label="Admin" className="min-h-0 flex-1 overflow-y-auto px-3">
          <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#9ca3af] dark:text-[#71717a]">
            Platform
          </p>
          <ul className="space-y-1">
            {ADMIN_NAV.map((item) => {
              const active = isNavActive(
                pathname,
                item.href,
                "exact" in item ? item.exact : false,
              );
              const Icon = item.Icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group flex items-center gap-3 rounded-[10px] px-2.5 py-2 text-sm font-semibold transition-[transform,background-color,color,box-shadow] duration-300",
                      active
                        ? "bg-[#c4f542] text-[#0a0a0a] shadow-none"
                        : "text-[#374151] hover:translate-x-1 hover:bg-[#f4f5f3] dark:text-[#e4e4e7] dark:hover:bg-[#27272a] dark:hover:text-[#fafafa]",
                    )}
                  >
                    <span
                      className={cn(
                        "sidebar-nav-icon inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition",
                        active
                          ? "bg-[#0a0a0a] text-[#c4f542]"
                          : "bg-[#eef0ea] text-[#111111] transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#111111] group-hover:text-[#c4f542] dark:bg-[#27272a] dark:text-[#c4f542] dark:group-hover:scale-110 dark:group-hover:bg-[#c4f542] dark:group-hover:text-[#0a0a0a]",
                      )}
                    >
                      <Icon className="h-4 w-4" strokeWidth={2} />
                    </span>
                    {toHeadingCase(item.label)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-auto border-t border-[#e8ebe4] p-3 dark:border-[#2a2a2a]">
          <div className="flex items-center gap-3 rounded-[10px] bg-[#f9faf8] px-3 py-3 dark:bg-[#1c1c1c]">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#111111] text-[11px] font-semibold text-white dark:bg-[#c4f542] dark:text-[#0a0a0a]">
              {initialsFor(user?.full_name)}
            </span>
            <span className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
                {user?.full_name}
              </p>
              <p className="truncate text-xs text-[#6b7280] dark:text-[#a1a1aa]">
                {user?.email}
              </p>
            </span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            <Link
              href={`${ROUTES.dashboard}?workspace=1`}
              className="inline-flex h-9 items-center justify-center rounded-[10px] border border-[#e5e7eb] bg-white text-xs font-semibold text-[#111111] transition hover:bg-[#f4f5f3] dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:text-[#f4f4f5] dark:hover:bg-[#27272a]"
            >
              Workspace
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[10px] border border-[#e5e7eb] bg-white text-xs font-semibold text-[#111111] transition hover:bg-[#f4f5f3] dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:text-[#f4f4f5] dark:hover:bg-[#27272a]"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className={cn(
            "sticky top-0 z-40 w-full border-b border-[#111111]/10 bg-white/95 shadow-sm shadow-[#111111]/[0.04] backdrop-blur-md dark:border-[#2a2a2a] dark:bg-[#141414]/95 dark:shadow-none lg:hidden",
            mobileNavOpen && "invisible",
          )}
          role="banner"
          aria-hidden={mobileNavOpen ? true : undefined}
        >
          <div className="flex w-full items-center gap-2 px-3 py-3">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <BrandLogo href={ROUTES.admin} size="header" tone={logoTone} />
              <span className="rounded-full bg-[#111111] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#c4f542] dark:bg-[#c4f542] dark:text-[#0a0a0a]">
                Admin
              </span>
            </div>
            <ThemeToggle />
            <button
              type="button"
              aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileNavOpen}
              aria-controls={mobileNavId}
              onClick={() => setMobileNavOpen((value) => !value)}
              className={cn(
                "inline-flex h-9 w-9 items-center justify-center rounded-full border transition",
                mobileNavOpen
                  ? "border-[#c4f542]/50 bg-[#eef6c4] text-[#0a0a0a] dark:bg-[#2a3218] dark:text-[#c4f542]"
                  : "border-[#e5e7eb] bg-white text-[#111111] hover:bg-[#f4f5f3] dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:text-[#f4f4f5] dark:hover:bg-[#27272a]",
              )}
            >
              {mobileNavOpen ? (
                <X className="h-5 w-5" strokeWidth={2} aria-hidden />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={2} aria-hidden />
              )}
            </button>
          </div>
        </header>

        <header className="sticky top-0 z-30 hidden h-16 shrink-0 items-center justify-between gap-4 border-b border-[#e8ebe4] bg-white/95 px-6 backdrop-blur-md dark:border-[#2a2a2a] dark:bg-[#141414]/95 lg:flex lg:px-8">
          <div className="min-w-0">
            <p className="truncate text-base font-semibold text-[#111111] dark:text-[#fafafa]">
              {toHeadingCase(title)}
            </p>
            {description ? (
              <p className="truncate text-xs text-[#6b7280] dark:text-[#a1a1aa]">
                {description}
              </p>
            ) : null}
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <ThemeToggle />
            <Link
              href={`${ROUTES.dashboard}?workspace=1`}
              className="inline-flex h-10 items-center rounded-full border border-[#e5e7eb] bg-white px-4 text-sm font-semibold text-[#111111] transition hover:bg-[#f4f5f3] dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:text-[#f4f4f5] dark:hover:bg-[#27272a]"
            >
              Customer workspace
            </Link>
          </div>
        </header>

        {mobileNavOpen && typeof document !== "undefined"
          ? createPortal(
              <div
                id={mobileNavId}
                role="dialog"
                aria-modal="true"
                aria-label="Admin menu"
                className="fixed inset-0 z-[200] grid h-[100dvh] max-h-[100dvh] w-full grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden bg-[#ececea] dark:bg-[#171717] lg:hidden"
              >
                <div className="relative flex shrink-0 items-center justify-between gap-3 border-b border-[#e5e7eb] bg-white px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] dark:border-[#2a2a2a] dark:bg-[#141414]">
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-[#c4f542]"
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1 pr-2">
                    <BrandLogo href={ROUTES.admin} size="header" tone={logoTone} />
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <ThemeToggle />
                    <button
                      type="button"
                      aria-label="Close navigation menu"
                      onClick={() => setMobileNavOpen(false)}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#111111]/10 bg-[#f4f5f3] text-[#111111] transition hover:bg-[#eef6c4] dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:text-[#f4f4f5] dark:hover:bg-[#27272a]"
                    >
                      <X className="h-5 w-5" strokeWidth={2} aria-hidden />
                    </button>
                  </div>
                </div>

                <nav
                  aria-label="Admin mobile"
                  className="min-h-0 overflow-y-auto overscroll-contain px-4 py-4"
                >
                  <p className="mb-3 px-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6b7280] dark:text-[#a1a1aa]">
                    Platform
                  </p>
                  <ul className="space-y-2">
                    {ADMIN_NAV.map((item) => {
                      const active = isNavActive(
                        pathname,
                        item.href,
                        "exact" in item ? item.exact : false,
                      );
                      const Icon = item.Icon;
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            onClick={() => setMobileNavOpen(false)}
                            className={cn(
                              "flex items-center gap-3 rounded-[10px] border bg-white px-3 py-2.5 transition-[border-color,box-shadow] duration-300 dark:bg-[#1c1c1c]",
                              active
                                ? "border-[#e8ebe4] border-l-[3px] border-l-[#111111] shadow-sm dark:border-[#3f3f46] dark:border-l-[#c4f542]"
                                : "border-[#e8ebe4] hover:border-[#d4d8cc] dark:border-[#2a2a2a] dark:hover:border-[#3f3f46]",
                            )}
                          >
                            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[#111111] text-[#c4f542]">
                              <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                            </span>
                            <span className="min-w-0 flex-1 text-left">
                              <span className="block text-[15px] font-semibold leading-tight text-[#111111] dark:text-[#fafafa]">
                                {toHeadingCase(item.label)}
                              </span>
                              <span className="mt-0.5 block truncate text-xs text-[#6b7280] dark:text-[#a1a1aa]">
                                {item.description}
                              </span>
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </nav>

                <div className="shrink-0 border-t border-[#e5e7eb] bg-white px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-12px_32px_rgba(17,17,17,0.06)] dark:border-[#2a2a2a] dark:bg-[#141414] dark:shadow-none">
                  <div className="flex items-center gap-3 rounded-[10px] border border-[#e8ebe4] bg-[#f9faf8] px-3 py-3 dark:border-[#3f3f46] dark:bg-[#1c1c1c]">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#111111] text-xs font-semibold text-white dark:bg-[#c4f542] dark:text-[#0a0a0a]">
                      {initialsFor(user?.full_name)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
                        {user?.full_name}
                      </p>
                      <p className="truncate text-xs text-[#6b7280] dark:text-[#a1a1aa]">
                        {user?.email}
                      </p>
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    <Link
                      href={`${ROUTES.dashboard}?workspace=1`}
                      onClick={() => setMobileNavOpen(false)}
                      className="inline-flex min-h-12 items-center justify-center rounded-[10px] border border-[#e5e7eb] bg-white px-3 text-sm font-semibold text-[#111111] shadow-sm dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:text-[#f4f4f5]"
                    >
                      Workspace
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileNavOpen(false);
                        void logout();
                      }}
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] bg-[#111111] px-3 text-sm font-semibold text-white shadow-sm dark:bg-[#c4f542] dark:text-[#0a0a0a]"
                    >
                      <LogOut className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden />
                      {toHeadingCase("Sign out")}
                    </button>
                  </div>
                </div>
              </div>,
              document.body,
            )
          : null}

        <main
          className={cn(
            "dash-sharp w-full min-w-0 flex-1 overflow-x-hidden bg-transparent px-2 pb-8 pt-3 min-[321px]:px-2.5 min-[375px]:px-3 min-[576px]:px-5 min-[576px]:pt-5 min-[768px]:px-6 lg:px-8 lg:pb-10 lg:pt-6 xl:px-10 2xl:px-12",
            mobileNavOpen && "max-lg:invisible",
          )}
          aria-hidden={mobileNavOpen ? true : undefined}
        >
          <SiteMotion variant="app">
            <div className="mb-3 min-w-0 min-[375px]:mb-4 sm:mb-6 lg:hidden">
              <h1 className="break-words text-xl font-semibold tracking-tight text-[#111111] min-[321px]:text-2xl min-[425px]:text-3xl sm:text-[2.5rem] dark:text-[#fafafa]">
                {toHeadingCase(title)}
              </h1>
              {description ? (
                <p className="mt-1 text-xs leading-snug text-[#6b7280] min-[375px]:mt-1.5 min-[375px]:text-sm sm:mt-2 sm:text-base dark:text-[#a1a1aa]">
                  {description}
                </p>
              ) : null}
            </div>
            {children}
          </SiteMotion>
        </main>
      </div>
    </div>
  );
}
