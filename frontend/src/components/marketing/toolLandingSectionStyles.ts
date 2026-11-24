import { cn } from "@/lib/utils";

/** Muted canvas — separates FAQ from the black CTA band below */
export const toolLandingFaqBand = cn(
  "mkt-band--muted border-t border-[#e5e7eb]/70 bg-[#ececea] section-y pb-14 pt-14 sm:pb-16 sm:pt-16",
  "dark:border-[#333338]/80 dark:bg-[#171717]",
);

/** Final CTA — darker + lime divider so it does not blend with FAQ */
export const toolLandingCtaBand = cn(
  "home-band--black relative isolate overflow-hidden border-t border-[#d4d4d8]/80 bg-[#f4f5f3] section-y pt-14 pb-16 sm:pt-16 sm:pb-20",
  "dark:border-[#333338]/80 dark:bg-[#0a0a0a]",
  "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:z-10 before:h-px",
  "before:bg-gradient-to-r before:from-transparent before:via-[#c4f542]/55 before:to-transparent",
);

export const toolLandingFaqShell = cn(
  "home-surface overflow-hidden rounded-3xl border border-[#e5e7eb] bg-white",
  "shadow-[0_12px_32px_rgba(17,17,17,0.06)] transition-[border-color,box-shadow] duration-500",
  "hover:border-[rgba(196,245,66,0.3)] hover:shadow-[0_20px_44px_rgba(17,17,17,0.08)]",
  "dark:border-[#333338] dark:bg-[#1c1c1c] dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)]",
  "dark:hover:border-[rgba(196,245,66,0.28)] dark:hover:shadow-[0_24px_56px_rgba(0,0,0,0.5)]",
);

export const toolLandingFaqAccordionClass = cn(
  "rounded-none border-0 bg-transparent shadow-none",
  "dark:border-0 dark:bg-transparent",
);