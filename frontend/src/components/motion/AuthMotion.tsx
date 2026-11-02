"use client";

import type { ReactNode } from "react";

import { RevealHero } from "@/components/motion/Reveal";

export function AuthMotion({ children }: { children: ReactNode }) {
  return (
    <RevealHero delay={0}>
      <div className="auth-motion-card relative w-full max-w-md overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white p-8 shadow-[0_24px_60px_-28px_rgba(17,17,17,0.18)] dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:shadow-[0_16px_40px_rgba(0,0,0,0.45)]">
        {children}
      </div>
    </RevealHero>
  );
}