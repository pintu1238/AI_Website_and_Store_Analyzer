import { ROUTES } from "@/constants/routes";

export type AppNavIcon =
  | "dashboard"
  | "scanner"
  | "websites"
  | "history"
  | "settings"
  | "profile";

export type AppNavItem = {
  label: string;
  href: string;
  description: string;
  icon: AppNavIcon;
};

export const APP_NAV_ITEMS: AppNavItem[] = [
  {
    label: "Dashboard",
    href: ROUTES.dashboard,
    description: "Overview and latest scores",
    icon: "dashboard",
  },
  {
    label: "Analyze",
    href: ROUTES.scanner,
    description: "Run the 21-point Shopify conversion checklist",
    icon: "scanner",
  },
  {
    label: "History",
    href: ROUTES.history,
    description: "Past audit runs",
    icon: "history",
  },
  {
    label: "Reports",
    href: ROUTES.websites,
    description: "Tracked websites and reports",
    icon: "websites",
  },
  {
    label: "Profile",
    href: ROUTES.profile,
    description: "Your account details",
    icon: "profile",
  },
];
