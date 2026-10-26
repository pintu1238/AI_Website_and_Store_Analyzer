import { ChevronDown } from "lucide-react";

type FaqItem = {
  question: string;
  answer: string;
};

export function FaqAccordion({ items, id }: { items: FaqItem[]; id?: string }) {
  return (
    <div
      id={id}
      className="divide-y divide-[#1b211814] overflow-hidden rounded-3xl border border-[#1b211814] bg-white"
    >
      {items.map((item) => (
        <details key={item.question} className="faq-details group px-5 py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-semibold text-[#1b2118]">
            {item.question}
            <ChevronDown className="faq-chevron h-4 w-4 shrink-0 text-[#687064]" strokeWidth={2} aria-hidden />
          </summary>
          <p className="faq-answer mt-3 text-sm leading-6 text-[#687064]">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}