import { ROUTES } from "@/constants/routes";

export type AppNavIcon =
  | "dashboard"
  | "scanner"
  | "websites"
  | "history"
  | "settings";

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
    description: "Overview and quick actions",
    icon: "dashboard",
  },
  {
    label: "Scanner",
    href: ROUTES.scanner,
    description: "Analyze a website URL",
    icon: "scanner",
  },
  {
    label: "Websites",
    href: ROUTES.websites,
    description: "Manage tracked websites",
    icon: "websites",
  },
  {
    label: "History",
    href: ROUTES.history,
    description: "Past audit runs",
    icon: "history",
  },
  {
    label: "Settings",
    href: ROUTES.settings,
    description: "Account and app preferences",
    icon: "settings",
  },
];