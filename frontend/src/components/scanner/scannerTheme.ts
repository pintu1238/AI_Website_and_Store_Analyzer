import { cn } from "@/lib/utils";

/** Shared scanner page palette — lime wash, white cards, olive typography. */
export const scannerTheme = {
  /** Lime gradient shell — use only for preview report mock */
  shell: cn(
    "relative overflow-hidden rounded-[10px] border border-[#c4f542]/25",
    "bg-gradient-to-br from-[#eef6c4] via-[#f8faf3] to-white",
    "shadow-[0_12px_32px_rgba(17,17,17,0.05)]",
  ),
  outlineSection: cn(
    "relative overflow-hidden rounded-[10px] border-0 bg-white shadow-sm",
    "dark:bg-[#171717] dark:shadow-[0_12px_32px_rgba(0,0,0,0.4)]",
  ),
  outlineInset: cn(
    "rounded-[10px] border border-[#e5e7eb] bg-[#fafaf9]",
    "dark:border-[#333338] dark:bg-[#141416]",
  ),
  outlineInsetMuted: cn(
    "rounded-[10px] border border-[#e5e7eb] bg-[#f4f5f3]",
    "dark:border-[#333338] dark:bg-[#121214]",
  ),
  outlineChip:
    "rounded-full border-0 bg-[#f4f5f3] px-3 py-1 text-xs font-medium text-[#505b3b] dark:bg-[#1c1c1f] dark:text-[#d4d4d8]",
  outlineStat: cn(
    "rounded-[10px] border-0 bg-[#fafaf9] px-3 py-3 shadow-sm dark:bg-[#141416]",
  ),
  outlineStatAccent: "bg-[#eef6c4]/80 dark:bg-[rgba(196,245,66,0.1)]",
  glowOrb: cn(
    "pointer-events-none absolute rounded-full bg-[#c4f542]/30 blur-3xl dark:bg-[#c4f542]/10",
    "-right-12 -top-12 h-36 w-36",
  ),
  glowOrbLeft: cn(
    "pointer-events-none absolute rounded-full bg-[#c4f542]/25 blur-3xl dark:bg-[#c4f542]/08",
    "-left-16 top-0 h-40 w-40",
  ),
  headerBar:
    "border-b border-[#c4f542]/20 bg-white/55 backdrop-blur-sm dark:border-[#333338] dark:bg-[#171717]/80",
  inset:
    "rounded-[10px] border border-[#c4f542]/20 bg-white/75 backdrop-blur-sm dark:border-[#333338] dark:bg-[#141416]",
  listRow: cn(
    "rounded-[10px] border border-[#e5e7eb] bg-white/90 shadow-sm transition-[border-color,box-shadow]",
    "hover:border-[#c4f542]/45 hover:shadow-[0_8px_20px_rgba(17,17,17,0.06)]",
    "dark:border-[#333338] dark:bg-[#171717] dark:hover:border-[rgba(196,245,66,0.3)]",
  ),
  matrixCard: cn(
    "flex h-full min-h-0 flex-col overflow-hidden rounded-[2px]",
    "border border-[#e5e7eb] bg-white",
    "shadow-[0_8px_24px_rgba(17,17,17,0.08),0_2px_6px_rgba(17,17,17,0.04)]",
    "dark:border-[#3f3f46] dark:bg-[#1c1c1f]",
    "dark:shadow-[0_16px_40px_rgba(0,0,0,0.55),0_4px_12px_rgba(0,0,0,0.35)]",
  ),
  matrixHeader: cn(
    "border-b border-[#e5e7eb] bg-[#fafaf9] px-5 py-4 sm:px-6 sm:py-5",
    "dark:border-[#3f3f46] dark:bg-[#232326]",
  ),
  eyebrow:
    "text-[10px] font-semibold uppercase tracking-[0.16em] text-[#505b3b] dark:text-[#a1a1aa]",
  title: "font-semibold text-[#111111] dark:text-[#fafafa]",
  body: "text-[#6b7280] dark:text-[#d4d4d8]",
  olive: "text-[#505b3b] dark:text-[#a1a1aa]",
  chip: cn(
    "rounded-full border border-[#c4f542]/35 bg-[#eef6c4]/90 px-3 py-1",
    "text-xs font-medium text-[#505b3b]",
    "dark:border-[rgba(196,245,66,0.25)] dark:bg-[rgba(196,245,66,0.12)] dark:text-[#d9f99d]",
  ),
  stat: cn(
    "rounded-[10px] border border-[#c4f542]/25 bg-white/70 px-3 py-3",
    "shadow-[0_4px_12px_rgba(17,17,17,0.04)]",
    "dark:border-[#333338] dark:bg-[#141416]",
  ),
  statAccent: "border-[#c4f542]/45 bg-[#eef6c4]/80 dark:bg-[rgba(196,245,66,0.1)]",
  iconBadge: cn(
    "inline-flex items-center justify-center rounded-lg border-0 bg-[#637a1c] text-[#eef6c4]",
    "shadow-[0_4px_12px_rgba(99,122,28,0.2)]",
    "dark:bg-[#c4f542] dark:text-[#0a0a0a] dark:shadow-none",
  ),
  noteBox: "rounded-[10px] border-0 bg-[#eef6c4]/50 px-4 py-3 dark:bg-[rgba(196,245,66,0.1)]",
} as const;