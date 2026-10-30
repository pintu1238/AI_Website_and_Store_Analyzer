import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

type ScoreRingProps = {
  value?: number | null;
  label: string;
  caption?: string;
  size?: "sm" | "lg";
  preview?: boolean;
  max?: number;
};

export function ScoreRing({
  value = null,
  label,
  caption,
  size = "lg",
  preview = false,
  max = 10,
}: ScoreRingProps) {
  const hasValue = typeof value === "number";
  const displayValue = hasValue ? (max === 100 ? Math.round(value).toString() : value.toFixed(1)) : "—";
  const ringSize = size === "lg" ? 148 : 96;
  const stroke = size === "lg" ? 10 : 8;
  const radius = (ringSize - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = hasValue ? Math.min(value / max, 1) : 0;
  const dash = circumference * progress;

  const ratio = hasValue ? value / max : 0;
  const tone = !hasValue
    ? "text-[var(--muted)]"
    : ratio >= 0.8
      ? "text-[var(--success)]"
      : ratio >= 0.5
        ? "text-[var(--warning)]"
        : "text-[var(--danger)]";

  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative" style={{ width: ringSize, height: ringSize }}>
        <svg width={ringSize} height={ringSize} className="-rotate-90">
          <circle
            cx={ringSize / 2}
            cy={ringSize / 2}
            r={radius}
            stroke="var(--border)"
            strokeWidth={stroke}
            fill="none"
          />
          <circle
            cx={ringSize / 2}
            cy={ringSize / 2}
            r={radius}
            stroke="currentColor"
            className={tone}
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circumference - dash}`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn("font-semibold tabular-nums", size === "lg" ? "text-3xl" : "text-xl", tone)}>
            {displayValue}
          </span>
          {size === "lg" && (
            <span className="text-xs text-[var(--muted)]">out of {max}</span>
          )}
        </div>
      </div>
      <p className="mt-3 text-sm font-medium text-[var(--foreground)]">{toHeadingCase(label)}</p>
      {caption && <p className="mt-1 text-xs text-[var(--muted)]">{caption}</p>}
      {preview && (
        <p className="mt-2 rounded-full bg-[var(--surface)] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[var(--muted)]">
          UI preview
        </p>
      )}
    </div>
  );
}