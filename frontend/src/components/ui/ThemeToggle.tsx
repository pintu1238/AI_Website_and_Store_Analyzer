"use client";

import { Moon, Sun } from "lucide-react";

import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/lib/utils";

type ThemeToggleProps = {
  className?: string;
  size?: "sm" | "md";
};

export function ThemeToggle({ className, size = "sm" }: ThemeToggleProps) {
  const { theme, setTheme, ready } = useTheme();

  return (
    <div
      role="group"
      aria-label="Color theme"
      className={cn(
        "inline-flex items-center rounded-full border border-[#e5e7eb] bg-[#f4f5f3] p-0.5 dark:border-[#2a2a2a] dark:bg-[#171717]",
        className,
      )}
    >
      <button
        type="button"
        aria-pressed={theme === "light"}
        aria-label="Light mode"
        disabled={!ready}
        onClick={() => setTheme("light")}
        className={cn(
          "inline-flex items-center justify-center rounded-full transition-colors",
          size === "sm" ? "h-8 w-8" : "h-9 w-9",
          theme === "light"
            ? "bg-white text-[#111111] shadow-sm dark:bg-[#2a2d26] dark:text-[#f4f5f3]"
            : "text-[#6b7280] hover:text-[#111111] dark:text-[#9ca3af] dark:hover:text-[#f4f5f3]",
        )}
      >
        <Sun className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden />
      </button>
      <button
        type="button"
        aria-pressed={theme === "dark"}
        aria-label="Dark mode"
        disabled={!ready}
        onClick={() => setTheme("dark")}
        className={cn(
          "inline-flex items-center justify-center rounded-full transition-colors",
          size === "sm" ? "h-8 w-8" : "h-9 w-9",
          theme === "dark"
            ? "bg-[#2a2d26] text-[#c4f542] shadow-sm"
            : "text-[#6b7280] hover:text-[#111111]",
        )}
      >
        <Moon className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden />
      </button>
    </div>
  );
}
