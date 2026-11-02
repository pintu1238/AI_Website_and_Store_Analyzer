import { ChevronDown } from "lucide-react";

import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

type FaqItem = {
  question: string;
  answer: string;
};

export function FaqAccordion({
  items,
  id,
  className,
}: {
  items: FaqItem[];
  id?: string;
  className?: string;
}) {
  return (
    <div
      id={id}
      className={cn(
        "divide-y divide-[#e5e7eb] overflow-hidden rounded-3xl border border-[#e5e7eb] bg-white",
        className,
      )}
    >
      {items.map((item) => (
        <details key={item.question} className="faq-details group px-5 py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-semibold text-[#111111]">
            {toHeadingCase(item.question)}
            <ChevronDown className="faq-chevron h-4 w-4 shrink-0 text-[#6b7280]" strokeWidth={2} aria-hidden />
          </summary>
          <p className="faq-answer mt-3 text-sm leading-6 text-[#6b7280]">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}