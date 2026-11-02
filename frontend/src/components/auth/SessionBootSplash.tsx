"use client";

import { useEffect, useState } from "react";

import { SignalCartLogo } from "@/components/brand/SignalCartLogo";
import { useTheme } from "@/context/ThemeContext";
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
  const { theme, ready } = useTheme();
  const [showHint, setShowHint] = useState(false);
  const [logoTone, setLogoTone] = useState<"dark" | "light">("dark");

  useEffect(() => {
    const id = window.setTimeout(() => setShowHint(true), 4500);
    return () => window.clearTimeout(id);
  }, []);

  /* Prefer live theme; before ThemeProvider ready, read html.dark from the boot script. */
  useEffect(() => {
    if (ready) {
      setLogoTone(theme === "dark" ? "light" : "dark");
      return;
    }
    setLogoTone(document.documentElement.classList.contains("dark") ? "light" : "dark");
  }, [ready, theme]);

  return (
    <div
      className={cn(
        "flex min-h-screen flex-col items-center justify-center bg-[#f4f5f3] px-6 py-12 dark:bg-[#0f0f0f]",
        className,
      )}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div
        className={cn(
          "w-full max-w-sm rounded-[10px] border border-[#e5e7eb] bg-white px-8 py-10 text-center",
          "shadow-[0_24px_60px_rgba(17,17,17,0.06)]",
          "dark:border-[#333338] dark:bg-[#18181b] dark:shadow-[0_24px_60px_rgba(0,0,0,0.55)]",
        )}
      >
        <div className="mx-auto flex justify-center">
          <SignalCartLogo
            variant="full"
            tone={logoTone}
            title="Loading workspace"
            className="h-[38px] w-auto max-w-[min(260px,85vw)] sm:h-[44px]"
          />
        </div>

        <p className="mt-6 text-base font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
          Loading your workspace
        </p>
        <p className="mt-1.5 text-sm text-[#6b7280] dark:text-[#d4d4d8]">{subtitle}</p>

        <div className="mt-8 h-1.5 w-full overflow-hidden rounded-full bg-[#eef6c4] dark:bg-[#27272a]">
          <div
            className="session-boot-bar h-full w-1/3 rounded-full bg-[#c4f542]"
            aria-hidden
          />
        </div>

        {showHint ? (
          <p className="mt-6 text-xs leading-relaxed text-[#6b7280] dark:text-[#a1a1aa]">
            Taking longer than usual? Make sure the API is running and try a hard refresh.
          </p>
        ) : null}
      </div>
    </div>
  );
}
