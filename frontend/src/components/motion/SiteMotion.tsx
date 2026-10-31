"use client";

import { type ReactNode } from "react";

import { cn } from "@/lib/utils";

type SiteMotionProps = {
  children: ReactNode;
  className?: string;
  /** Kept for call-site compatibility; motion is handled by Reveal / RevealHero. */
  variant?: "marketing" | "app";
};

/**
 * Layout wrapper only. Do not mutate React-owned DOM nodes here — that causes
 * hydration mismatches (data-motion-auto / motion-reveal attrs vs SSR HTML).
 * Use <Reveal> / <RevealHero> for scroll and hero motion instead.
 */
export function SiteMotion({ children, className }: SiteMotionProps) {
  return <div className={cn("site-motion-root", className)}>{children}</div>;
}
