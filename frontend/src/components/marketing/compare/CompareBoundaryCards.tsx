import { formatAuditNarrative } from "@/lib/headingCase";
import { cardAccentLine } from "@/components/marketing/marketingCardStyles";
import { cn } from "@/lib/utils";

const BOUNDARIES = [
  {
    title: "Google Lighthouse",
    body: "A lab pass inside Chrome for performance, accessibility, and best practices on one page. It does not rank search visibility, UX friction, or cross-pillar priorities the way a full audit does.",
  },
  {
    title: "PageSpeed Insights",
    body: "Core Web Vitals and field speed for a URL. Use it when the question is load time — not whether metadata, structure, and usability are aligned for discovery and conversion.",
  },
  {
    title: "WebAIM WAVE",
    body: "A visual pass for contrast, labels, and structure. Keep it for accessibility review, then pair it with a multi-pillar scan when the rest of the site still needs a scored brief.",
  },
] as const;

export function CompareBoundaryCards() {
  return (
    <div className="mt-10 grid gap-4 lg:grid-cols-3">
      {BOUNDARIES.map((item) => (
        <article
          key={item.title}
          className={cn(
            "group relative flex h-full flex-col overflow-hidden rounded-[1.35rem] border border-[rgba(196,245,66,0.35)] bg-white p-6",
            "shadow-[0_12px_32px_rgba(17,17,17,0.05)] transition-[transform,border-color,box-shadow,background-color] duration-500",
            "hover:-translate-y-2 hover:border-[rgba(196,245,66,0.65)] hover:shadow-[0_22px_48px_rgba(17,17,17,0.08)]",
            "dark:border-[rgba(196,245,66,0.3)] dark:bg-[#141416] dark:hover:border-[rgba(196,245,66,0.5)] dark:hover:bg-[#1c1c1f]",
            "before:pointer-events-none before:absolute before:bottom-0 before:left-0 before:top-0 before:w-1 before:origin-left before:scale-x-0 before:bg-[#c4f542] before:transition-transform before:duration-500 group-hover:before:scale-x-100",
          )}
        >
          <h3 className="text-lg font-semibold text-[#111111] transition-colors duration-300 group-hover:text-[#0a0a0a] dark:text-[#fafafa] dark:group-hover:text-white">
            {formatAuditNarrative(item.title)}
          </h3>
          <p className="mt-3 flex-1 text-sm leading-7 text-[#6b7280] dark:text-[#d4d4d8]">{item.body}</p>
          <div className={cn(cardAccentLine, "relative shrink-0")} aria-hidden />
        </article>
      ))}
    </div>
  );
}