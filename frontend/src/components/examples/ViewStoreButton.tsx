"use client";

import { useRouter } from "next/navigation";

import { useReportChrome } from "@/components/audit/reportChrome";
import {
  getViewStoreEntry,
  hasViewStoreLinks,
  viewStoreHref,
} from "@/data/viewStores";
import { cn } from "@/lib/utils";

type ViewStoreButtonProps = {
  code?: string | null;
  className?: string;
  stopPropagation?: boolean;
};

/** Opens in-app View Store with local HTML demo templates (scrolls to section). */
export function ViewStoreButton({
  code,
  className,
  stopPropagation = true,
}: ViewStoreButtonProps) {
  const router = useRouter();
  const { admin } = useReportChrome();
  const entry = getViewStoreEntry(code);

  if (!hasViewStoreLinks(code) || !entry) {
    return null;
  }

  return (
    <button
      type="button"
      aria-label={`View store: ${entry.label}`}
      onClick={(e) => {
        if (stopPropagation) {
          e.stopPropagation();
          e.preventDefault();
        }
        router.push(
          viewStoreHref(entry.code, entry.links[0]?.templateId, { admin }),
        );
      }}
      className={cn(
        "inline-flex w-fit max-w-full shrink-0 cursor-pointer items-center self-start rounded-full border border-[var(--border)] bg-[var(--background)] px-2.5 py-1 text-[11px] font-semibold text-[var(--foreground)] transition hover:border-[#111111] hover:bg-[#111111] hover:text-[var(--lime)]",
        className,
      )}
    >
      View store
    </button>
  );
}
