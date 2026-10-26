"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { SiteMotion } from "@/components/motion/SiteMotion";
import { APP_NAV_ITEMS } from "@/constants/navigation";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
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

export function AppShell({ children, title, description }: AppShellProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const showPageHeading =
    pathname !== ROUTES.dashboard &&
    pathname !== ROUTES.websites &&
    pathname !== ROUTES.scanner &&
    pathname !== ROUTES.history &&
    pathname !== ROUTES.profile;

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
  }, [pathname]);

  const navLinks = APP_NAV_ITEMS.map((item) => {
    const active = isNavActive(pathname, item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "inline-flex h-9 shrink-0 items-center rounded-full px-3 text-[13px] font-medium transition sm:h-10 sm:px-4 sm:text-sm",
          active
            ? "bg-[#1b2118] text-white"
            : "text-[#5c6558] hover:bg-[#f3f6ea] hover:text-[#1b2118]",
        )}
      >
        {item.label}
      </Link>
    );
  });

  return (
    <div className="flex min-h-full min-h-[100dvh] w-full flex-1 flex-col bg-[#f4f7ee]">
      <header
        className="sticky top-0 z-40 w-full border-b border-[#1b211814]/70 bg-white/95 backdrop-blur-md"
        role="banner"
      >
        <div className="mx-auto flex w-full max-w-[92rem] items-center gap-2 px-4 py-3 sm:gap-3 sm:px-6 sm:py-3.5 lg:px-8">
          <div className="flex shrink-0 items-center sm:pr-2">
            <BrandLogo href={ROUTES.dashboard} size="compact" />
          </div>

          <nav
            className="flex min-w-0 flex-1 items-center justify-start gap-0.5 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] md:justify-center [&::-webkit-scrollbar]:hidden"
            aria-label="Workspace"
          >
            {navLinks}
          </nav>

          <div className="relative shrink-0 pl-1 sm:pl-2" ref={menuRef}>
              <button
                type="button"
                aria-label="Account menu"
                aria-expanded={menuOpen}
                aria-controls={menuId}
                onClick={() => setMenuOpen((value) => !value)}
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-semibold transition sm:h-10 sm:w-10",
                  menuOpen
                    ? "bg-[#505b3b] text-[#f7f9f4] ring-2 ring-[#505b3b]/30"
                    : "bg-[#1b2118] text-white hover:bg-[#111111]",
                )}
              >
                {initialsFor(user?.full_name)}
              </button>
              {menuOpen && (
                <div
                  id={menuId}
                  className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-60 rounded-2xl border border-[#1b211814] bg-white py-2"
                >
                  <div className="border-b border-[#1b211814]/60 px-4 py-2.5">
                    <p className="truncate text-sm font-semibold text-[#1b2118]">{user?.full_name}</p>
                    <p className="truncate text-xs text-[#687064]">{user?.email}</p>
                  </div>
                  <Link
                    href={ROUTES.profile}
                    className="mx-2 mt-1 block rounded-xl px-3 py-2 text-sm text-[#1b2118] hover:bg-[#f7f9f4]"
                  >
                    View profile
                  </Link>
                  <Link
                    href={ROUTES.settings}
                    className="mx-2 block rounded-xl px-3 py-2 text-sm text-[#1b2118] hover:bg-[#f7f9f4]"
                  >
                    Settings
                  </Link>
                  <button
                    type="button"
                    onClick={() => void logout()}
                    className="mx-2 mb-1 mt-1 block w-[calc(100%-1rem)] rounded-xl px-3 py-2 text-left text-sm text-[#1b2118] hover:bg-[#f7f9f4]"
                  >
                    Sign out
                  </button>
                </div>
              )}
          </div>
        </div>
      </header>

      <main
        className={cn(
          "mx-auto w-full max-w-[92rem] flex-1 overflow-y-auto px-4 py-5 sm:px-6 lg:px-8 lg:py-6",
          (pathname === ROUTES.dashboard ||
            pathname === ROUTES.websites ||
            pathname === ROUTES.scanner ||
            pathname === ROUTES.history ||
            pathname === ROUTES.profile) &&
            "dashboard-canvas",
        )}
      >
        <SiteMotion variant="app">
          {showPageHeading && (
            <div className="mb-6">
              <h1 className="text-3xl font-semibold tracking-tight text-[#1b2118] sm:text-[2.1rem]">
                {title}
              </h1>
              {description && (
                <p className="mt-1 text-sm text-[#687064]">{description}</p>
              )}
            </div>
          )}
          {children}
        </SiteMotion>
      </main>
    </div>
  );
}
