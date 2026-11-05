"use client";

import { Moon, Sun } from "lucide-react";

import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/lib/utils";

type ThemeToggleProps = {
  className?: string;
  size?: "sm" | "md";
};

export function ThemeToggle({ className, size = "sm" }: ThemeToggleProps) {
  const { theme, toggleTheme, ready } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
      disabled={!ready}
      onClick={() => toggleTheme()}
      className={cn(
        "theme-toggle",
        size === "sm" ? "theme-toggle--sm" : "theme-toggle--md",
        className,
      )}
    >
      <span className="theme-toggle__orbit" aria-hidden />
      <Sun
        className={cn("theme-toggle__icon theme-toggle__icon--sun", isDark && "is-active")}
        strokeWidth={2.5}
        aria-hidden
      />
      <Moon
        className={cn("theme-toggle__icon theme-toggle__icon--moon", !isDark && "is-active")}
        strokeWidth={2.5}
        aria-hidden
      />
      <span className="sr-only">{isDark ? "Light mode" : "Dark mode"}</span>
    </button>
  );
}
