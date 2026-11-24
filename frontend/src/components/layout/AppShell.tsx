"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LogOut, Menu, PanelLeft, Radar, User, X } from "lucide-react";

import { BrandLogo } from "@/components/brand/BrandLogo";
import {
  IconDashboard,
  IconHistory,
  IconProfile,
  IconScanner,
  IconWebsites,
} from "@/components/icons/NavIcons";
import { SiteMotion } from "@/components/motion/SiteMotion";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { APP_NAV_ITEMS } from "@/constants/navigation";
import { PROTECTED_ROUTE_PREFIXES, ROUTES } from "@/constants/routes";
import { useTheme } from "@/context/ThemeContext";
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

const NEW_SCAN_HASH = "analyze";
const NEW_SCAN_HREF = `${ROUTES.scanner}#${NEW_SCAN_HASH}`;

function focusScannerNewScanField() {
  const input =
    document.getElementById("scanner-banner-url") ??
    document.getElementById("analyze");
  if (!input) return false;
  input.scrollIntoView({ behavior: "smooth", block: "center" });
  if (input instanceof HTMLInputElement) {
    window.setTimeout(() => {
      input.focus({ preventScroll: true });
      input.select();
    }, 280);
  }
  return true;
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

const SIDEBAR_ITEMS = APP_NAV_ITEMS.filter((item) => item.href !== ROUTES.profile);
const SIDEBAR_RAIL = 68;
const SIDEBAR_MIN = 275;
const SIDEBAR_MAX = 400;
const SIDEBAR_DEFAULT = 276;

/** Survives page changes so a new shell does not flash open before storage is read. */
let sidebarCache: { open: boolean; width: number } | null = null;

function commitSidebar(open: boolean, width: number) {
  const nextWidth = Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, width));
  sidebarCache = { open, width: nextWidth };
  try {
    window.localStorage.setItem("app-sidebar-open", open ? "1" : "0");
    window.localStorage.setItem("app-sidebar-width", String(nextWidth));
  } catch {
    /* Ignore private-mode storage failures. */
  }
  return nextWidth;
}

function SidebarTip({
  label,
  shortcut,
  className,
  children,
}: {
  label: string;
  shortcut?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  const show = (node: HTMLElement) => {
    const rect = node.getBoundingClientRect();
    setPos({ top: rect.top + rect.height / 2, left: rect.right + 10 });
  };

  return (
    <span
      className={cn("inline-flex", className)}
      onMouseEnter={(event) => show(event.currentTarget)}
      onMouseLeave={() => setPos(null)}
      onFocus={(event) => show(event.currentTarget)}
      onBlur={() => setPos(null)}
    >
      {children}
      {pos && typeof document !== "undefined"
        ? createPortal(
            <span
              role="tooltip"
              className="pointer-events-none fixed z-[80] flex -translate-y-1/2 items-center gap-2 rounded-lg border border-white/10 bg-[#2a2a2a] px-2.5 py-1.5 text-xs font-medium text-white shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
              style={{ top: pos.top, left: pos.left }}
            >
              {label}
              {shortcut ? (
                <kbd className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-[#d4d4d8]">
                  {shortcut}
                </kbd>
              ) : null}
            </span>,
            document.body,
          )
        : null}
    </span>
  );
}

export function AppShell({ children, title, description }: AppShellProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const logoTone = theme === "dark" ? "light" : "dark";
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(() => sidebarCache?.open ?? true);
  const [sidebarWidth, setSidebarWidth] = useState(() => sidebarCache?.width ?? SIDEBAR_DEFAULT);
  const [dragWidth, setDragWidth] = useState<number | null>(null);
  const [resizing, setResizing] = useState(false);
  const [sidebarReady, setSidebarReady] = useState(false);
  const sidebarWidthRef = useRef(sidebarCache?.width ?? SIDEBAR_DEFAULT);
  const sidebarOpenRef = useRef(sidebarCache?.open ?? true);
  const mobileNavId = useId();
  const showPageHeading =
    pathname !== ROUTES.dashboard &&
    pathname !== ROUTES.websites &&
    !(pathname.startsWith(`${ROUTES.websites}/`) && pathname.length > ROUTES.websites.length + 1) &&
    pathname !== ROUTES.scanner &&
    pathname !== ROUTES.history &&
    pathname !== ROUTES.profile &&
    !(pathname === ROUTES.audits || pathname.startsWith(`${ROUTES.audits}/`)) &&
  !(pathname === ROUTES.viewStore || pathname.startsWith(`${ROUTES.viewStore}/`));

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useLayoutEffect(() => {
    if (!sidebarCache) {
      const stored = window.localStorage.getItem("app-sidebar-open");
      const storedWidth = Number(window.localStorage.getItem("app-sidebar-width"));
      const open = stored !== "0";
      const width =
        storedWidth >= SIDEBAR_MIN && storedWidth <= SIDEBAR_MAX ? storedWidth : SIDEBAR_DEFAULT;
      sidebarCache = { open, width };
    }
    sidebarWidthRef.current = sidebarCache.width;
    sidebarOpenRef.current = sidebarCache.open;
    setSidebarOpen(sidebarCache.open);
    setSidebarWidth(sidebarCache.width);
    setSidebarReady(true);
  }, []);

  useEffect(() => {
    sidebarOpenRef.current = sidebarOpen;
  }, [sidebarOpen]);

  useEffect(() => {
    sidebarWidthRef.current = sidebarWidth;
  }, [sidebarWidth]);

  useEffect(() => {
    if (!sidebarReady) return;
    sidebarCache = { open: sidebarOpen, width: sidebarWidth };
    window.localStorage.setItem("app-sidebar-open", sidebarOpen ? "1" : "0");
    window.localStorage.setItem("app-sidebar-width", String(sidebarWidth));
  }, [sidebarOpen, sidebarWidth, sidebarReady]);

  const beginResize = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    const handle = event.currentTarget;
    const startX = event.clientX;
    const startedOpen = sidebarOpenRef.current;
    const startWidth = startedOpen ? sidebarWidthRef.current : SIDEBAR_RAIL;
    setResizing(true);
    const previousCursor = document.body.style.cursor;
    const previousSelect = document.body.style.userSelect;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";

    const widthAt = (clientX: number) => {
      const raw = startWidth + clientX - startX;
      if (!startedOpen) {
        if (raw < SIDEBAR_MIN) return SIDEBAR_RAIL;
        return Math.min(SIDEBAR_MAX, raw);
      }
      return Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, raw));
    };

    const finish = (clientX: number) => {
      const moved = Math.abs(clientX - startX) >= 4;
      if (moved) {
        const next = widthAt(clientX);
        if (!startedOpen && next < SIDEBAR_MIN) {
          commitSidebar(false, sidebarWidthRef.current);
          sidebarOpenRef.current = false;
          setSidebarOpen(false);
        } else {
          const width = commitSidebar(true, Math.max(next, SIDEBAR_MIN));
          sidebarWidthRef.current = width;
          sidebarOpenRef.current = true;
          setSidebarWidth(width);
          setSidebarOpen(true);
        }
      }
      setDragWidth(null);
      setResizing(false);
      document.body.style.cursor = previousCursor;
      document.body.style.userSelect = previousSelect;
      handle.removeEventListener("pointermove", onMove);
      handle.removeEventListener("pointerup", onUp);
      handle.removeEventListener("pointercancel", onUp);
    };
    const onMove = (ev: PointerEvent) => setDragWidth(widthAt(ev.clientX));
    const onUp = (ev: PointerEvent) => finish(ev.clientX);

    try {
      handle.setPointerCapture(event.pointerId);
    } catch {
      /* Ignore if the pointer is already gone. */
    }
    handle.addEventListener("pointermove", onMove);
    handle.addEventListener("pointerup", onUp);
    handle.addEventListener("pointercancel", onUp);
  };

  const nudgeSidebar = (delta: number) => {
    if (!sidebarOpenRef.current) {
      if (delta > 0) {
        const width = commitSidebar(true, SIDEBAR_MIN);
        sidebarOpenRef.current = true;
        sidebarWidthRef.current = width;
        setSidebarOpen(true);
        setSidebarWidth(width);
      }
      return;
    }
    const width = commitSidebar(true, sidebarWidthRef.current + delta);
    sidebarWidthRef.current = width;
    setSidebarWidth(width);
  };

  const visualWidth = dragWidth ?? (sidebarOpen ? sidebarWidth : SIDEBAR_RAIL);
  const wide = visualWidth >= 200;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || !event.shiftKey || event.altKey) return;
      if (event.key.toLowerCase() !== "s") return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }
      event.preventDefault();
      const next = !sidebarOpenRef.current;
      const width = commitSidebar(next, sidebarWidthRef.current);
      sidebarOpenRef.current = next;
      sidebarWidthRef.current = width;
      setSidebarOpen(next);
      setSidebarWidth(width);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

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

  const isAppWorkspace = PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  return (
    <div
      className={cn(
        "app-shell flex min-h-full min-h-[100dvh] w-full max-w-full min-w-0 flex-1 max-[1279px]:overflow-x-clip",
        isAppWorkspace
          ? "bg-[#ececea] dark:bg-[#171717]"
          : "bg-[#f4f7ee] dark:bg-[#171717]",
      )}
    >
      <aside
        id="app-sidebar"
        style={{ width: visualWidth }}
        className={cn(
          "relative sticky top-0 hidden h-[100dvh] shrink-0 flex-col overflow-hidden border-r border-[#e8ebe4] bg-white shadow-[8px_0_32px_rgba(17,17,17,0.03)] dark:border-[#2a2a2a] dark:bg-[#141414] dark:shadow-none xl:flex",
          !resizing && "transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        )}
      >
        <div
          className={cn(
            "relative z-40 flex items-center pt-4",
            wide ? "justify-between gap-2 px-4 pb-3" : "justify-center px-2 pb-3",
          )}
        >
          {wide ? (
            <div className="min-w-0 overflow-hidden">
              <BrandLogo href={ROUTES.dashboard} size="header" tone={logoTone} />
            </div>
          ) : null}
          <SidebarTip label={wide ? "Close sidebar" : "Open sidebar"} shortcut="Ctrl+Shift+S">
            <div className={cn("relative h-9 w-9 shrink-0", !wide && "group/rail")}>
              {wide ? null : (
                <span className="absolute inset-0 flex items-center justify-center transition-opacity duration-150 group-hover/rail:pointer-events-none group-hover/rail:opacity-0 group-focus-within/rail:pointer-events-none group-focus-within/rail:opacity-0">
                  <BrandLogo href={ROUTES.dashboard} size="compact" tone={logoTone} />
                </span>
              )}
              <button
                type="button"
                aria-label={wide ? "Close sidebar" : "Open sidebar"}
                aria-expanded={wide}
                aria-controls="app-sidebar"
                aria-keyshortcuts="Control+Shift+S"
                onClick={() => {
                  const next = !sidebarOpenRef.current;
                  const width = commitSidebar(next, sidebarWidthRef.current);
                  sidebarOpenRef.current = next;
                  sidebarWidthRef.current = width;
                  setSidebarOpen(next);
                  setSidebarWidth(width);
                }}
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-[10px] text-[#111111] transition hover:bg-[#f4f5f3] dark:text-[#f4f4f5] dark:hover:bg-[#27272a]",
                  wide
                    ? "relative"
                    : "pointer-events-none absolute inset-0 opacity-0 group-hover/rail:pointer-events-auto group-hover/rail:opacity-100 group-focus-within/rail:pointer-events-auto group-focus-within/rail:opacity-100",
                )}
              >
                <PanelLeft className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden />
              </button>
            </div>
          </SidebarTip>
        </div>
        <div className={cn("relative z-40", wide ? "px-3 pb-2" : "flex justify-center px-2 pb-2")}>
          <p
            className={cn(
              "overflow-hidden px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] whitespace-nowrap text-[#9ca3af] transition-[opacity,max-height] duration-200 dark:text-[#71717a]",
              wide ? "max-h-8 opacity-100" : "hidden",
            )}
          >
            Account
          </p>
          {wide ? (
            <Link
              href={ROUTES.profile}
              aria-current={isNavActive(pathname, ROUTES.profile) ? "page" : undefined}
              className={cn(
                "group flex w-full items-center gap-3 rounded-[10px] px-2.5 py-2 text-sm font-semibold transition-[transform,background-color,color,box-shadow] duration-300",
                isNavActive(pathname, ROUTES.profile)
                  ? "bg-[#111111] text-white shadow-[0_8px_20px_rgba(17,17,17,0.12)] dark:bg-[#c4f542] dark:text-[#0a0a0a] dark:shadow-none"
                  : "text-[#374151] hover:translate-x-1 hover:bg-[#f4f5f3] dark:text-[#e4e4e7] dark:hover:bg-[#27272a] dark:hover:text-[#fafafa]",
              )}
            >
              <span
                className={cn(
                  "sidebar-nav-icon inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                  isNavActive(pathname, ROUTES.profile)
                    ? "bg-[#c4f542] text-[#0a0a0a] dark:bg-[#0a0a0a] dark:text-[#c4f542]"
                    : "bg-[#eef0ea] text-[#111111] dark:bg-[#27272a] dark:text-[#c4f542]",
                )}
              >
                <User className="sidebar-nav-glyph h-4 w-4" strokeWidth={2} aria-hidden />
              </span>
              Profile
            </Link>
          ) : (
            <SidebarTip label="Profile">
              <Link
                href={ROUTES.profile}
                aria-label="Profile"
                aria-current={isNavActive(pathname, ROUTES.profile) ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-[10px]",
                  isNavActive(pathname, ROUTES.profile)
                    ? "bg-[#c4f542] text-[#0a0a0a]"
                    : "bg-[#eef0ea] text-[#111111] dark:bg-[#27272a] dark:text-[#c4f542]",
                )}
              >
                <User className="h-4 w-4" strokeWidth={2} aria-hidden />
              </Link>
            </SidebarTip>
          )}
        </div>
        <nav aria-label="Workspace" className="relative z-40 min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3">
          <p
            className={cn(
              "overflow-hidden px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] whitespace-nowrap text-[#9ca3af] transition-[opacity,max-height] duration-200 dark:text-[#71717a]",
              wide ? "max-h-8 opacity-100" : "max-h-0 pb-0 opacity-0",
            )}
          >
            Workspace
          </p>
          <ul className="space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const active = isNavActive(pathname, item.href);
              const Icon = NAV_ICON_BY_KEY[item.icon];
              const link = (
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  aria-label={wide ? undefined : item.label}
                  className={cn(
                    "group flex items-center rounded-[10px] py-2 text-sm font-semibold transition-[transform,background-color,color,box-shadow] duration-300",
                    wide ? "gap-3 px-2.5" : "justify-center px-1.5",
                    active
                      ? "bg-[#111111] text-white shadow-[0_8px_20px_rgba(17,17,17,0.12)] dark:bg-[#c4f542] dark:text-[#0a0a0a] dark:shadow-none"
                      : "text-[#374151] hover:bg-[#f4f5f3] dark:text-[#e4e4e7] dark:hover:bg-[#27272a] dark:hover:text-[#fafafa]",
                    wide && !active && "hover:translate-x-1",
                  )}
                >
                  <span
                    className={cn(
                      "sidebar-nav-icon inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition",
                      active
                        ? "bg-[#c4f542] text-[#0a0a0a] dark:bg-[#0a0a0a] dark:text-[#c4f542]"
                        : "bg-[#eef0ea] text-[#111111] transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#111111] group-hover:text-[#c4f542] dark:bg-[#27272a] dark:text-[#c4f542] dark:group-hover:scale-110 dark:group-hover:bg-[#c4f542] dark:group-hover:text-[#0a0a0a]",
                    )}
                  >
                    <Icon className="sidebar-nav-glyph h-4 w-4" strokeWidth={2} />
                  </span>
                  <span
                    className={cn(
                      "overflow-hidden whitespace-nowrap transition-[opacity,max-width] duration-200",
                      wide ? "max-w-[18rem] opacity-100" : "max-w-0 opacity-0",
                    )}
                  >
                    {item.label}
                  </span>
                </Link>
              );
              return (
                <li key={item.href}>
                  {wide ? (
                    link
                  ) : (
                    <SidebarTip className="flex w-full justify-center" label={item.label}>
                      {link}
                    </SidebarTip>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
        <div className={cn("relative z-40 mt-auto border-t border-[#e8ebe4] dark:border-[#2a2a2a]", wide ? "p-3" : "p-2")}>
          <Link
            href={ROUTES.profile}
            aria-label="Profile"
            className={cn(
              "flex items-center transition hover:bg-[#f4f5f3] dark:hover:bg-[#27272a]",
              wide
                ? "gap-3 rounded-[10px] bg-[#f9faf8] px-3 py-3 dark:bg-[#1c1c1c]"
                : "justify-center rounded-full",
            )}
          >
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#111111] text-[11px] font-semibold text-white dark:bg-[#c4f542] dark:text-[#0a0a0a]">
              {initialsFor(user?.full_name)}
            </span>
            <span
              className={cn(
                "min-w-0 overflow-hidden",
                wide ? "max-w-[16rem] opacity-100" : "hidden",
              )}
            >
              <p className="truncate text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
                {user?.full_name}
              </p>
              <p className="truncate text-xs text-[#6b7280] dark:text-[#a1a1aa]">{user?.email}</p>
            </span>
          </Link>
          {wide ? (
            <button
              type="button"
              onClick={() => void logout()}
              className="mt-2 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[10px] border border-[#e5e7eb] bg-white text-xs font-semibold text-[#111111] transition hover:bg-[#f4f5f3] dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:text-[#f4f4f5] dark:hover:bg-[#27272a]"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
              Sign out
            </button>
          ) : (
            <div className="mt-2 flex justify-center">
              <SidebarTip label="Sign out">
                <button
                  type="button"
                  aria-label="Sign out"
                  onClick={() => void logout()}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#e5e7eb] bg-white text-[#111111] transition hover:bg-[#f4f5f3] dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:text-[#f4f4f5] dark:hover:bg-[#27272a]"
                >
                  <LogOut className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
                </button>
              </SidebarTip>
            </div>
          )}
        </div>
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize sidebar"
          aria-valuemin={sidebarOpen ? SIDEBAR_MIN : SIDEBAR_RAIL}
          aria-valuemax={SIDEBAR_MAX}
          aria-valuenow={Math.round(visualWidth)}
          tabIndex={0}
          onPointerDown={beginResize}
          onDoubleClick={() => {
            const width = commitSidebar(true, SIDEBAR_DEFAULT);
            sidebarOpenRef.current = true;
            sidebarWidthRef.current = width;
            setDragWidth(null);
            setSidebarWidth(width);
            setSidebarOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              nudgeSidebar(event.shiftKey ? -48 : -24);
            } else if (event.key === "ArrowRight") {
              event.preventDefault();
              nudgeSidebar(event.shiftKey ? 48 : 24);
            }
          }}
          className="group/resize absolute inset-y-0 right-0 z-50 w-3 cursor-col-resize touch-none"
        >
          <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-transparent transition group-hover/resize:w-0.5 group-hover/resize:bg-[#c4f542] group-focus-visible/resize:w-0.5 group-focus-visible/resize:bg-[#c4f542]" />
        </div>
      </aside>

      <div className="flex min-w-0 max-w-full flex-1 flex-col">
      <header
        className={cn(
          "sticky top-0 z-40 w-full border-b border-[#111111]/10 bg-white/95 shadow-sm shadow-[#111111]/[0.04] backdrop-blur-md dark:border-[#2a2a2a] dark:bg-[#141414]/95 dark:shadow-none xl:hidden",
          mobileNavOpen && "invisible",
        )}
        role="banner"
        aria-hidden={mobileNavOpen ? true : undefined}
      >
        <div className="flex w-full items-center gap-2 px-3 py-3">
          <div className="flex min-w-0 flex-1 items-center">
            <BrandLogo href={ROUTES.dashboard} size="header" tone={logoTone} />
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

      <header className="sticky top-0 z-30 hidden h-16 shrink-0 items-center justify-between gap-4 border-b border-[#e8ebe4] bg-white/95 px-6 backdrop-blur-md dark:border-[#2a2a2a] dark:bg-[#141414]/95 xl:flex xl:px-8">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
            {toHeadingCase(title)}
          </p>
          {description ? (
            <p className="truncate text-xs text-[#6b7280] dark:text-[#a1a1aa]">
              {description.includes(".") ? description : toHeadingCase(description)}
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <ThemeToggle />
          <Link
            href={NEW_SCAN_HREF}
            onClick={(event) => {
              if (!isNavActive(pathname, ROUTES.scanner)) return;
              event.preventDefault();
              if (!focusScannerNewScanField()) {
                window.location.assign(NEW_SCAN_HREF);
              }
            }}
            className="group/new-scan inline-flex h-10 items-center gap-2 rounded-[2px] bg-[#c4f542] px-4 text-sm font-semibold text-[#0a0a0a] shadow-sm transition-[transform,background-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-[#b8eb38] hover:shadow-[0_8px_22px_rgba(196,245,66,0.4)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4f542]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414]"
          >
            <Radar className="h-4 w-4 transition-transform duration-200 group-hover/new-scan:scale-110 group-hover/new-scan:rotate-6" strokeWidth={2} aria-hidden />
            {toHeadingCase("New scan")}
          </Link>
        </div>
      </header>

      {mobileNavOpen && typeof document !== "undefined"
        ? createPortal(
            <div
              id={mobileNavId}
              role="dialog"
              aria-modal="true"
              aria-label="Workspace menu"
              className="fixed inset-0 z-[200] grid h-[100dvh] max-h-[100dvh] w-full grid-rows-[auto_auto_minmax(0,1fr)_auto] overflow-hidden bg-[#ececea] dark:bg-[#171717] xl:hidden"
            >
              <div className="relative flex shrink-0 items-center justify-between gap-3 border-b border-[#e5e7eb] bg-white px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] dark:border-[#2a2a2a] dark:bg-[#141414]">
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-[#c4f542]"
                  aria-hidden
                />
                <div className="min-w-0 flex-1 pr-2">
                  <BrandLogo href={ROUTES.dashboard} size="header" tone={logoTone} />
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

              <div className="shrink-0 border-b border-[#e5e7eb] bg-white px-4 py-3 dark:border-[#2a2a2a] dark:bg-[#141414]">
                <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6b7280] dark:text-[#a1a1aa]">
                  Account
                </p>
                <Link
                  href={ROUTES.profile}
                  onClick={() => setMobileNavOpen(false)}
                  aria-current={isNavActive(pathname, ROUTES.profile) ? "page" : undefined}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[10px] border border-[#e5e7eb] bg-white px-3 text-sm font-semibold text-[#111111] shadow-sm dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:text-[#f4f4f5]"
                >
                  <User className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden />
                  {toHeadingCase("Profile")}
                </Link>
              </div>

              <nav
                aria-label="Workspace mobile"
                className="min-h-0 overflow-y-auto overscroll-contain px-4 py-4"
              >
                <p className="mb-3 px-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6b7280] dark:text-[#a1a1aa]">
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
                            "flex items-center gap-3 rounded-[10px] border bg-white px-3 py-2.5 transition-[border-color,box-shadow] duration-300 dark:bg-[#1c1c1c]",
                            active
                              ? "border-[#e8ebe4] border-l-[3px] border-l-[#111111] shadow-sm dark:border-[#3f3f46] dark:border-l-[#c4f542]"
                              : "border-[#e8ebe4] hover:border-[#d4d8cc] dark:border-[#2a2a2a] dark:hover:border-[#3f3f46]",
                          )}
                        >
                          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[#111111] text-[#c4f542]">
                            <Icon className="h-[18px] w-[18px]" />
                          </span>
                          <span className="min-w-0 flex-1 text-left">
                            <span className="block text-[15px] font-semibold leading-tight text-[#111111] dark:text-[#fafafa]">
                              {item.label}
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
                <Link
                  href={ROUTES.profile}
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Profile"
                  className="flex items-center gap-3 rounded-[10px] border border-[#e8ebe4] bg-[#f9faf8] px-3 py-3 transition hover:border-[#d4d8cc] dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:hover:border-[#52525b]"
                >
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#111111] text-xs font-semibold text-white dark:bg-[#c4f542] dark:text-[#0a0a0a]">
                    {initialsFor(user?.full_name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
                      {user?.full_name}
                    </p>
                    <p className="truncate text-xs text-[#6b7280] dark:text-[#a1a1aa]">{user?.email}</p>
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    void logout();
                  }}
                  className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-[#111111] px-3 text-sm font-semibold text-white shadow-sm dark:bg-[#c4f542] dark:text-[#0a0a0a]"
                >
                  <LogOut className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden />
                  {toHeadingCase("Sign out")}
                </button>
              </div>
            </div>,
            document.body,
          )
        : null}

      <main
        className={cn(
          "dash-sharp w-full min-w-0 max-w-full flex-1 bg-transparent px-3 pb-8 pt-5 max-[1279px]:overflow-x-clip sm:px-6 lg:px-8 lg:pb-10 lg:pt-6",
          mobileNavOpen && "max-xl:invisible",
        )}
        aria-hidden={mobileNavOpen ? true : undefined}
      >
        <SiteMotion variant="app">
          {showPageHeading && (
            <div className="mb-6 xl:hidden">
              <h1 className="text-3xl font-semibold tracking-tight text-[#111111] sm:text-[2.1rem] dark:text-[#fafafa]">
                {toHeadingCase(title)}
              </h1>
              {description && (
                <p className="mt-1 text-sm text-[#6b7280] dark:text-[#a1a1aa]">
                  {description.includes(".") ? description : toHeadingCase(description)}
                </p>
              )}
            </div>
          )}
          {children}
        </SiteMotion>
      </main>
      </div>
    </div>
  );
}
