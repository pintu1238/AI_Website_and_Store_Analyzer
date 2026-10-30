import { auditStatusLabel } from "@/lib/auditStatusLabel";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  pending: "border-[#e5e7eb] bg-[#f0f1ef] text-[#6b7280]",
  queued: "border-[#fed7aa] bg-[#fff7ed] text-[#9a3412]",
  running: "border-[#c4f542]/40 bg-[#eef6c4] text-[#111111]",
  completed: "border-[#c4f542]/50 bg-[#c4f542] text-[#111111]",
  failed: "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]",
  cancelled: "border-[#fed7aa] bg-[#fff7ed] text-[#9a3412]",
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
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        style,
        className,
      )}
    >
      {auditStatusLabel(status)}
    </span>
  );
}