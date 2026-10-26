import Link from "next/link";

import { APP_NAME } from "@/constants/app";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  href?: string;
  compact?: boolean;
  inverted?: boolean;
  tagline?: boolean;
};

export function BrandLogo({
  href = ROUTES.home,
  compact = false,
  inverted = false,
  tagline = true,
}: BrandLogoProps) {
  return (
    <Link href={href} className="flex items-center gap-2.5">
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#505b3b] text-[#f7f9f4] shadow-sm">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
          <rect x="4" y="4" width="7" height="7" rx="1.6" />
          <rect x="13" y="4" width="7" height="7" rx="1.6" opacity="0.7" />
          <rect x="4" y="13" width="7" height="7" rx="1.6" opacity="0.7" />
          <rect x="13" y="13" width="7" height="7" rx="1.6" />
        </svg>
      </span>
      {!compact && (
        <span className="leading-tight">
          <span
            className={cn(
              "block text-sm font-semibold tracking-tight",
              inverted ? "text-white" : "text-[#1b2118]",
            )}
          >
            Analyzer
          </span>
          {tagline && (
            <span
              className={cn(
                "block text-[9px] font-medium uppercase tracking-[0.16em]",
                inverted ? "text-white/60" : "text-[#687064]",
              )}
            >
              Website intelligence
            </span>
          )}
        </span>
      )}
      <span className="sr-only">{APP_NAME}</span>
    </Link>
  );
}
