import type { ReactNode } from "react";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-white">
      <Navbar variant="marketing" />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
