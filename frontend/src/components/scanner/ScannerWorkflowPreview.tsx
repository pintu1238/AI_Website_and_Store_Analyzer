"use client";

import { useRevealOnScroll } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

const HERO_IMAGE = "/images/scanner/scanner-hero-illustration.png";

export function ScannerWorkflowPreview() {
  const { ref, visible } = useRevealOnScroll();

  return (
    <div
      ref={ref}
      className={cn(
        "dashboard-hero-visual relative w-full max-w-[14rem] sm:max-w-[16rem] lg:max-w-[18rem]",
        visible ? "dashboard-hero-visual--in" : "translate-y-4 opacity-0",
      )}
    >
      <div
        className="pointer-events-none absolute -inset-10 -z-10 rounded-full bg-[#c4f542]/25 blur-3xl"
        aria-hidden
      />
      <div className="dashboard-hero-visual__front relative">
        <img
          src={HERO_IMAGE}
          alt=""
          width={640}
          height={640}
          className="h-auto w-full object-contain drop-shadow-[0_24px_48px_rgba(0,0,0,0.45)]"
          draggable={false}
        />
      </div>
    </div>
  );
}