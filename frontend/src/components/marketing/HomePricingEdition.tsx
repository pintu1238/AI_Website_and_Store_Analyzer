import { Check, Sparkles } from "lucide-react";

import { cardAccentLine } from "@/components/marketing/marketingCardStyles";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import { formatAuditNarrative } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const includeLeft = [
  "Comprehensive audits across all 6 diagnostic categories",
  "Full WCAG 2.1 accessibility and contrast compliance scans",
  "Direct shareable audit report links",
] as const;

const includeRight = [
  "Core Web Vitals (LCP, CLS, INP) and speed diagnostics",
  "AI-prioritized remediation plans with copyable next steps",
  "No credit card required, no artificial monthly quotas",
] as const;

const columns = [includeLeft, includeRight] as const;

export function HomePricingEdition() {
  return (
    <div
      className={cn(
        "home-surface group group/pricing relative mx-auto mt-8 flex max-w-[52rem] flex-col",
        "overflow-hidden rounded-[1.75rem] border border-[#e5e7eb] bg-white px-6 py-7 sm:px-10 sm:py-9",
        "transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        "hover:-translate-y-2 hover:border-[#d4d8cc] hover:shadow-[0_28px_56px_rgba(17,17,17,0.1)]",
        "dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)]",
        "dark:hover:border-[rgba(196,245,66,0.35)] dark:hover:shadow-[0_24px_48px_rgba(0,0,0,0.5)]",
      )}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-md rounded-xl p-3 ring-1 ring-inset ring-transparent transition-[ring-color] duration-500 group-hover/pricing:ring-[rgba(196,245,66,0.35)] dark:group-hover/pricing:ring-[rgba(196,245,66,0.4)]">
          <h3 className="text-[1.35rem] font-semibold tracking-tight text-[#111111] transition-colors duration-300 group-hover/pricing:text-[#0a0a0a] dark:text-[#fafafa] dark:group-hover/pricing:text-white">
            {formatAuditNarrative("Community & Developer Edition")}
          </h3>
          <p className="mt-2 text-sm leading-6 text-[#6b7280] transition-colors duration-300 dark:text-[#d4d4d8] dark:group-hover/pricing:text-[#e4e4e7]">
            {formatAuditNarrative(
              "Full diagnostic capabilities for web developers, designers, and site owners.",
            )}
          </p>
        </div>
        <p className="flex shrink-0 items-baseline gap-2 text-[#111111] dark:text-[#fafafa]">
          <span className="text-5xl font-semibold tracking-tight transition-transform duration-500 group-hover/pricing:scale-[1.03]">
            $0
          </span>
          <span className="text-sm font-medium text-[#6b7280] dark:text-[#d4d4d8]">
            {formatAuditNarrative("forever free")}
          </span>
        </p>
      </div>

      <div className="mt-7 border-t border-[#e5e7eb] pt-7 transition-colors duration-500 group-hover/pricing:border-[rgba(196,245,66,0.2)] dark:border-[#3f3f46]">
        <p className="text-[11px] font-semibold tracking-[0.12em] text-[#6b7280] dark:text-[#e4e4e7]">
          {formatAuditNarrative("What Is Included in V1")}
        </p>
        <div className="mt-5 grid gap-x-12 gap-y-3 sm:grid-cols-2">
          {columns.map((column) => (
            <ul key={column[0]} className="space-y-2">
              {column.map((item) => (
                <li
                  key={item}
                  className={cn(
                    "group/row flex gap-2.5 rounded-xl border border-transparent px-2 py-2 text-[14px] leading-6",
                    "text-[#111111] transition-all duration-300",
                    "hover:border-[rgba(196,245,66,0.45)] hover:bg-white hover:shadow-[inset_4px_0_0_0_#c4f542]",
                    "dark:text-[#f4f4f5] dark:hover:border-[rgba(196,245,66,0.5)] dark:hover:bg-[#0a0a0a]",
                  )}
                >
                  <span
                    className="mt-[3px] inline-flex text-[#111111] transition-transform duration-300 group-hover/row:scale-110 dark:text-[#c4f542]"
                    aria-hidden
                  >
                    <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden />
                  </span>
                  <span className="transition-colors duration-300 group-hover/row:text-[#0a0a0a] dark:group-hover/row:text-[#fafafa]">
                    {formatAuditNarrative(item)}
                  </span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <div className="mt-9 flex flex-col gap-3 transition-transform duration-500 sm:flex-row sm:items-center group-hover/pricing:translate-y-[-1px]">
        <Button href="#analyze" size="lg" className="gap-2 px-6 sm:min-w-[16rem]">
          <Sparkles className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden />
          Analyze Website Free →
        </Button>
        <Button href={ROUTES.signup} variant="secondary" size="lg" className="bg-white px-6 sm:min-w-[12rem]">
          Create Free Account
        </Button>
      </div>

      <div className={cn(cardAccentLine, "mt-6 shrink-0")} aria-hidden />
    </div>
  );
}