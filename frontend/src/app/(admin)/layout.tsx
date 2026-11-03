import type { ReactNode } from "react";

import { AdminGate } from "@/components/admin/AdminGate";

export const instant = false;

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminGate>{children}</AdminGate>;
}
