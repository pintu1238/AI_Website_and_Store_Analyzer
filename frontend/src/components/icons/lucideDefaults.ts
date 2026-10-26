import type { LucideProps } from "lucide-react";

/** Consistent stroke so icons read clearly at small sizes. */
export const lucideDefaults = {
  strokeWidth: 2,
  "aria-hidden": true,
} satisfies Pick<LucideProps, "strokeWidth" | "aria-hidden">;