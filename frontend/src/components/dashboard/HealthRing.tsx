import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

type HealthRingProps = {
  value: number | null;
  size?: number;
  label?: string;
};

export function HealthRing({ value, size = 168, label = "Health" }: HealthRingProps) {
  const stroke = 12;
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const progress = value == null ? 0 : Math.min(Math.max(value, 0), 100) / 100;
  const offset = circ * (1 - progress);
  const tone =
    value == null ? "#c5ccc0" : value >= 80 ? "#505b3b" : value >= 50 ? "#d97706" : "#dc2626";

  return (
    <div className="relative flex flex-col items-center">
      <div className="absolute inset-6 rounded-full bg-[#505b3b]/70 blur-2xl dash-glow" />
      <svg width={size} height={size} className="relative -rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#eef2e6"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={tone}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          className="dash-ring"
          style={
            {
              "--ring-circ": circ,
              "--ring-offset": offset,
              strokeDashoffset: offset,
            } as CSSProperties
          }
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={cn(
            "text-4xl font-semibold tabular-nums tracking-tight",
            value == null ? "text-[#687064]" : "text-[#1b2118]",
          )}
        >
          {value == null ? "—" : Math.round(value)}
        </span>
        <span className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#687064]">
          {label}
        </span>
      </div>
    </div>
  );
}
