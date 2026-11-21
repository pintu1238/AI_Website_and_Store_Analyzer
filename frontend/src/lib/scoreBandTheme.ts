/** Score readout colors — aligned with audit/category UI (8-digit hex = RGBA). */

export type ScoreBandTheme = {
  label: string;
  bar: string;
  text: string;
  chip: string;
  glow: string;
  ring: string;
  tip: string;
};

export function themeForScore(score: number | null): ScoreBandTheme {
  const value = score == null ? -1 : Math.round(score);
  if (value >= 76) return SCORE_BAND.green;
  if (value >= 51) return SCORE_BAND.blue;
  if (value >= 26) return SCORE_BAND.orange;
  return SCORE_BAND.red;
}

export const SCORE_BAND = {
  green: {
    label: "Strong",
    bar: "bg-[#c4f542]",
    text: "text-[#3f6212] dark:text-[#d9f99d]",
    chip: "border-[#c4f542]/55 bg-[#c4f54261] dark:border-[#c4f542]/45 dark:bg-[#c4f542]/18",
    glow: "bg-[#c4f542]/20",
    ring: "#c4f542",
    tip: "#c4f542",
  },
  blue: {
    label: "Solid",
    bar: "bg-[#17255461]",
    text: "text-[#1d4ed8] dark:text-[#93c5fd]",
    chip: "border-[#172554]/50 bg-[#17255461] dark:border-[#172554]/65 dark:bg-[#17255461]",
    glow: "bg-[#17255461]",
    ring: "#2563eb",
    tip: "#2563eb",
  },
  orange: {
    label: "Partial",
    bar: "bg-[#311006a3]",
    text: "text-[#c2410c] dark:text-[#fdba74]",
    chip: "border-[#311006]/55 bg-[#311006a3] dark:border-[#311006]/70 dark:bg-[#311006a3]",
    glow: "bg-[#311006a3]",
    ring: "#ea580c",
    tip: "#ea580c",
  },
  red: {
    label: "Weak",
    bar: "bg-[#311006a3]",
    text: "text-[#991b1b] dark:text-[#fca5a5]",
    chip: "border-[#311006]/55 bg-[#311006a3] dark:border-[#7f1d1d]/65 dark:bg-[#311006a3]",
    glow: "bg-[#311006a3]",
    ring: "#dc2626",
    tip: "#ef4444",
  },
} satisfies Record<string, ScoreBandTheme>;

/** Checklist group cards on audit overview */
export const SCORE_BAND_FACE = {
  green: {
    score: "text-[#3f6212] dark:text-[#d9f99d]",
    chip: "bg-[#c4f54261] text-[#3f6212] dark:bg-[#c4f542]/18 dark:text-[#d9f99d]",
    bar: "bg-[#c4f542]",
    ring: "border-[#c4f542]",
    tip: "#c4f542",
  },
  blue: {
    score: "text-[#1d4ed8] dark:text-[#93c5fd]",
    chip: "bg-[#17255461] text-[#1e3a8a] dark:bg-[#17255461] dark:text-[#bfdbfe]",
    bar: "bg-[#17255461]",
    ring: "border-[#2563eb]",
    tip: "#2563eb",
  },
  orange: {
    score: "text-[#c2410c] dark:text-[#fdba74]",
    chip: "bg-[#311006a3] text-[#9a3412] dark:bg-[#311006a3] dark:text-[#fed7aa]",
    bar: "bg-[#311006a3]",
    ring: "border-[#ea580c]",
    tip: "#ea580c",
  },
  red: {
    score: "text-[#991b1b] dark:text-[#fca5a5]",
    chip: "bg-[#311006a3] text-[#991b1b] dark:bg-[#311006a3] dark:text-[#fecaca]",
    bar: "bg-[#311006a3]",
    ring: "border-[#dc2626]",
    tip: "#ef4444",
  },
} as const;

export function faceForScore(score: number) {
  const value = Math.round(score);
  if (value >= 76) return SCORE_BAND_FACE.green;
  if (value >= 51) return SCORE_BAND_FACE.blue;
  if (value >= 26) return SCORE_BAND_FACE.orange;
  return SCORE_BAND_FACE.red;
}