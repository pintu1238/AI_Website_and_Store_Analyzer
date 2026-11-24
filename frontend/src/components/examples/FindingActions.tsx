"use client";

import { cn } from "@/lib/utils";

import { ExampleButton } from "./ExampleButton";
import { ViewStoreButton } from "./ViewStoreButton";

type FindingActionsProps = {
  code?: string | null;
  className?: string;
};

/** Example + View store actions side by side on findings / checklist rows. */
export function FindingActions({ code, className }: FindingActionsProps) {
  return (
    <div
      className={cn(
        "group/finding-actions inline-flex w-fit max-w-full flex-wrap items-center gap-2 self-start",
        className,
      )}
      onClick={(e) => {
        e.stopPropagation();
      }}
    >
      <ExampleButton code={code} />
      <ViewStoreButton code={code} />
    </div>
  );
}
