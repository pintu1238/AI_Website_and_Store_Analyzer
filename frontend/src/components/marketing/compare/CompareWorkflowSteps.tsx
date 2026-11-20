import { ClipboardCheck, Link2, RefreshCw } from "lucide-react";

import { cardAccentLine } from "@/components/marketing/marketingCardStyles";
import { formatAuditNarrative } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const steps = [
  {
    step: "01",
    title: "Run the tool you already trust",
    body: "Lighthouse, PageSpeed, or WAVE — keep the depth where it belongs.",
    Icon: ClipboardCheck,
  },
  {
    step: "02",
    title: "Audit the same public URL",
    body: "Paste the live site into the workspace for multi-pillar scores and ranked fixes.",
    Icon: Link2,
  },
  {
    step: "03",
    title: "Ship, then rescan",
    body: "History shows what moved after deploy — no re-exporting four tabs.",
    Icon: RefreshCw,
  },
] as const;

export function CompareWorkflowSteps() {
  return (
    <div className="mt-12">
      <p className="text-center text-xs font-semibold uppercase tracking-[0.16em] text-[#6b7280] dark:text-[#a1a1aa]">
        {formatAuditNarrative("Recommended workflow")}
      </p>
      <ol className="mt-6 grid list-none gap-4 p-0 md:grid-cols-3">
        {steps.map((item) => (
          <li
            key={item.step}
            className={cn(
              "group relative flex flex-col overflow-hidden rounded-[1.35rem] border border-[#e5e7eb] bg-white p-5",
              "transition-[transform,border-color,box-shadow,background-color] duration-500",
              "hover:-translate-y-1 hover:border-[rgba(196,245,66,0.45)] hover:shadow-[0_16px_36px_rgba(17,17,17,0.06)]",
              "dark:border-[#333338] dark:bg-[#141416] dark:hover:border-[rgba(196,245,66,0.35)] dark:hover:bg-[#1c1c1f]",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="icon-chip inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#c4f542] text-[#0a0a0a] transition-transform duration-300 group-hover:scale-105">
                <item.Icon className="h-5 w-5" strokeWidth={2} aria-hidden />
              </span>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6b7280] dark:text-[#a1a1aa]">
                Step {item.step}
              </span>
            </div>
            <h3 className="mt-4 font-semibold text-[#111111] dark:text-[#fafafa]">
              {formatAuditNarrative(item.title)}
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]">{item.body}</p>
            <div className="mt-auto shrink-0 pt-5">
              <div className={cn(cardAccentLine, "!mt-0")} aria-hidden />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}