import type { LucideIcon } from "lucide-react";
import {
  Globe,
  History,
  LayoutDashboard,
  Radar,
  Settings,
  User,
} from "lucide-react";

import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { cn } from "@/lib/utils";

type IconProps = { className?: string; strokeWidth?: number };

function createNavIcon(Icon: LucideIcon) {
  return function NavIcon({ className, strokeWidth }: IconProps) {
    return (
      <Icon
        className={cn("h-4 w-4 shrink-0", className)}
        {...lucideDefaults}
        strokeWidth={strokeWidth ?? lucideDefaults.strokeWidth}
      />
    );
  };
}

export const IconDashboard = createNavIcon(LayoutDashboard);
export const IconScanner = createNavIcon(Radar);
export const IconWebsites = createNavIcon(Globe);
export const IconHistory = createNavIcon(History);
export const IconSettings = createNavIcon(Settings);
export const IconProfile = createNavIcon(User);