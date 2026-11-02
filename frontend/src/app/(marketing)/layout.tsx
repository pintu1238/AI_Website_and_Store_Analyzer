import type { ReactNode } from "react";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { SiteMotion } from "@/components/motion/SiteMotion";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="theme-marketing flex min-h-full flex-1 flex-col overflow-x-clip bg-[var(--background)]">
      <Navbar variant="marketing" />
      <SiteMotion className="flex-1">{children}</SiteMotion>
      <Footer />
    </div>
  );
}
