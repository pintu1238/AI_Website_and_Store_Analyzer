import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

type HealthRingProps = {
  value: number | null;
  size?: number;
  label?: string;
  onDark?: boolean;
};

export function HealthRing({ value, size = 168, label = "Health", onDark = false }: HealthRingProps) {
  const stroke = 12;
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const progress = value == null ? 0 : Math.min(Math.max(value, 0), 100) / 100;
  const offset = circ * (1 - progress);
  const tone =
    value == null ? "#e5e7eb" : value >= 80 ? "#c4f542" : value >= 50 ? "#f59e0b" : "#dc2626";

  return (
    <div className="relative flex flex-col items-center">
      <svg width={size} height={size} className="relative -rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={onDark ? "rgba(255,255,255,0.12)" : "#f0f1ef"}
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
            value == null
              ? onDark
                ? "text-[#9ca3af]"
                : "text-[#6b7280]"
              : onDark
                ? "text-white"
                : "text-[#111111]",
          )}
        >
          {value == null ? "—" : Math.round(value)}
        </span>
        <span
          className={cn(
            "mt-0.5 text-[11px] font-medium uppercase tracking-[0.16em]",
            onDark ? "text-[#9ca3af]" : "text-[#6b7280]",
          )}
        >
          {label}
        </span>
      </div>
    </div>
  );
}
