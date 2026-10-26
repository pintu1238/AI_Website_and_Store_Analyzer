import type { ReactElement } from "react";

import { cn } from "@/lib/utils";

type IconProps = { className?: string };

const stroke = {
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  fill: "none",
};

export type ToolFactorSet =
  | "seo"
  | "performance"
  | "accessibility"
  | "ui-ux"
  | "predeploy"
  | "jsseo";

export type ToolFactorKey = string;

function DocIcon({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6", className)} viewBox="0 0 24 24" aria-hidden {...stroke}>
      <path d="M8 4h8l4 4v12H8V4Z" />
      <path d="M16 4v4h4" />
      <path d="M9 13h6M9 16h4" strokeWidth={1.5} />
    </svg>
  );
}

function LinkIcon({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6", className)} viewBox="0 0 24 24" aria-hidden {...stroke}>
      <path d="M10 13a3 3 0 0 0 4.2 0l2.1-2.1a3 3 0 0 0-4.2-4.2l-.7.7" />
      <path d="M14 11a3 3 0 0 0-4.2 0L7.7 13.1a3 3 0 0 0 4.2 4.2l.7-.7" />
    </svg>
  );
}

function ScanIcon({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6", className)} viewBox="0 0 24 24" aria-hidden {...stroke}>
      <path d="M4 7h4M4 12h6M4 17h3" />
      <rect x="11" y="5" width="9" height="14" rx="2" />
      <path d="M14 9h3M14 12h3M14 15h2" strokeWidth={1.5} />
    </svg>
  );
}

function HeadingIcon({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6", className)} viewBox="0 0 24 24" aria-hidden {...stroke}>
      <path d="M6 6v12M6 6h8M6 12h6M18 10v8M15 10h6" strokeWidth={2} />
    </svg>
  );
}

function ImageIcon({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6", className)} viewBox="0 0 24 24" aria-hidden {...stroke}>
      <rect x="4" y="5" width="16" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.5" fill="currentColor" stroke="none" />
      <path d="m4 16 5-4 4 3 3-2 4 3" />
    </svg>
  );
}

function GaugeIcon({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6", className)} viewBox="0 0 24 24" aria-hidden {...stroke}>
      <path d="M5 14.5a7 7 0 1 1 14 0" />
      <path d="M12 14.5V9" />
      <circle cx="12" cy="14.5" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TapIcon({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6", className)} viewBox="0 0 24 24" aria-hidden {...stroke}>
      <path d="M12 4v12" />
      <path d="M8.5 8.5 12 4l3.5 4.5" />
      <rect x="6" y="16" width="12" height="4" rx="1.5" />
    </svg>
  );
}

function PackageIcon({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6", className)} viewBox="0 0 24 24" aria-hidden {...stroke}>
      <path d="M12 3 4 7v10l8 4 8-4V7l-8-4Z" />
      <path d="M4 7l8 4m0 0 8-4m-8 4v10" />
    </svg>
  );
}

function ContrastIcon({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6", className)} viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="9" {...stroke} />
      <path d="M12 3v18" stroke="currentColor" strokeWidth={1.75} />
      <path d="M12 3a9 9 0 0 1 0 18" fill="currentColor" fillOpacity={0.25} stroke="none" />
    </svg>
  );
}

function LabelIcon({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6", className)} viewBox="0 0 24 24" aria-hidden {...stroke}>
      <rect x="4" y="6" width="16" height="12" rx="2" />
      <path d="M8 10h8M8 14h5" strokeWidth={1.5} />
    </svg>
  );
}

function LandmarkIcon({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6", className)} viewBox="0 0 24 24" aria-hidden {...stroke}>
      <path d="M4 20h16" />
      <path d="M6 20V8l6-4 6 4v12" />
      <path d="M10 12h4M10 16h4" strokeWidth={1.5} />
    </svg>
  );
}

function LayersIcon({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6", className)} viewBox="0 0 24 24" aria-hidden {...stroke}>
      <path d="M12 3 3 8l9 5 9-5-9-5Z" />
      <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
    </svg>
  );
}

function PhoneIcon({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6", className)} viewBox="0 0 24 24" aria-hidden {...stroke}>
      <rect x="7" y="3" width="10" height="18" rx="2.5" />
      <path d="M11 18h2" strokeWidth={2} />
    </svg>
  );
}

function TypeIcon({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6", className)} viewBox="0 0 24 24" aria-hidden {...stroke}>
      <path d="M6 6h12M12 6v14" strokeWidth={2} />
      <path d="M8 20h8" strokeWidth={1.5} />
    </svg>
  );
}

function PointerIcon({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6", className)} viewBox="0 0 24 24" aria-hidden {...stroke}>
      <path d="M5 4l7 16 2-7 7-2L5 4Z" />
    </svg>
  );
}

function RocketIcon({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6", className)} viewBox="0 0 24 24" aria-hidden {...stroke}>
      <path d="M14 4c3 1 5 4 6 7-2-1-5-3-8-2l-3 3 5 5 3-3c1-3-1-6-3-8Z" />
      <path d="M5 13 3 21l8-2" />
      <circle cx="15" cy="9" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function ShieldIcon({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6", className)} viewBox="0 0 24 24" aria-hidden {...stroke}>
      <path d="M12 3 5 6v6c0 4 3.5 7.5 7 8 3.5-.5 7-4 7-8V6l-7-3Z" />
      <path d="M9.5 12 11 13.5 15 9.5" strokeWidth={2} />
    </svg>
  );
}

function SitemapIcon({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6", className)} viewBox="0 0 24 24" aria-hidden {...stroke}>
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="18" cy="6" r="2.5" />
      <circle cx="12" cy="18" r="2.5" />
      <path d="M8.5 6h7M12 8.5V15" />
    </svg>
  );
}

function CodeIcon({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6", className)} viewBox="0 0 24 24" aria-hidden {...stroke}>
      <path d="M8 10 5 12l3 2M16 10l3 2-3 2" />
      <path d="M13 9l-2 6" strokeWidth={1.5} />
    </svg>
  );
}

function HydrateIcon({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6", className)} viewBox="0 0 24 24" aria-hidden {...stroke}>
      <rect x="4" y="5" width="16" height="14" rx="2" />
      <path d="M8 9h8M8 13h5" strokeWidth={1.5} />
      <path d="M17 15l3 2" strokeWidth={2} />
    </svg>
  );
}

const iconBySet: Record<ToolFactorSet, Record<string, (p: IconProps) => ReactElement>> = {
  seo: { meta: DocIcon, canonical: LinkIcon, crawl: ScanIcon, headings: HeadingIcon },
  performance: { lcp: ImageIcon, cls: GaugeIcon, inp: TapIcon, weight: PackageIcon },
  accessibility: { contrast: ContrastIcon, alt: ImageIcon, labels: LabelIcon, landmarks: LandmarkIcon },
  "ui-ux": { hierarchy: LayersIcon, mobile: PhoneIcon, typography: TypeIcon, interaction: PointerIcon },
  predeploy: { staging: RocketIcon, robots: ShieldIcon, sitemap: SitemapIcon, meta: DocIcon },
  jsseo: { render: CodeIcon, hydrate: HydrateIcon, crawl: ScanIcon, index: LinkIcon },
};

export const toolFactorStyles: Record<string, { box: string; icon: string }> = {
  a: { box: "bg-[#e8f3c8] ring-1 ring-[#c8f542]/50", icon: "text-[#3d4f14]" },
  b: { box: "bg-[#dce8c4] ring-1 ring-[#8b9a6b]/35", icon: "text-[#516416]" },
  c: { box: "bg-[#eef4e0] ring-1 ring-[#c8f542]/30", icon: "text-[#637a1c]" },
  d: { box: "bg-[#f4f7ec] ring-1 ring-[#1b211814]", icon: "text-[#505b3b]" },
};

const styleKeys = ["a", "b", "c", "d"] as const;

export function ToolFactorIcon({
  set,
  factor,
  styleIndex = 0,
}: {
  set: ToolFactorSet;
  factor: ToolFactorKey;
  styleIndex?: number;
}) {
  const Icon = iconBySet[set][factor] ?? DocIcon;
  const styles = toolFactorStyles[styleKeys[styleIndex % 4]];
  return (
    <span
      className={cn(
        "inline-flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm",
        styles.box,
      )}
    >
      <Icon className={cn("h-6 w-6", styles.icon)} />
    </span>
  );
}