"use client";

import { useEffect, useState } from "react";

import { SignalCartLogo } from "@/components/brand/SignalCartLogo";
import { cn } from "@/lib/utils";

type SessionBootSplashProps = {
  /** Shown under the title — defaults to session check copy for protected routes. */
  subtitle?: string;
  className?: string;
};

/**
 * Full-screen boot UI while auth/session is resolving after refresh or first paint.
 */
export function SessionBootSplash({
  subtitle = "Verifying your session…",
  className,
}: SessionBootSplashProps) {
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setShowHint(true), 4500);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div
      className={cn(
        "dashboard-canvas flex min-h-screen flex-col items-center justify-center px-6 py-12",
        className,
      )}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="w-full max-w-sm rounded-[1.75rem] border border-[#e5e7eb] bg-white px-8 py-10 text-center shadow-[0_24px_60px_rgba(17,17,17,0.06)]">
        <div className="mx-auto flex justify-center">
          <SignalCartLogo
            variant="full"
            title="Loading workspace"
            className="h-[38px] w-auto max-w-[min(260px,85vw)] sm:h-[44px]"
          />
        </div>

        <p className="mt-6 text-base font-semibold tracking-tight text-[#111111]">
          Loading your workspace
        </p>
        <p className="mt-1.5 text-sm text-[#6b7280]">{subtitle}</p>

        <div className="mt-8 h-1.5 w-full overflow-hidden rounded-full bg-[#eef6c4]">
          <div
            className="session-boot-bar h-full w-1/3 rounded-full bg-[#c4f542]"
            aria-hidden
          />
        </div>

        {showHint ? (
          <p className="mt-6 text-xs leading-relaxed text-[#6b7280]">
            Taking longer than usual? Make sure the API is running and try a hard refresh.
          </p>
        ) : null}
      </div>
    </div>
  );
}