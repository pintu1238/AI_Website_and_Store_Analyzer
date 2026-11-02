import { cn } from "@/lib/utils";

/** Shared scanner page palette — lime wash, white cards, olive typography. */
export const scannerTheme = {
  /** Lime gradient shell — use only for preview report mock */
  shell: cn(
    "relative overflow-hidden rounded-2xl border border-[#c4f542]/25",
    "bg-gradient-to-br from-[#eef6c4] via-[#f8faf3] to-white",
    "shadow-[0_12px_32px_rgba(17,17,17,0.05)]",
  ),
  outlineSection: cn(
    "relative overflow-hidden rounded-2xl border border-[#c4f542]/55 bg-white shadow-sm",
  ),
  outlineInset: "rounded-xl border border-[#e5e7eb] bg-white",
  outlineInsetMuted: "rounded-xl border border-[#e5e7eb] bg-[#fafaf9]",
  outlineChip:
    "rounded-full border border-[#c4f542]/45 bg-white px-3 py-1 text-xs font-medium text-[#505b3b]",
  outlineStat: cn(
    "rounded-xl border border-[#c4f542]/40 bg-white px-3 py-3 shadow-sm",
  ),
  outlineStatAccent: "border-[#c4f542]/70",
  glowOrb: cn(
    "pointer-events-none absolute rounded-full bg-[#c4f542]/30 blur-3xl",
    "-right-12 -top-12 h-36 w-36",
  ),
  glowOrbLeft: cn(
    "pointer-events-none absolute rounded-full bg-[#c4f542]/25 blur-3xl",
    "-left-16 top-0 h-40 w-40",
  ),
  headerBar: "border-b border-[#c4f542]/20 bg-white/55 backdrop-blur-sm",
  inset: "rounded-xl border border-[#c4f542]/20 bg-white/75 backdrop-blur-sm",
  listRow:
    "rounded-xl border border-[#e5e7eb] bg-white/90 shadow-sm transition-[border-color,box-shadow] hover:border-[#c4f542]/45 hover:shadow-[0_8px_20px_rgba(17,17,17,0.06)]",
  matrixCard: cn(
    "flex h-full min-h-0 flex-col overflow-hidden rounded-[1.5rem] border border-[#c4f542]/55",
    "bg-white shadow-sm",
  ),
  matrixHeader:
    "border-b border-[#c4f542]/35 bg-white px-5 py-4 sm:px-6 sm:py-5",
  eyebrow: "text-[10px] font-semibold uppercase tracking-[0.16em] text-[#505b3b]",
  title: "font-semibold text-[#111111]",
  body: "text-[#6b7280]",
  olive: "text-[#505b3b]",
  chip: cn(
    "rounded-full border border-[#c4f542]/35 bg-[#eef6c4]/90 px-3 py-1",
    "text-xs font-medium text-[#505b3b]",
  ),
  stat: cn(
    "rounded-xl border border-[#c4f542]/25 bg-white/70 px-3 py-3",
    "shadow-[0_4px_12px_rgba(17,17,17,0.04)]",
  ),
  statAccent: "border-[#c4f542]/45 bg-[#eef6c4]/80",
  iconBadge:
    "inline-flex items-center justify-center rounded-lg border border-[#c4f542]/35 bg-[#637a1c] text-[#eef6c4] shadow-[0_4px_12px_rgba(99,122,28,0.2)]",
  noteBox: "rounded-xl border border-[#c4f542]/25 bg-[#eef6c4]/50 px-4 py-3",
} as const;