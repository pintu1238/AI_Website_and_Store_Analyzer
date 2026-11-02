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
      return "border-red-300 bg-red-50 text-red-800 shadow-sm ring-1 ring-red-200/80";
    if (key === "medium")
      return "border-amber-400 bg-amber-50 text-amber-950 shadow-sm ring-1 ring-amber-200/80";
    if (key === "low")
      return "border-lime-500/60 bg-lime-50 text-lime-900 shadow-sm ring-1 ring-lime-300/70";
    return "border-[#e5e7eb] bg-white/90 text-[#6b7280]";
  }
  if (key === "high") return "border-red-300 bg-red-50 text-red-800";
  if (key === "medium") return "border-amber-400 bg-amber-50 text-amber-950";
  if (key === "low") return "border-lime-500/55 bg-lime-50 text-lime-900";
  return "border-[#e5e7eb] bg-[#f4f5f3] text-[#6b7280]";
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
  if (key === "high") return "HIGH";
  if (key === "medium") return "MEDIUM";
  if (key === "low") return "LOW";
  return level.toUpperCase();
}