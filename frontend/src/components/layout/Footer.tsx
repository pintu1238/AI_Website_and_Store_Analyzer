"use client";

import Link from "next/link";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { Container } from "@/components/layout/Container";
import { APP_NAME } from "@/constants/app";
import { NAV_TOOL_LINKS, ROUTES } from "@/constants/routes";
import { useTheme } from "@/context/ThemeContext";
import { toHeadingCase } from "@/lib/headingCase";

const productLinks = [
  { label: "All tools", href: ROUTES.tools },
  { label: "Compare", href: ROUTES.compare },
  { label: "Pricing", href: "/#pricing" },
];

const companyLinks = [
  { label: "About us", href: ROUTES.about },
  { label: "Contact us", href: ROUTES.contact },
];

const accountLinks = [
  { label: "Sign in", href: ROUTES.login },
  { label: "Get started", href: ROUTES.signup },
  { label: "Dashboard", href: ROUTES.dashboard },
];

const legalLinks = [
  { label: "Privacy", href: ROUTES.privacy },
  { label: "Terms", href: ROUTES.terms },
  { label: "Cookies", href: ROUTES.cookies },
];

export function Footer() {
  const { theme } = useTheme();
  const logoTone = theme === "dark" ? "light" : "dark";

  return (
    <footer className="border-t border-[#e5e7eb] bg-[#f4f5f3] dark:border-[#2a2a2a] dark:bg-[#141414]">
      <Container size="wide" className="py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="max-w-sm">
            <BrandLogo size="footer" tone={logoTone} />
            <p className="mt-4 text-sm leading-6 text-[#111111] dark:text-[#e4e4e7]">
              AI-powered Shopify store analysis on a 21-point conversion checklist — scores,
              missing features, and fixes ranked so your team knows what to ship first.
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold text-[#111111] dark:text-[#fafafa]">Product</p>
            <div className="mt-3 space-y-2">
              {productLinks.map((item) => (
                <Link key={item.href} href={item.href} className="footer-nav-link">
                  {toHeadingCase(item.label)}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-[#111111] dark:text-[#fafafa]">Tools</p>
            <div className="mt-3 space-y-2">
              {NAV_TOOL_LINKS.map((item) => (
                <Link key={item.href} href={item.href} className="footer-nav-link">
                  {toHeadingCase(item.label)}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-[#111111] dark:text-[#fafafa]">Company</p>
            <div className="mt-3 space-y-2">
              {companyLinks.map((item) => (
                <Link key={item.href} href={item.href} className="footer-nav-link">
                  {toHeadingCase(item.label)}
                </Link>
              ))}
            </div>
            <p className="mt-6 text-sm font-semibold text-[#111111] dark:text-[#fafafa]">Account</p>
            <div className="mt-3 space-y-2">
              {accountLinks.map((item) => (
                <Link key={item.href} href={item.href} className="footer-nav-link">
                  {toHeadingCase(item.label)}
                </Link>
              ))}
            </div>
            <p className="mt-6 text-sm font-semibold text-[#111111] dark:text-[#fafafa]">Legal</p>
            <div className="mt-3 space-y-2">
              {legalLinks.map((item) => (
                <Link key={item.href} href={item.href} className="footer-nav-link">
                  {toHeadingCase(item.label)}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-[#e5e7eb] pt-6 text-xs text-[#6b7280] dark:border-[#2a2a2a] dark:text-[#a1a1aa]">
          <p>© 2026 {APP_NAME}. All rights reserved.</p>
          <p>Built for web teams who want scores, issues, and a clear next step.</p>
        </div>
      </Container>
    </footer>
  );
}
