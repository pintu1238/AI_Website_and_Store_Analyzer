import Link from "next/link";

import { ConnectionStatusBadge } from "@/components/ConnectionStatusBadge";
import { Container } from "@/components/layout/Container";
import { APP_NAME } from "@/constants/app";
import { ROUTES } from "@/constants/routes";

export function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--background)]">
      <Container className="py-12">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="text-lg font-semibold text-[var(--foreground)]">{APP_NAME}</p>
            <p className="mt-3 max-w-md text-sm text-[var(--muted)]">
              Professional website analysis UI inspired by grader, performance, and site-audit
              products — customized for your SaaS roadmap.
            </p>
            <div className="mt-4">
              <ConnectionStatusBadge />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
            <div className="space-y-2">
              <p className="font-medium text-[var(--foreground)]">Product</p>
              <Link href="#features" className="block text-[var(--muted)] hover:text-[var(--foreground)]">
                Modules
              </Link>
              <Link href={ROUTES.scanner} className="block text-[var(--muted)] hover:text-[var(--foreground)]">
                Scanner
              </Link>
            </div>
            <div className="space-y-2">
              <p className="font-medium text-[var(--foreground)]">Account</p>
              <Link href={ROUTES.login} className="block text-[var(--muted)] hover:text-[var(--foreground)]">
                Login
              </Link>
              <Link href={ROUTES.signup} className="block text-[var(--muted)] hover:text-[var(--foreground)]">
                Sign up
              </Link>
            </div>
            <div className="space-y-2">
              <p className="font-medium text-[var(--foreground)]">Roadmap</p>
              <p className="text-[var(--muted)]">Crawling</p>
              <p className="text-[var(--muted)]">AI reports</p>
            </div>
          </div>
        </div>

        <p className="mt-10 border-t border-[var(--border)] pt-6 text-xs text-[var(--muted)]">
          © 2026 {APP_NAME}. UI references industry audit patterns; branding and scoring are
          original to this platform.
        </p>
      </Container>
    </footer>
  );
}