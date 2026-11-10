"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertCircle, Globe, Info } from "lucide-react";

import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { scannerTheme } from "@/components/scanner/scannerTheme";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const eligibility = [
  "Public Shopify storefront only — no password or staff-only shops",
  "Scan stores you own or have permission to test",
  "Best results on home, product (PDP), and cart templates",
];

export function ScannerPanel({
  className,
  embedded,
}: {
  className?: string;
  embedded?: boolean;
}) {
  const searchParams = useSearchParams();
  const [prefilled, setPrefilled] = useState(false);

  useEffect(() => {
    if (searchParams.get("url")) setPrefilled(true);
  }, [searchParams]);

  void embedded;

  return (
    <div
      className={cn(
        "dash-in dash-d1 overflow-hidden",
        "app-scanner-inner",
        className,
      )}
    >
      <div className="relative border-b border-[#e5e7eb] bg-white px-4 py-4 dark:border-[#333338] dark:bg-[#171717] sm:px-6 sm:py-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-[#111111] sm:text-lg dark:text-[#fafafa]">
              {toHeadingCase("Shopify store scanner")}
            </h2>
            <p className="mt-1 text-sm leading-5 text-[#6b7280] dark:text-[#a1a1aa]">
              {toHeadingCase(
                "Use the URL field in the banner above to queue a conversion checklist. Progress updates live, then open the full report.",
              )}
            </p>
          </div>
          <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-[#e5e7eb] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#111111] dark:border-[#3f3f46] dark:bg-[#141416] dark:text-[#e4e4e7]">
            <Globe className="h-3.5 w-3.5" {...lucideDefaults} />
            {toHeadingCase("~2–5 min typical")}
          </span>
        </div>
      </div>

      {prefilled && (
        <div className="flex flex-col gap-2 border-b border-[#e5e7eb] bg-[#f4f5f3] px-4 py-3 text-sm text-[#6b7280] dark:border-[#333338] dark:bg-[#141416] dark:text-[#a1a1aa] sm:flex-row sm:flex-wrap sm:items-center sm:gap-2 sm:px-6">
          <div className="flex min-w-0 items-start gap-2">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#111111] dark:text-[#e4e4e7]" {...lucideDefaults} />
            <span className="min-w-0 leading-5">
              {toHeadingCase(
                "URL pre-filled in the banner above — edit if needed, then start the scan.",
              )}
            </span>
          </div>
          <button
            type="button"
            className="self-start text-xs font-semibold text-[#111111] underline underline-offset-2 dark:text-[#fafafa] sm:ml-auto sm:self-center"
            onClick={() => setPrefilled(false)}
          >
            {toHeadingCase("Dismiss")}
          </button>
        </div>
      )}

      <div
        className={cn(
          "m-4 px-3.5 py-3.5 sm:m-6 sm:px-5 sm:py-4",
          scannerTheme.outlineInsetMuted,
        )}
      >
        <div className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#6b7280] dark:text-[#a1a1aa]" {...lucideDefaults} />
          <div className="min-w-0">
            <p className="text-[10px] font-semibold text-[#6b7280] dark:text-[#a1a1aa]">
              {toHeadingCase("Before you scan")}
            </p>
            <ul className={cn("mt-2 space-y-1.5 text-[13px] leading-5 sm:text-sm sm:leading-6", scannerTheme.body)}>
              {eligibility.map((line) => (
                <li key={line} className="break-words">
                  {toHeadingCase(line)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
