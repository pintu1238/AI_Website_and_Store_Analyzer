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
      ? "bg-[#c4f542] text-[#111111]"
      : state === "connected"
        ? "bg-[#fff7ed] text-[#9a3412]"
        : state === "checking"
          ? "bg-[#f0f1ef] text-[#6b7280]"
          : "bg-[#fef2f2] text-[#b91c1c]";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
        tone,
      )}
    >
      {label}
    </span>
  );
}