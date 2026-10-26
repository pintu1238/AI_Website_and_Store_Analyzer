import Link from "next/link";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { Container } from "@/components/layout/Container";
import { APP_NAME } from "@/constants/app";
import { ROUTES, TOOL_LINKS } from "@/constants/routes";

const productLinks = [
  { label: "All tools", href: ROUTES.tools },
  { label: "Compare", href: ROUTES.compare },
  { label: "Pricing", href: "/#pricing" },
  { label: "Blog", href: ROUTES.blog },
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
  return (
    <footer className="border-t border-[#e5e7eb] bg-[#f4f5f3]">
      <Container size="wide" className="py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="max-w-sm">
            <BrandLogo size="footer" />
            <p className="mt-4 text-sm leading-6 text-[#6b7280]">
              AI-powered Shopify store analysis on a 21-point conversion checklist — scores,
              missing features, and fixes ranked so your team knows what to ship first.
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold text-[#111111]">Product</p>
            <div className="mt-3 space-y-2">
              {productLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block text-sm text-[#6b7280] hover:text-[#111111]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-[#111111]">Tools</p>
            <div className="mt-3 space-y-2">
              {TOOL_LINKS.filter((item) => item.href !== ROUTES.tools).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block text-sm text-[#6b7280] hover:text-[#111111]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-[#111111]">Account</p>
            <div className="mt-3 space-y-2">
              {accountLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block text-sm text-[#6b7280] hover:text-[#111111]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <p className="mt-6 text-sm font-semibold text-[#111111]">Legal</p>
            <div className="mt-3 space-y-2">
              {legalLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block text-sm text-[#6b7280] hover:text-[#111111]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-[#e5e7eb] pt-6 text-xs text-[#6b7280]">
          <p>© 2026 {APP_NAME}. All rights reserved.</p>
          <p>Built for web teams who want scores, issues, and a clear next step.</p>
        </div>
      </Container>
    </footer>
  );
}
