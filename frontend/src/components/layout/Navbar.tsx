"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { HOME_LINKS, ROUTES, TOOL_LINKS } from "@/constants/routes";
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
      <div className="overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white py-2 shadow-xl shadow-[#111111]/8">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            role="menuitem"
            className="block px-4 py-2.5 hover:bg-[#f4f5f3]"
          >
            <span className="block text-sm font-medium text-[#111111]">{item.label}</span>
            {item.hint && (
              <span className="mt-0.5 block text-xs text-[#6b7280]">{item.hint}</span>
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
  const startLabel = toHeadingCase(isAuthenticated ? "Open dashboard" : "Get started");

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-[#e5e7eb] bg-white/90 backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-300",
        open &&
          "max-lg:border-[#d8dcc8] max-lg:bg-[#f0f2eb]/98 max-lg:shadow-[0_12px_32px_rgba(17,17,17,0.06)]",
      )}
    >
      <Container className="flex min-h-[4.25rem] items-center justify-between gap-4 py-2.5" size="wide">
        <BrandLogo size="header" />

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
                    "inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-bold",
                    desktopDropdown === "home" || pathname === ROUTES.home
                      ? "text-[#111111]"
                      : "text-[#6b7280] hover:text-[#111111]",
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
                    "inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-bold",
                    desktopDropdown === "tools" || pathname.startsWith("/tools")
                      ? "text-[#111111]"
                      : "text-[#6b7280] hover:text-[#111111]",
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
                  "rounded-full px-3 py-2 text-sm font-bold",
                  pathname.startsWith("/compare")
                    ? "text-[#111111]"
                    : "text-[#6b7280] hover:text-[#111111]",
                )}
              >
                Compare
              </Link>
              <Link
                href="/#pricing"
                onMouseEnter={() => setDesktopDropdown(null)}
                className="rounded-full px-3 py-2 text-sm font-bold text-[#6b7280] hover:text-[#111111]"
              >
                Pricing
              </Link>
              <Link
                href={ROUTES.blog}
                onMouseEnter={() => setDesktopDropdown(null)}
                className={cn(
                  "rounded-full px-3 py-2 text-sm font-bold",
                  pathname.startsWith("/blog")
                    ? "text-[#111111]"
                    : "text-[#6b7280] hover:text-[#111111]",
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
                    {toHeadingCase("Sign in")}
                  </Button>
                  <Button href={startHref} size="sm">
                    {startLabel}
                  </Button>
                </>
              )}
            </div>

            <button
              type="button"
              className={cn(
                "inline-flex h-10 w-10 items-center justify-center rounded-full border text-[#111111] transition-colors lg:hidden",
                open
                  ? "border-[#c4f542]/50 bg-[#eef6c4]/80 shadow-[0_0_0_3px_rgba(196,245,66,0.18)]"
                  : "border-[#e5e7eb] bg-white",
              )}
              aria-expanded={open}
              aria-label="Toggle navigation"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? (
                <X className="h-5 w-5" strokeWidth={2} aria-hidden />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={2} aria-hidden />
              )}
            </button>
          </>
        ) : (
          <Button href={ROUTES.login} variant="secondary" size="sm">
            {toHeadingCase("Sign in")}
          </Button>
        )}
      </Container>

      {variant === "marketing" && open && (
        <div className="border-t border-[#d8dcc8] bg-gradient-to-b from-[#eef6c4]/55 via-[#f4f5f3] to-[#ececea] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] lg:hidden">
          <Container className="space-y-1 py-4 pb-6">
            <button
              type="button"
              className="flex w-full items-center justify-between rounded-xl bg-white/50 px-3 py-2.5 text-left text-sm font-bold text-[#111111] transition-colors hover:bg-white/80"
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
                  className="block rounded-xl px-5 py-2 text-sm font-semibold text-[#505b3b] transition-colors hover:bg-white/60 hover:text-[#111111]"
                >
                  {item.label}
                </Link>
              ))}

            <button
              type="button"
              className="flex w-full items-center justify-between rounded-xl bg-white/50 px-3 py-2.5 text-left text-sm font-bold text-[#111111] transition-colors hover:bg-white/80"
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
                  className="block rounded-xl px-5 py-2 text-sm font-semibold text-[#505b3b] transition-colors hover:bg-white/60 hover:text-[#111111]"
                >
                  {item.label}
                </Link>
              ))}

            <Link
              href={ROUTES.compare}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-bold text-[#111111] transition-colors hover:bg-white/60"
            >
              Compare
            </Link>
            <Link
              href="/#pricing"
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-bold text-[#111111] transition-colors hover:bg-white/60"
            >
              Pricing
            </Link>
            <Link
              href={ROUTES.blog}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-bold text-[#111111] transition-colors hover:bg-white/60"
            >
              Blog
            </Link>

            <div className="mt-2 flex gap-2 border-t border-[#d8dcc8]/80 pt-4">
              {!isAuthenticated && (
                <Button href={ROUTES.login} variant="secondary" size="sm" className="flex-1">
                  {toHeadingCase("Sign in")}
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
