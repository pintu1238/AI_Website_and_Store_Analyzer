"use client";

import { useHealth } from "@/hooks/useHealth";
import { cn } from "@/lib/utils";

export function ConnectionStatusBadge() {
  const { state, health } = useHealth();

  const label =
    state === "checking"
      ? "Checking API..."
      : state === "connected"
        ? health?.status === "ok"
          ? "API connected"
          : "API degraded"
        : "API offline";

  const tone =
    state === "connected" && health?.status === "ok"
      ? "bg-emerald-100 text-emerald-800"
      : state === "connected"
        ? "bg-amber-100 text-amber-800"
        : state === "checking"
          ? "bg-zinc-100 text-zinc-700"
          : "bg-red-100 text-red-800";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
        tone,
      )}
    >
      {label}
    </span>
  );
}