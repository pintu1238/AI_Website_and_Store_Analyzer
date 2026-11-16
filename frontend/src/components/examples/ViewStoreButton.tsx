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
      aria-label={`View Store: ${entry.label}`}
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
        "inline-flex h-9 min-h-9 w-fit max-w-full shrink-0 cursor-pointer items-center self-start rounded-full border border-[var(--border)] bg-[var(--background)] px-4 py-2 text-[13px] font-semibold leading-none text-[var(--foreground)] transition-[transform,background-color,border-color,box-shadow,color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4f542]/45 focus-visible:ring-offset-1 focus-visible:ring-offset-[#f4f5f3] hover:-translate-y-0.5 hover:border-[#c4f542]/50 hover:bg-[#111111] hover:text-[#c4f542] hover:shadow-[0_6px_20px_rgba(17,17,17,0.22)] active:translate-y-0 active:shadow-[0_2px_8px_rgba(17,17,17,0.15)] dark:border-[#3f3f46] dark:bg-[#171717] dark:text-[#fafafa] dark:focus-visible:ring-offset-[#0a0a0a] dark:hover:border-[#c4f542]/45 dark:hover:bg-[#0c0c0c] dark:hover:text-[#d9f99d] dark:hover:shadow-[0_8px_24px_rgba(196,245,66,0.14)]",
        className,
      )}
    >
      View Store
    </button>
  );
}
