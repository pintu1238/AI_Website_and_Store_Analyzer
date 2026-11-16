"use client";

import Link from "next/link";

import { SignalCartLogo } from "@/components/brand/SignalCartLogo";
import { APP_NAME } from "@/constants/app";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

export const BRAND_LOGO_PATH = "/images/logo-concepts/lockups/05-signalcart-lockup.svg";
export const BRAND_MARK_PATH = "/images/logo-concepts/05-node-constellation.svg";

type BrandLogoProps = {
  href?: string;
  compact?: boolean;
  inverted?: boolean;
  tagline?: boolean;
  size?: "header" | "footer" | "compact";
  tone?: "dark" | "light";
};

export function BrandLogo({
  href = ROUTES.home,
  compact = false,
  inverted,
  size,
  tone,
}: BrandLogoProps) {
  const resolved = size ?? (compact ? "compact" : "header");
  const logoTone = tone ?? (inverted ? "light" : "dark");

  const sizeClass = {
    header: "h-[38px] sm:h-[44px]",
    footer: "h-[48px] sm:h-[54px]",
    compact: "h-[32px] w-[32px] sm:h-[36px] sm:w-[36px]",
  }[resolved];

  const variant = resolved === "compact" ? "mark" : "full";

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-w-0 max-w-full items-center",
        resolved === "header" && "site-brand-link",
        resolved !== "header" && "transition-opacity hover:opacity-[0.92]",
        variant === "full" && resolved === "footer" && "max-w-[min(100%,22rem)]",
        variant === "full" && resolved === "header" && "max-w-full sm:max-w-[19rem]",
      )}
    >
      <span className={cn("flex min-w-0 max-w-full items-center", sizeClass)}>
        <SignalCartLogo
          variant={variant}
          tone={logoTone}
          className="h-full max-h-full w-auto max-w-full"
          title={APP_NAME}
        />
      </span>
      <span className="sr-only">{APP_NAME}</span>
    </Link>
  );
}
