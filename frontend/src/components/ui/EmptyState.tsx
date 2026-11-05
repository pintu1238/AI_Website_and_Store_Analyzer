import Link from "next/link";

import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

type EmptyStateProps = {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  className?: string;
  icon?: React.ReactNode;
};

export function EmptyState({
  title,
  description,
  actionLabel,
  actionHref,
  className,
  icon,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "rounded-[10px] border border-dashed border-[var(--border)] bg-[var(--background)] p-10 text-center",
        className,
      )}
    >
      {icon && (
        <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-[10px] bg-[#c4f542] text-[#111111]">
          {icon}
        </div>
      )}
      <h2 className="text-lg font-semibold text-[var(--foreground)]">{toHeadingCase(title)}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-[var(--muted)]">{description}</p>
      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="mt-6 inline-flex h-11 items-center justify-center rounded-[2px] bg-[#c4f542] px-4 text-sm font-medium text-[#111111] hover:bg-[#b0e030]"
        >
          {toHeadingCase(actionLabel)}
        </Link>
      )}
    </div>
  );
}
