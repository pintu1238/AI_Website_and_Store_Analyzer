import { auditStatusLabel } from "@/lib/auditStatusLabel";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  pending:
    "border-[#e5e7eb] bg-[#f0f1ef] text-[#6b7280] dark:border-[#3f3f46] dark:bg-[#27272a] dark:text-[#d4d4d8]",
  queued:
    "border-[#fed7aa] bg-[#fff7ed] text-[#9a3412] dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-200",
  running:
    "border-[#c4f542]/40 bg-[#eef6c4] text-[#111111] dark:border-[rgba(196,245,66,0.35)] dark:bg-[rgba(196,245,66,0.14)] dark:text-[#c4f542]",
  completed:
    "border-[#c4f542]/50 bg-[#c4f542] text-[#0a0a0a] dark:border-transparent dark:bg-[#c4f542] dark:text-[#0a0a0a]",
  failed:
    "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c] dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200",
  cancelled:
    "border-[#fed7aa] bg-[#fff7ed] text-[#9a3412] dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-200",
};

type StatusBadgeProps = {
  status: string;
  className?: string;
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.pending;
  return (
    <span
      className={cn(
        "inline-flex w-fit max-w-full shrink-0 items-center rounded-[2px] border px-2.5 py-0.5 text-xs font-semibold",
        style,
        className,
      )}
    >
      {auditStatusLabel(status)}
    </span>
  );
}