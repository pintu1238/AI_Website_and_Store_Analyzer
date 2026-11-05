"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { NAV_TOOL_LINKS, ROUTES } from "@/constants/routes";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/hooks/useAuth";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

type NavbarProps = {
  variant?: "marketing" | "minimal";
};

function Chevron({ open }: { open?: boolean }) {
  return (
    <ChevronDown
      className={cn("h-3.5 w-3.5 shrink-0 transition", open && "rotate-180")}
      strokeWidth={2.5}
      aria-hidden
    />
  );
}

type NavDropdownId = "tools";

function DropdownPanel({
  items,
  open,
  id,
}: {
  items: readonly { label: string; href: string; hint?: string }[];
  open: boolean;
  id: NavDropdownId;
}) {
  if (!open) return null;

  return (
    <div
      id={`nav-menu-${id}`}
      className="absolute left-0 top-full z-50 w-72 pt-2"
      role="menu"
      aria-label="Tools directory"
    >
      <div className="overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white py-2 shadow-xl shadow-[#111111]/8 dark:border-[#333338] dark:bg-[#171717] dark:shadow-[0_16px_40px_rgba(0,0,0,0.55)]">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            role="menuitem"
            className="block px-4 py-2.5 transition-colors hover:bg-[#f4f5f3] dark:hover:bg-[#27272a]"
          >
            <span className="block text-sm font-medium text-[#111111] dark:text-[#fafafa]">
              {item.label}
            </span>
            {item.hint && (
              <span className="mt-0.5 block text-xs text-[#6b7280] dark:text-[#a1a1aa]">
                {item.hint}
              </span>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}

export function Navbar({ variant = "marketing" }: NavbarProps) {
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const { theme } = useTheme();
  const logoTone = theme === "dark" ? "light" : "dark";
  const [open, setOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<"tools" | null>(null);
  const [desktopDropdown, setDesktopDropdown] = useState<NavDropdownId | null>(null);
  const mobileMenuId = useId();

  useEffect(() => {
    setOpen(false);
    setMobileSection(null);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    const prevTouch = document.body.style.touchAction;
    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.touchAction = prevTouch;
    };
  }, [open]);

  const startHref = isAuthenticated ? ROUTES.dashboard : ROUTES.signup;
  const startLabel = toHeadingCase(isAuthenticated ? "Open dashboard" : "Get started");

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-[#e5e7eb] bg-white/90 backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-300 dark:border-[#2a2a2a] dark:bg-[#0f0f0f]/94",
        open && "max-lg:invisible",
      )}
      aria-hidden={open ? true : undefined}
    >
      <Container className="flex min-h-[4.25rem] items-center justify-between gap-4 py-2.5" size="wide">
        <BrandLogo size="header" tone={logoTone} />

        {variant === "marketing" ? (
          <>
            <nav
              className="hidden items-center gap-1 lg:flex"
              aria-label="Primary"
              onMouseLeave={() => setDesktopDropdown(null)}
            >
              <Link
                href={ROUTES.home}
                onMouseEnter={() => setDesktopDropdown(null)}
                className={cn(
                  "rounded-full px-3 py-2 text-sm font-bold",
                  pathname === ROUTES.home
                    ? "text-[#111111] dark:text-[#f3f4f0]"
                    : "text-[#6b7280] hover:text-[#111111] dark:text-[#a1a8ae] dark:hover:text-[#f3f4f0]",
                )}
              >
                Home
              </Link>

              <div
                className="relative"
                onMouseEnter={() => setDesktopDropdown("tools")}
              >
                <Link
                  href={ROUTES.tools}
                  aria-expanded={desktopDropdown === "tools"}
                  aria-haspopup="menu"
                  aria-controls="nav-menu-tools"
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-bold",
                    desktopDropdown === "tools" || pathname.startsWith("/tools")
                      ? "text-[#111111] dark:text-[#f3f4f0]"
                      : "text-[#6b7280] hover:text-[#111111] dark:text-[#a1a8ae] dark:hover:text-[#f3f4f0]",
                  )}
                >
                  Tools <Chevron open={desktopDropdown === "tools"} />
                </Link>
                <DropdownPanel id="tools" items={NAV_TOOL_LINKS} open={desktopDropdown === "tools"} />
              </div>

              <Link
                href={ROUTES.compare}
                onMouseEnter={() => setDesktopDropdown(null)}
                className={cn(
                  "rounded-full px-3 py-2 text-sm font-bold",
                  pathname.startsWith("/compare")
                    ? "text-[#111111] dark:text-[#f3f4f0]"
                    : "text-[#6b7280] hover:text-[#111111] dark:text-[#a1a8ae] dark:hover:text-[#f3f4f0]",
                )}
              >
                Compare
              </Link>
              <Link
                href="/#pricing"
                onMouseEnter={() => setDesktopDropdown(null)}
                className="rounded-full px-3 py-2 text-sm font-bold text-[#6b7280] hover:text-[#111111] dark:text-[#a1a8ae] dark:hover:text-[#f3f4f0]"
              >
                Pricing
              </Link>
              <Link
                href={ROUTES.about}
                onMouseEnter={() => setDesktopDropdown(null)}
                className={cn(
                  "rounded-full px-3 py-2 text-sm font-bold",
                  pathname === ROUTES.about
                    ? "text-[#111111] dark:text-[#f3f4f0]"
                    : "text-[#6b7280] hover:text-[#111111] dark:text-[#a1a8ae] dark:hover:text-[#f3f4f0]",
                )}
              >
                About Us
              </Link>
            </nav>

            <div className="hidden items-center gap-2 lg:flex">
              <ThemeToggle />
              {isAuthenticated ? (
                <>
                  <Button href={ROUTES.login} variant="secondary" size="sm">
                    {toHeadingCase("Sign in")}
                  </Button>
                  <Button href={ROUTES.dashboard} size="sm">
                    Dashboard
                  </Button>
                </>
              ) : (
                <>
                  <Button href={ROUTES.login} variant="secondary" size="sm">
                    {toHeadingCase("Sign in")}
                  </Button>
                  <Button href={startHref} size="sm">
                    {startLabel}
                  </Button>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 lg:hidden">
              <ThemeToggle />
              <button
                type="button"
                className={cn(
                  "inline-flex h-10 w-10 items-center justify-center rounded-full border text-[#111111] transition-colors dark:text-[#f3f4f0]",
                  open
                    ? "border-[#c4f542]/50 bg-[#eef6c4]/80 shadow-[0_0_0_3px_rgba(196,245,66,0.18)] dark:bg-[#2a3218]"
                    : "border-[#e5e7eb] bg-white dark:border-[#2f342c] dark:bg-[#1a1c17]",
                )}
                aria-expanded={open}
                aria-controls={mobileMenuId}
                aria-label="Toggle navigation"
                onClick={() => setOpen((value) => !value)}
              >
                {open ? (
                  <X className="h-5 w-5" strokeWidth={2} aria-hidden />
                ) : (
                  <Menu className="h-5 w-5" strokeWidth={2} aria-hidden />
                )}
              </button>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button href={ROUTES.login} variant="secondary" size="sm">
              {toHeadingCase("Sign in")}
            </Button>
          </div>
        )}
      </Container>

      {variant === "marketing" && open && typeof document !== "undefined"
        ? createPortal(
            <div
              id={mobileMenuId}
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              className="fixed inset-0 z-[200] grid h-[100dvh] max-h-[100dvh] w-full grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden bg-[#ececea] dark:bg-[#12140f] lg:hidden"
            >
              <div className="relative flex items-center justify-between gap-3 border-b border-[#e5e7eb] bg-white px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] dark:border-[#2f342c] dark:bg-[#1a1c17]">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-[#c4f542]" aria-hidden />
                <div className="min-w-0 flex-1 pr-2">
                  <BrandLogo size="header" tone={logoTone} />
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <ThemeToggle />
                  <button
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={() => setOpen(false)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#111111]/10 bg-[#f4f5f3] text-[#111111] transition hover:bg-[#e5e7eb] dark:border-[#2f342c] dark:bg-[#24271f] dark:text-[#f3f4f0] dark:hover:bg-[#2a3218]"
                  >
                    <X className="h-5 w-5" strokeWidth={2} aria-hidden />
                  </button>
                </div>
              </div>

              <nav aria-label="Mobile primary" className="min-h-0 overflow-y-auto overscroll-contain px-4 py-4">
                <p className="mb-3 px-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6b7280]">
                  Menu
                </p>
                <div className="space-y-2">
                  <Link
                    href={ROUTES.home}
                    onClick={() => setOpen(false)}
                    className="block rounded-2xl border border-[#e8ebe4] bg-white px-3 py-3 text-sm font-bold text-[#111111] transition-colors hover:border-[#d4d8cc]"
                  >
                    Home
                  </Link>

                  <button
                    type="button"
                    className="flex w-full items-center justify-between rounded-2xl border border-[#e8ebe4] bg-white px-3 py-3 text-left text-sm font-bold text-[#111111] transition-colors hover:border-[#d4d8cc]"
                    onClick={() => setMobileSection((value) => (value === "tools" ? null : "tools"))}
                  >
                    Tools <Chevron open={mobileSection === "tools"} />
                  </button>
                  {mobileSection === "tools" ? (
                    <ul className="mb-1 space-y-1 rounded-2xl border border-[#e8ebe4] bg-white p-2">
                      {NAV_TOOL_LINKS.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setOpen(false)}
                            className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-[#505b3b] transition-colors hover:bg-[#f4f5f3] hover:text-[#111111]"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  <Link
                    href={ROUTES.compare}
                    onClick={() => setOpen(false)}
                    className="block rounded-2xl border border-[#e8ebe4] bg-white px-3 py-3 text-sm font-bold text-[#111111] transition-colors hover:border-[#d4d8cc]"
                  >
                    Compare
                  </Link>
                  <Link
                    href="/#pricing"
                    onClick={() => setOpen(false)}
                    className="block rounded-2xl border border-[#e8ebe4] bg-white px-3 py-3 text-sm font-bold text-[#111111] transition-colors hover:border-[#d4d8cc]"
                  >
                    Pricing
                  </Link>
                  <Link
                    href={ROUTES.about}
                    onClick={() => setOpen(false)}
                    className="block rounded-2xl border border-[#e8ebe4] bg-white px-3 py-3 text-sm font-bold text-[#111111] transition-colors hover:border-[#d4d8cc]"
                  >
                    About Us
                  </Link>
                </div>
              </nav>

              <div className="shrink-0 border-t border-[#e5e7eb] bg-white px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-12px_32px_rgba(17,17,17,0.06)]">
                {isAuthenticated ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Button
                      href={ROUTES.login}
                      variant="secondary"
                      size="md"
                      className="h-12 w-full justify-center"
                      onClick={() => setOpen(false)}
                    >
                      {toHeadingCase("Sign in")}
                    </Button>
                    <Button
                      href={ROUTES.dashboard}
                      size="md"
                      className="h-12 w-full justify-center"
                      onClick={() => setOpen(false)}
                    >
                      Dashboard
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Button
                      href={ROUTES.login}
                      variant="secondary"
                      size="md"
                      className="h-12 w-full justify-center"
                      onClick={() => setOpen(false)}
                    >
                      {toHeadingCase("Sign in")}
                    </Button>
                    <Button
                      href={startHref}
                      size="md"
                      className="h-12 w-full justify-center"
                      onClick={() => setOpen(false)}
                    >
                      {startLabel}
                    </Button>
                  </div>
                )}
              </div>
            </div>,
            document.body,
          )
        : null}
    </header>
  );
}
