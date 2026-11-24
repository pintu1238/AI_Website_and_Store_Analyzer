import { toHeadingCase } from "@/lib/headingCase";

/** Shared High / Medium / Low colors for findings + recommendations. */

function normalizeImpact(level: string) {
  const s = level.toLowerCase().trim();
  if (s === "critical") return "high";
  return s;
}

export function impactBadgeClass(level: string, surface: "plain" | "tinted") {
  const key = normalizeImpact(level);
  if (surface === "tinted") {
    if (key === "high")
      return "border-red-300 bg-red-50 text-red-800 shadow-sm ring-1 ring-red-200/80 dark:border-red-500/40 dark:text-red-200 dark:ring-red-500/25";
    if (key === "medium")
      return "border-amber-400 bg-amber-50 text-amber-950 shadow-sm ring-1 ring-amber-200/80 dark:border-amber-500/40 dark:ring-amber-500/25";
    if (key === "low")
      return "border-lime-500/60 bg-lime-50 text-lime-900 shadow-sm ring-1 ring-lime-300/70 dark:border-[rgba(196,245,66,0.35)] dark:bg-[rgba(196,245,66,0.1)] dark:text-[#d9f99d] dark:ring-[rgba(196,245,66,0.2)]";
    return "border-[#e5e7eb] bg-white/90 text-[#6b7280] dark:border-[#3f3f46] dark:bg-[#171717]";
  }
  if (key === "high")
    return "border-red-300 bg-red-50 text-red-800 dark:border-red-500/40 dark:text-red-200";
  if (key === "medium")
    return "border-amber-400 bg-amber-50 text-amber-950 dark:border-amber-500/40";
  if (key === "low")
    return "border-lime-500/55 bg-lime-50 text-lime-900 dark:border-[rgba(196,245,66,0.35)] dark:bg-[rgba(196,245,66,0.1)] dark:text-[#d9f99d]";
  return "border-[#e5e7eb] bg-[#f4f5f3] text-[#6b7280] dark:border-[#3f3f46] dark:bg-[#141416]";
}

export function impactAccent(level: string) {
  const key = normalizeImpact(level);
  if (key === "high") return { bar: "bg-[#e11d48]", glow: "bg-[#fb7185]/35" };
  if (key === "medium") return { bar: "bg-[#f59e0b]", glow: "bg-[#fbbf24]/40" };
  if (key === "low") return { bar: "bg-[#84cc16]", glow: "bg-[#c4f542]/45" };
  return { bar: "bg-[#9ca3af]", glow: "bg-[#e5e7eb]" };
}

export function impactRowSurface(level: string) {
  const key = normalizeImpact(level);
  if (key === "high") return "border border-red-300/90 bg-white";
  if (key === "medium") return "border border-amber-400/90 bg-white";
  if (key === "low") return "border border-lime-500/55 bg-white";
  return "border border-[#e5e7eb] bg-white";
}

/** Recommendations accordion — lime outline (brand), not severity tint. */
export function recommendationRowSurface() {
  return "border border-[#9dcc2e]/85 bg-white ring-1 ring-[#c4f542]/25";
}

export function impactBadgeLabel(level: string) {
  const key = normalizeImpact(level);
  if (key === "high") return toHeadingCase("High");
  if (key === "medium") return toHeadingCase("Medium");
  if (key === "low") return toHeadingCase("Low");
  return toHeadingCase(level.replace(/_/g, " "));
}