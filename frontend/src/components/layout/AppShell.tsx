"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import { BrandLogo } from "@/components/brand/BrandLogo";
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
    pathname !== ROUTES.scanner;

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

  const navLinks = (
    <>
      {APP_NAV_ITEMS.map((item) => {
        const active = isNavActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "inline-flex h-10 shrink-0 items-center rounded-full px-4 text-sm font-medium transition",
              active
                ? "bg-[#1b2118] text-white shadow-sm"
                : "text-[#5c6558] hover:bg-white/70 hover:text-[#1b2118]",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );

  return (
    <div className="flex min-h-full flex-1 bg-[#d8e0cc] p-2.5 sm:p-4 lg:p-5">
      <div className="mx-auto flex w-full max-w-[92rem] flex-1 flex-col rounded-[1.6rem] bg-[#f4f7ee] shadow-[0_24px_70px_rgba(27,33,24,0.12)] sm:rounded-[1.85rem] lg:rounded-[2.15rem]">
        <header className="sticky top-0 z-40 bg-[#f4f7ee]/90 px-3 py-3.5 backdrop-blur-md sm:px-5 lg:px-7">
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 lg:gap-x-8">
            <div className="col-start-1 row-start-1 inline-flex items-center rounded-full border border-[#1b211814] bg-white py-1.5 pl-1.5 pr-4 shadow-sm">
              <BrandLogo href={ROUTES.dashboard} tagline={false} />
            </div>

            <nav
              className="col-span-3 row-start-2 flex items-center gap-1 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:justify-center [&::-webkit-scrollbar]:hidden"
              aria-label="Workspace"
            >
              {navLinks}
            </nav>

            <div className="relative col-start-3 row-start-1 ml-auto" ref={menuRef}>
                <button
                  type="button"
                  aria-label="Account menu"
                  aria-expanded={menuOpen}
                  aria-controls={menuId}
                  onClick={() => setMenuOpen((value) => !value)}
                  className={cn(
                    "inline-flex h-10 w-10 items-center justify-center rounded-full text-[11px] font-semibold transition",
                    menuOpen
                      ? "bg-[#505b3b] text-[#f7f9f4]"
                      : "bg-[#1b2118] text-white hover:bg-[#111111]",
                  )}
                >
                  {initialsFor(user?.full_name)}
                </button>
                {menuOpen && (
                  <div
                    id={menuId}
                    className="absolute right-0 top-full z-50 mt-2 w-60 rounded-2xl border border-[#1b211814] bg-white py-2 shadow-xl shadow-[#1b2118]/10"
                  >
                    <div className="px-4 py-2">
                      <p className="truncate text-sm font-semibold text-[#1b2118]">{user?.full_name}</p>
                      <p className="truncate text-xs text-[#687064]">{user?.email}</p>
                    </div>
                    <Link
                      href={ROUTES.profile}
                      className="mx-2 block rounded-xl px-3 py-2 text-sm text-[#1b2118] hover:bg-[#f7f9f4]"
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
                      className="mx-2 mt-1 block w-[calc(100%-1rem)] rounded-xl px-3 py-2 text-left text-sm text-[#1b2118] hover:bg-[#f7f9f4]"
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
            "flex-1 overflow-y-auto px-4 py-5 sm:px-6 lg:px-8 lg:py-6",
            (pathname === ROUTES.dashboard ||
              pathname === ROUTES.websites ||
              pathname === ROUTES.scanner) &&
              "dashboard-canvas",
          )}
        >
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
        </main>
      </div>
    </div>
  );
}
