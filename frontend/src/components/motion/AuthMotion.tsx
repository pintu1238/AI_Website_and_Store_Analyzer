"use client";

import type { ReactNode } from "react";

import { RevealHero } from "@/components/motion/Reveal";

export function AuthMotion({ children }: { children: ReactNode }) {
  return (
    <RevealHero delay={0} variant="scale">
      <div className="auth-motion-card w-full max-w-md rounded-[2rem] bg-[#f4f5f3] p-8 shadow-[0_24px_60px_rgba(17,17,17,0.08)]">
        {children}
      </div>
    </RevealHero>
  );
}