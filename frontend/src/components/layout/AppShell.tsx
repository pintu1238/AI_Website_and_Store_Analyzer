"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LogOut, Menu, User, X } from "lucide-react";

import { BrandLogo } from "@/components/brand/BrandLogo";
import {
  IconDashboard,
  IconHistory,
  IconProfile,
  IconScanner,
  IconWebsites,
} from "@/components/icons/NavIcons";
import { SiteMotion } from "@/components/motion/SiteMotion";
import { APP_NAV_ITEMS } from "@/constants/navigation";
import { PROTECTED_ROUTE_PREFIXES, ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

type AppShellProps = {
  children: React.ReactNode;
  title: string;
  description?: string;
};

function isNavActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function initialsFor(name: string | undefined) {
  const parts = (name ?? "A").trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "A") + (parts[1]?.[0] ?? "")).toUpperCase();
}

const NAV_ICON_BY_KEY = {
  dashboard: IconDashboard,
  scanner: IconScanner,
  websites: IconWebsites,
  history: IconHistory,
  profile: IconProfile,
} as const;

export function AppShell({ children, title, description }: AppShellProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const mobileNavId = useId();
  const showPageHeading =
    pathname !== ROUTES.dashboard &&
    pathname !== ROUTES.websites &&
    !(pathname.startsWith(`${ROUTES.websites}/`) && pathname.length > ROUTES.websites.length + 1) &&
    pathname !== ROUTES.scanner &&
    pathname !== ROUTES.history &&
    pathname !== ROUTES.profile &&
    !(pathname === ROUTES.audits || pathname.startsWith(`${ROUTES.audits}/`));

  useEffect(() => {
    if (!menuOpen) return;
    function onPointer(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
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

  const navLinks = APP_NAV_ITEMS.filter((item) => item.href !== ROUTES.profile).map((item) => {
    const active = isNavActive(pathname, item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "app-workspace-nav-link inline-flex h-9 shrink-0 items-center px-3.5 text-[13px] font-bold tracking-tight transition-colors duration-300 sm:h-10 sm:px-4 sm:text-sm",
          active ? "app-workspace-nav-link--active text-[#111111]" : "text-[#6b7280] hover:text-[#111111]",
        )}
      >
        {item.label}
      </Link>
    );
  });

  const isAppWorkspace = PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  return (
    <div
      className={cn(
        "flex min-h-full min-h-[100dvh] w-full flex-1 flex-col",
        isAppWorkspace ? "bg-[#ececea]" : "bg-[#f4f7ee]",
      )}
    >
      <header
        className={cn(
          "sticky top-0 z-40 w-full border-b border-[#111111]/10 bg-white/95 shadow-sm shadow-[#111111]/[0.04] backdrop-blur-md",
          mobileNavOpen && "max-md:invisible",
        )}
        role="banner"
        aria-hidden={mobileNavOpen ? true : undefined}
      >
        <div className="mx-auto flex w-full max-w-[92rem] items-center gap-2 px-3 py-3 sm:gap-3 sm:px-6 sm:py-3.5 md:py-4 lg:px-8">
          <div className="flex min-w-0 flex-1 items-center md:flex-none md:pr-2">
            <BrandLogo href={ROUTES.dashboard} size="header" />
          </div>

          <nav
            className="hidden min-w-0 flex-1 items-center justify-center gap-1.5 md:flex"
            aria-label="Workspace"
          >
            {navLinks}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileNavOpen}
              aria-controls={mobileNavId}
              onClick={() => {
                setMenuOpen(false);
                setMobileNavOpen((value) => !value);
              }}
              className={cn(
                "inline-flex h-9 w-9 items-center justify-center rounded-full border transition md:hidden",
                mobileNavOpen
                  ? "border-[#c4f542]/50 bg-[#eef6c4] text-[#111111]"
                  : "border-[#e5e7eb] bg-white text-[#111111] hover:bg-[#f4f5f3]",
              )}
            >
              {mobileNavOpen ? (
                <X className="h-5 w-5" strokeWidth={2} aria-hidden />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={2} aria-hidden />
              )}
            </button>

            <div className="relative hidden md:block" ref={menuRef}>
              <button
                type="button"
                aria-label="Account menu"
                aria-expanded={menuOpen}
                aria-controls={menuId}
                onClick={() => {
                  setMobileNavOpen(false);
                  setMenuOpen((value) => !value);
                }}
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-semibold transition sm:h-10 sm:w-10",
                  menuOpen
                    ? "bg-[#c4f542] text-[#111111] ring-2 ring-[#c4f542]/30"
                    : "bg-[#111111] text-white hover:bg-[#111111]",
                )}
              >
                {initialsFor(user?.full_name)}
              </button>
              {menuOpen ? (
                <div
                  id={menuId}
                  className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-60 rounded-2xl border border-[#e5e7eb] bg-white py-2 shadow-[0_22px_48px_rgba(17,17,17,0.12)]"
                >
                  <div className="border-b border-[#e5e7eb]/60 px-4 py-2.5">
                    <p className="truncate text-sm font-semibold text-[#111111]">{user?.full_name}</p>
                    <p className="truncate text-xs text-[#6b7280]">{user?.email}</p>
                  </div>
                  <Link
                    href={ROUTES.profile}
                    className="mx-2 mt-1 block rounded-xl px-3 py-2 text-sm text-[#111111] hover:bg-[#f4f5f3]"
                  >
                    {toHeadingCase("View profile")}
                  </Link>
                  <button
                    type="button"
                    onClick={() => void logout()}
                    className="mx-2 mb-1 mt-1 block w-[calc(100%-1rem)] rounded-xl px-3 py-2 text-left text-sm text-[#111111] hover:bg-[#f4f5f3]"
                  >
                    {toHeadingCase("Sign out")}
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>

      </header>

      {mobileNavOpen && typeof document !== "undefined"
        ? createPortal(
            <div
              id={mobileNavId}
              role="dialog"
              aria-modal="true"
              aria-label="Workspace menu"
              className="fixed inset-0 z-[200] grid h-[100dvh] max-h-[100dvh] w-full grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden bg-[#ececea] md:hidden"
            >
              <div className="relative flex shrink-0 items-center justify-between gap-3 border-b border-[#e5e7eb] bg-white px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-[#c4f542]"
                  aria-hidden
                />
                <div className="min-w-0 flex-1 pr-2">
                  <BrandLogo href={ROUTES.dashboard} size="header" />
                </div>
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setMobileNavOpen(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#111111]/10 bg-[#f4f5f3] text-[#111111] transition hover:bg-[#eef6c4]"
                >
                  <X className="h-5 w-5" strokeWidth={2} aria-hidden />
                </button>
              </div>

              <nav
                aria-label="Workspace mobile"
                className="min-h-0 overflow-y-auto overscroll-contain px-4 py-4"
              >
                <p className="mb-3 px-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6b7280]">
                  Workspace
                </p>
                <ul className="space-y-2">
                  {APP_NAV_ITEMS.map((item) => {
                    const active = isNavActive(pathname, item.href);
                    const Icon = NAV_ICON_BY_KEY[item.icon];
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setMobileNavOpen(false)}
                          className={cn(
                            "flex items-center gap-3 rounded-2xl border bg-white px-3 py-2.5 transition-[border-color,box-shadow] duration-300",
                            active
                              ? "border-[#e8ebe4] border-l-[3px] border-l-[#111111] shadow-sm"
                              : "border-[#e8ebe4] hover:border-[#d4d8cc]",
                          )}
                        >
                          <span
                            className={cn(
                              "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
                              active ? "bg-[#111111] text-[#c4f542]" : "bg-[#111111] text-[#c4f542]",
                            )}
                          >
                            <Icon className="h-[18px] w-[18px]" />
                          </span>
                          <span className="min-w-0 flex-1 text-left">
                            <span className="block text-[15px] font-semibold leading-tight text-[#111111]">
                              {item.label}
                            </span>
                            <span className="mt-0.5 block truncate text-xs text-[#6b7280]">
                              {item.description}
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <div className="shrink-0 border-t border-[#e5e7eb] bg-white px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-12px_32px_rgba(17,17,17,0.06)]">
                <div className="flex items-center gap-3 rounded-2xl border border-[#e8ebe4] bg-[#f9faf8] px-3 py-3">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#111111] text-xs font-semibold text-white">
                    {initialsFor(user?.full_name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#111111]">{user?.full_name}</p>
                    <p className="truncate text-xs text-[#6b7280]">{user?.email}</p>
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <Link
                    href={ROUTES.profile}
                    onClick={() => setMobileNavOpen(false)}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#e5e7eb] bg-white px-3 text-sm font-semibold text-[#111111] shadow-sm"
                  >
                    <User className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden />
                    {toHeadingCase("View profile")}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileNavOpen(false);
                      void logout();
                    }}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#111111] px-3 text-sm font-semibold text-white shadow-sm"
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
          "mx-auto w-full max-w-[92rem] flex-1 bg-transparent px-3 pb-8 pt-5 sm:px-6 lg:px-8 lg:pb-10 lg:pt-6",
          mobileNavOpen && "max-md:invisible",
        )}
        aria-hidden={mobileNavOpen ? true : undefined}
      >
        <SiteMotion variant="app">
          {showPageHeading && (
            <div className="mb-6">
              <h1 className="text-3xl font-semibold tracking-tight text-[#111111] sm:text-[2.1rem]">
                {toHeadingCase(title)}
              </h1>
              {description && (
                <p className="mt-1 text-sm text-[#6b7280]">
                  {description.includes(".") ? description : toHeadingCase(description)}
                </p>
              )}
            </div>
          )}
          {children}
        </SiteMotion>
      </main>
    </div>
  );
}
