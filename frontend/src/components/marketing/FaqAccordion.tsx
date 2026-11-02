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
        "divide-y divide-[#e5e7eb] overflow-hidden rounded-[10px] border border-[#e5e7eb] bg-white",
        "dark:divide-[#333338] dark:border-[#333338] dark:bg-[#18181b]",
        className,
      )}
    >
      {items.map((item) => (
        <details
          key={item.question}
          className="faq-details group px-5 py-4 transition-colors open:bg-[#fafaf9] dark:open:bg-[#141416]"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
            {toHeadingCase(item.question)}
            <ChevronDown
              className="faq-chevron h-4 w-4 shrink-0 text-[#6b7280] dark:text-[#a1a1aa]"
              strokeWidth={2}
              aria-hidden
            />
          </summary>
          <p className="faq-answer mt-3 text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]">
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  );
}