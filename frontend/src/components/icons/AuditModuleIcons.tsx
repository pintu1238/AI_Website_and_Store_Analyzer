import type { LucideIcon } from "lucide-react";
import {
  Accessibility,
  Code2,
  FileSearch,
  Gauge,
  LayoutGrid,
  ShieldCheck,
} from "lucide-react";

import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { cn } from "@/lib/utils";

type IconProps = { className?: string };

export type AuditModuleIconKey =
  | "seo"
  | "performance"
  | "accessibility"
  | "ui-ux"
  | "code"
  | "security";

const moduleIconMap: Record<AuditModuleIconKey, LucideIcon> = {
  seo: FileSearch,
  performance: Gauge,
  accessibility: Accessibility,
  "ui-ux": LayoutGrid,
  code: Code2,
  security: ShieldCheck,
};

export function AuditModuleIcon({
  name,
  className,
}: {
  name: AuditModuleIconKey;
  className?: string;
}) {
  const Icon = moduleIconMap[name];
  return <Icon className={cn("shrink-0", className)} {...lucideDefaults} />;
}