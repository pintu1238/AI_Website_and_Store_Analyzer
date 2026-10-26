import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { APP_NAME } from "@/constants/app";
import { ROUTES } from "@/constants/routes";

type NavbarProps = {
  variant?: "marketing" | "minimal";
};

export function Navbar({ variant = "marketing" }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--background)]/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between">
        <Link href={ROUTES.home} className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] text-sm font-bold text-white shadow-sm">
            AW
          </span>
          <span className="text-sm font-semibold text-[var(--foreground)] sm:text-base">
            {APP_NAME}
          </span>
        </Link>

        {variant === "marketing" ? (
          <nav className="flex items-center gap-2 sm:gap-3">
            <a
              href="#features"
              className="hidden rounded-lg px-3 py-2 text-sm text-[var(--muted)] hover:text-[var(--foreground)] sm:inline"
            >
              Modules
            </a>
            <a
              href="#how-it-works"
              className="hidden rounded-lg px-3 py-2 text-sm text-[var(--muted)] hover:text-[var(--foreground)] md:inline"
            >
              How it works
            </a>
            <Button href={ROUTES.login} variant="ghost" size="sm">
              Login
            </Button>
            <Button href={ROUTES.signup} size="sm">
              Sign up free
            </Button>
          </nav>
        ) : (
          <Button href={ROUTES.login} variant="secondary" size="sm">
            Login
          </Button>
        )}
      </Container>
    </header>
  );
}