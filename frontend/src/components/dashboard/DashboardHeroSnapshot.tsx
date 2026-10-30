"use client";

import { useRevealOnScroll } from "@/components/motion/Reveal";
import type { Audit } from "@/api/audits";
import { cn } from "@/lib/utils";

/** Decorative hero art — not a fake UI card (public/images/dashboard/). */
const HERO_IMAGE = "/images/dashboard/dashboard-hero-illustration.png";

type DashboardHeroSnapshotProps = {
  ready: boolean;
  latest: Audit | undefined;
  latestScore: number | null;
  scoreDelta: number | null;
};

export function DashboardHeroSnapshot({
  ready,
  latest,
  latestScore,
  scoreDelta,
}: DashboardHeroSnapshotProps) {
  const { ref, visible } = useRevealOnScroll();
  const hasLive = Boolean(latest && ready);

  return (
    <div
      ref={ref}
      className={cn(
        "dashboard-hero-visual relative w-full max-w-[16rem] sm:max-w-[18rem] lg:max-w-[21rem]",
        visible ? "dashboard-hero-visual--in" : "translate-y-4 opacity-0",
      )}
    >
      <div
        className="pointer-events-none absolute -inset-12 -z-10 rounded-full bg-[#c4f542]/20 blur-3xl"
        aria-hidden
      />

      <div className="dashboard-hero-visual__front relative">
        <img
          src={HERO_IMAGE}
          alt=""
          width={528}
          height={704}
          className="h-auto w-full object-contain drop-shadow-[0_20px_40px_rgba(17,17,17,0.08)]"
          draggable={false}
        />
      </div>

      {hasLive && typeof latestScore === "number" ? (
        <span className="pointer-events-none absolute right-3 top-3 rounded-full border border-[#e5e7eb] bg-white/95 px-2.5 py-1 text-[10px] font-semibold tabular-nums text-[#111111] shadow-md backdrop-blur-sm">
          Live · {Math.round(latestScore)}
        </span>
      ) : null}

      {scoreDelta != null && scoreDelta !== 0 ? (
        <span
          className={cn(
            "pointer-events-none absolute bottom-6 left-2 rounded-full px-2.5 py-1 text-[9px] font-bold tabular-nums shadow-md",
            scoreDelta > 0 ? "bg-[#111111] text-[#c4f542]" : "bg-[#fef2f2] text-[#b91c1c]",
          )}
        >
          {scoreDelta > 0 ? "+" : ""}
          {scoreDelta} pts
        </span>
      ) : null}
    </div>
  );
}