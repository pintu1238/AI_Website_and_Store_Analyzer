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
  richHover,
}: {
  items: FaqItem[];
  id?: string;
  className?: string;
  /** Scanner-style row hovers without affecting marketing tool pages. */
  richHover?: boolean;
}) {
  return (
    <div
      id={id}
      className={cn(
        "divide-y divide-[#e5e7eb] overflow-hidden rounded-[10px] border border-[#e5e7eb] bg-white",
        "dark:divide-[#333338] dark:border-[#333338] dark:bg-[#171717]",
        richHover &&
          cn(
            "group/faq-list relative transition-all duration-300",
            "hover:border-[#c4f542]/30",
            "hover:shadow-[inset_0_1px_0_rgba(196,245,66,0.2),0_12px_32px_rgba(17,17,17,0.07),0_0_40px_rgba(196,245,66,0.06)]",
            "dark:hover:border-[rgba(196,245,66,0.28)]",
            "dark:hover:shadow-[inset_0_1px_0_rgba(196,245,66,0.12),0_14px_36px_rgba(0,0,0,0.4),0_0_48px_rgba(196,245,66,0.05)]",
          ),
        className,
      )}
    >
      {items.map((item) => (
        <details
          key={item.question}
          className={cn(
            "faq-details group/faq-item px-5 py-4 transition-all duration-300",
            "open:bg-[#fafaf9] dark:open:bg-[#141416]",
            richHover &&
              cn(
                "relative overflow-hidden",
                "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-px",
                "before:bg-gradient-to-r before:from-transparent before:via-[#c4f542]/60 before:to-transparent",
                "before:opacity-0 before:transition-opacity before:duration-300",
                "after:pointer-events-none after:absolute after:right-4 after:top-4 after:h-16 after:w-16",
                "after:rounded-full after:bg-[#c4f542]/0 after:blur-2xl after:transition-all after:duration-500",
                "hover:-translate-y-0.5 hover:bg-[#fcfef6]",
                "hover:shadow-[inset_3px_0_0_#c4f542,0_8px_24px_rgba(196,245,66,0.08)]",
                "hover:before:opacity-100 hover:after:bg-[#c4f542]/15",
                "open:shadow-[inset_3px_0_0_#c4f542]",
                "dark:hover:bg-[#1a1c1a] dark:hover:shadow-[inset_3px_0_0_rgba(196,245,66,0.55),0_10px_28px_rgba(196,245,66,0.06)]",
                "open:hover:bg-[#f5fae8] dark:open:bg-[#1f2218] dark:open:hover:bg-[#222818]",
              ),
          )}
        >
          <summary
            className={cn(
              "flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-semibold text-[#111111] transition-[color,transform] duration-300 dark:text-[#fafafa]",
              richHover &&
                "rounded-md py-0.5 group-hover/faq-item:text-[#3f6212] dark:group-hover/faq-item:text-[#e8ff9a]",
            )}
          >
            <span
              className={cn(
                "flex min-w-0 flex-1 items-start gap-2.5",
                richHover && "transition-transform duration-300 group-hover/faq-item:translate-x-0.5",
              )}
            >
              {richHover ? (
                <span
                  className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#637a1c]/50 shadow-none transition-all duration-300 group-hover/faq-item:scale-[1.35] group-hover/faq-item:bg-[#c4f542] group-hover/faq-item:shadow-[0_0_10px_rgba(196,245,66,0.65)] dark:bg-[#a1a1aa]/40"
                  aria-hidden
                />
              ) : null}
              <span className="min-w-0 transition-colors duration-300 group-hover/faq-item:text-inherit">
                {toHeadingCase(item.question)}
              </span>
            </span>
            <span
              className={cn(
                richHover &&
                  cn(
                    "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-transparent",
                    "transition-all duration-300",
                    "group-hover/faq-item:border-[#c4f542]/40 group-hover/faq-item:bg-[#eef6c4]/90",
                    "group-hover/faq-item:shadow-[0_4px_14px_rgba(196,245,66,0.25)]",
                    "dark:group-hover/faq-item:bg-[#2a3218]",
                  ),
              )}
            >
              <ChevronDown
                className={cn(
                  "faq-chevron h-4 w-4 shrink-0 text-[#6b7280] transition-[transform,color,filter] duration-300 dark:text-[#a1a1aa]",
                  richHover &&
                    cn(
                      "group-hover/faq-item:scale-110 group-hover/faq-item:text-[#3f6212]",
                      "group-hover/faq-item:drop-shadow-[0_0_6px_rgba(196,245,66,0.5)]",
                      "dark:group-hover/faq-item:text-[#c4f542]",
                    ),
                )}
                strokeWidth={2}
                aria-hidden
              />
            </span>
          </summary>
          <p
            className={cn(
              "faq-answer mt-3 text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]",
              richHover &&
                cn(
                  "rounded-lg border border-transparent px-3 py-2 transition-all duration-300",
                  "group-hover/faq-item:border-[#c4f542]/15 group-hover/faq-item:bg-white/60",
                  "group-hover/faq-item:text-[#374151]",
                  "hover:border-[#c4f542]/30 hover:bg-[#eef6c4]/40 hover:text-[#111111]",
                  "dark:group-hover/faq-item:bg-[#141416]/80 dark:group-hover/faq-item:text-[#e4e4e7]",
                  "dark:hover:bg-[#2a3218]/55 dark:hover:text-[#fafafa]",
                ),
            )}
          >
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  );
}