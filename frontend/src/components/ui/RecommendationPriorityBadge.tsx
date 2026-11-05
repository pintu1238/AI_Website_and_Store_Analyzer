import type { RecommendationItem } from "@/api/audits";
import { impactBadgeClass, impactBadgeLabel } from "@/lib/impactLevelStyles";
import { cn } from "@/lib/utils";

type RecommendationPriorityBadgeProps = {
  priority: NonNullable<RecommendationItem["priority"]>;
  className?: string;
};

export function RecommendationPriorityBadge({
  priority,
  className,
}: RecommendationPriorityBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex min-w-[3.75rem] items-center justify-center rounded-[2px] border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em]",
        impactBadgeClass(priority, "plain"),
        className,
      )}
    >
      {impactBadgeLabel(priority)}
    </span>
  );
}