import { Check, Database, Globe } from "lucide-react";

import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { cn } from "@/lib/utils";

type IconProps = { className?: string };

export function IconCheck({ className }: IconProps) {
  return (
    <Check className={cn("h-4 w-4 shrink-0", className)} {...lucideDefaults} strokeWidth={2.5} />
  );
}

export function IconGlobe({ className }: IconProps) {
  return <Globe className={cn("h-4 w-4 shrink-0", className)} {...lucideDefaults} />;
}

export function IconStorage({ className }: IconProps) {
  return (
    <Database
      className={cn("h-[22px] w-[22px] shrink-0", className)}
      {...lucideDefaults}
    />
  );
}