"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { HOME_LINKS, ROUTES, TOOL_LINKS } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

type NavbarProps = {
  variant?: "marketing" | "minimal";
};

function Chevron({ open }: { open?: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={cn("h-3.5 w-3.5 transition", open && "rotate-180")}
      fill="currentColor"
      aria-hidden
    >
      <path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.58l3.3-3.28a1 1 0 1 1 1.4 1.42l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.42Z" />
    </svg>
  );
}

type NavDropdownId = "home" | "tools";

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
      aria-label={id === "home" ? "Home sections" : "Tools directory"}
    >
      <div className="overflow-hidden rounded-2xl border border-[#1b211814] bg-white py-2 shadow-xl shadow-[#1b2118]/8">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            role="menuitem"
            className="block px-4 py-2.5 hover:bg-[#f7f9f4]"
          >
            <span className="block text-sm font-medium text-[#1b2118]">{item.label}</span>
            {item.hint && (
              <span className="mt-0.5 block text-xs text-[#687064]">{item.hint}</span>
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
  const [open, setOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<"home" | "tools" | null>(null);
  const [desktopDropdown, setDesktopDropdown] = useState<NavDropdownId | null>(null);

  const startHref = isAuthenticated ? ROUTES.dashboard : ROUTES.signup;
  const startLabel = isAuthenticated ? "Open dashboard" : "Get started";

  return (
    <header className="sticky top-0 z-40 border-b border-[#1b211814] bg-white/90 backdrop-blur-md">
      <Container className="flex h-[4.25rem] items-center justify-between gap-4" size="wide">
        <BrandLogo />

        {variant === "marketing" ? (
          <>
            <nav
              className="hidden items-center gap-1 lg:flex"
              aria-label="Primary"
              onMouseLeave={() => setDesktopDropdown(null)}
            >
              <div
                className="relative"
                onMouseEnter={() => setDesktopDropdown("home")}
              >
                <Link
                  href={ROUTES.home}
                  aria-expanded={desktopDropdown === "home"}
                  aria-haspopup="menu"
                  aria-controls="nav-menu-home"
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium",
                    desktopDropdown === "home" || pathname === ROUTES.home
                      ? "text-[#1b2118]"
                      : "text-[#687064] hover:text-[#1b2118]",
                  )}
                >
                  Home <Chevron open={desktopDropdown === "home"} />
                </Link>
                <DropdownPanel id="home" items={HOME_LINKS} open={desktopDropdown === "home"} />
              </div>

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
                    "inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-medium",
                    desktopDropdown === "tools" || pathname.startsWith("/tools")
                      ? "text-[#1b2118]"
                      : "text-[#687064] hover:text-[#1b2118]",
                  )}
                >
                  Tools <Chevron open={desktopDropdown === "tools"} />
                </Link>
                <DropdownPanel id="tools" items={TOOL_LINKS} open={desktopDropdown === "tools"} />
              </div>

              <Link
                href={ROUTES.compare}
                onMouseEnter={() => setDesktopDropdown(null)}
                className={cn(
                  "rounded-full px-3 py-2 text-sm font-medium",
                  pathname.startsWith("/compare")
                    ? "text-[#1b2118]"
                    : "text-[#687064] hover:text-[#1b2118]",
                )}
              >
                Compare
              </Link>
              <Link
                href="/#pricing"
                onMouseEnter={() => setDesktopDropdown(null)}
                className="rounded-full px-3 py-2 text-sm font-medium text-[#687064] hover:text-[#1b2118]"
              >
                Pricing
              </Link>
              <Link
                href={ROUTES.blog}
                onMouseEnter={() => setDesktopDropdown(null)}
                className={cn(
                  "rounded-full px-3 py-2 text-sm font-medium",
                  pathname.startsWith("/blog")
                    ? "text-[#1b2118]"
                    : "text-[#687064] hover:text-[#1b2118]",
                )}
              >
                Blog
              </Link>
            </nav>

            <div className="hidden items-center gap-2 lg:flex">
              {isAuthenticated ? (
                <Button href={ROUTES.dashboard} size="sm">
                  Dashboard
                </Button>
              ) : (
                <>
                  <Button href={ROUTES.login} variant="ghost" size="sm">
                    Sign in
                  </Button>
                  <Button href={startHref} size="sm">
                    {startLabel}
                  </Button>
                </>
              )}
            </div>

            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#1b211814] text-[#1b2118] lg:hidden"
              aria-expanded={open}
              aria-label="Toggle navigation"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? (
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </>
        ) : (
          <Button href={ROUTES.login} variant="secondary" size="sm">
            Sign in
          </Button>
        )}
      </Container>

      {variant === "marketing" && open && (
        <div className="border-t border-[#1b211814] bg-white lg:hidden">
          <Container className="space-y-1 py-4">
            <button
              type="button"
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium text-[#1b2118]"
              onClick={() => setMobileSection((value) => (value === "home" ? null : "home"))}
            >
              Home <Chevron open={mobileSection === "home"} />
            </button>
            {mobileSection === "home" &&
              HOME_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-5 py-2 text-sm text-[#687064]"
                >
                  {item.label}
                </Link>
              ))}

            <button
              type="button"
              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium text-[#1b2118]"
              onClick={() => setMobileSection((value) => (value === "tools" ? null : "tools"))}
            >
              Tools <Chevron open={mobileSection === "tools"} />
            </button>
            {mobileSection === "tools" &&
              TOOL_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-5 py-2 text-sm text-[#687064]"
                >
                  {item.label}
                </Link>
              ))}

            <Link href={ROUTES.compare} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2 text-sm font-medium text-[#1b2118]">
              Compare
            </Link>
            <Link href="/#pricing" onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2 text-sm font-medium text-[#1b2118]">
              Pricing
            </Link>
            <Link href={ROUTES.blog} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2 text-sm font-medium text-[#1b2118]">
              Blog
            </Link>

            <div className="flex gap-2 pt-3">
              {!isAuthenticated && (
                <Button href={ROUTES.login} variant="secondary" size="sm" className="flex-1">
                  Sign in
                </Button>
              )}
              <Button href={startHref} size="sm" className="flex-1">
                {startLabel}
              </Button>
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
