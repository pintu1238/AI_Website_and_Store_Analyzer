"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

import { BrandLogo } from "@/components/brand/BrandLogo";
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

export function AppShell({ children, title, description }: AppShellProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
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
  }, [pathname]);

  const navLinks = APP_NAV_ITEMS.map((item) => {
    const active = isNavActive(pathname, item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "inline-flex h-9 shrink-0 items-center rounded-full px-3.5 text-[13px] font-bold tracking-tight text-[#111111] transition sm:h-10 sm:px-4 sm:text-sm",
          active
            ? "bg-[#111111] text-white shadow-sm"
            : "hover:bg-[#c4f542] hover:text-[#111111]",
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
        className="sticky top-0 z-40 w-full border-b border-[#111111]/10 bg-white shadow-sm shadow-[#111111]/[0.04] backdrop-blur-md"
        role="banner"
      >
        <div className="mx-auto flex w-full max-w-[92rem] items-center gap-2 px-4 py-3.5 sm:gap-3 sm:px-6 sm:py-4 lg:px-8">
          <div className="flex shrink-0 items-center sm:pr-2">
            <BrandLogo href={ROUTES.dashboard} size="header" />
          </div>

          <nav
            className="flex min-w-0 flex-1 items-center justify-start gap-1 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] md:justify-center md:gap-1.5 [&::-webkit-scrollbar]:hidden"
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
                    ? "bg-[#c4f542] text-[#111111] ring-2 ring-[#c4f542]/30"
                    : "bg-[#111111] text-white hover:bg-[#111111]",
                )}
              >
                {initialsFor(user?.full_name)}
              </button>
              {menuOpen && (
                <div
                  id={menuId}
                  className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-60 rounded-2xl border border-[#e5e7eb] bg-white py-2"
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
              )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[92rem] flex-1 bg-transparent px-4 pb-8 pt-5 sm:px-6 lg:px-8 lg:pb-10 lg:pt-6">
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
