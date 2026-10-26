import type { ReactNode } from "react";

import AppProtectedLayoutClient from "./AppProtectedLayoutClient";

export const instant = false;

export default function AppProtectedLayout({ children }: { children: ReactNode }) {
  return <AppProtectedLayoutClient>{children}</AppProtectedLayoutClient>;
}