import type { ReactElement } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Code2,
  Contrast,
  FileText,
  Gauge,
  Heading,
  Image,
  Landmark,
  Layers,
  Link2,
  MonitorSmartphone,
  MousePointer2,
  MousePointerClick,
  Network,
  Package,
  Rocket,
  ScanSearch,
  ShieldCheck,
  Smartphone,
  Tag,
  Type,
} from "lucide-react";

import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { cn } from "@/lib/utils";

type IconProps = { className?: string };

export type ToolFactorSet =
  | "seo"
  | "performance"
  | "accessibility"
  | "ui-ux"
  | "predeploy"
  | "jsseo";

export type ToolFactorKey = string;

function lucideIcon(Icon: LucideIcon) {
  return function FactorIcon({ className }: IconProps) {
    return <Icon className={cn("h-6 w-6 shrink-0", className)} {...lucideDefaults} />;
  };
}

const FileTextIcon = lucideIcon(FileText);
const LinkIcon = lucideIcon(Link2);
const ScanIcon = lucideIcon(ScanSearch);
const HeadingIcon = lucideIcon(Heading);
const ImageIcon = lucideIcon(Image);
const GaugeIcon = lucideIcon(Gauge);
const TapIcon = lucideIcon(MousePointerClick);
const PackageIcon = lucideIcon(Package);
const ContrastIcon = lucideIcon(Contrast);
const LabelIcon = lucideIcon(Tag);
const LandmarkIcon = lucideIcon(Landmark);
const LayersIcon = lucideIcon(Layers);
const PhoneIcon = lucideIcon(Smartphone);
const TypeIcon = lucideIcon(Type);
const PointerIcon = lucideIcon(MousePointer2);
const RocketIcon = lucideIcon(Rocket);
const ShieldIcon = lucideIcon(ShieldCheck);
const SitemapIcon = lucideIcon(Network);
const CodeIcon = lucideIcon(Code2);
const HydrateIcon = lucideIcon(MonitorSmartphone);

const iconBySet: Record<
  ToolFactorSet,
  Record<string, (props: IconProps) => ReactElement>
> = {
  seo: { meta: FileTextIcon, canonical: LinkIcon, crawl: ScanIcon, headings: HeadingIcon },
  performance: { lcp: ImageIcon, cls: GaugeIcon, inp: TapIcon, weight: PackageIcon },
  accessibility: {
    contrast: ContrastIcon,
    alt: ImageIcon,
    labels: LabelIcon,
    landmarks: LandmarkIcon,
  },
  "ui-ux": {
    hierarchy: LayersIcon,
    mobile: PhoneIcon,
    typography: TypeIcon,
    interaction: PointerIcon,
  },
  predeploy: {
    staging: RocketIcon,
    robots: ShieldIcon,
    sitemap: SitemapIcon,
    meta: FileTextIcon,
  },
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
  const Icon = iconBySet[set][factor] ?? FileTextIcon;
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