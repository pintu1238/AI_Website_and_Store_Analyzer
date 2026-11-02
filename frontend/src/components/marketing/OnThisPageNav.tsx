import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

export type OnThisPageItem = {
  id: string;
  label: string;
};

type OnThisPageNavProps = {
  items: readonly OnThisPageItem[];
  className?: string;
};

export function OnThisPageNav({ items, className }: OnThisPageNavProps) {
  return (
    <nav
      aria-label="On this page"
      className={cn(
        "on-this-page-nav min-w-0 w-full max-w-full lg:sticky lg:top-24 lg:w-auto lg:self-start",
        className,
      )}
    >
      <div
        className={cn(
          "w-full min-w-0 max-w-full rounded-[1.35rem] border px-4 py-4 sm:px-5",
          "border-[#e5e7eb] bg-[#f4f5f3]",
          "dark:border-[#3f3f46] dark:bg-[#1c1c1c]",
        )}
      >
        <p className="pl-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#52525b] dark:text-[#d4d4d8]">
          {toHeadingCase("On this page")}
        </p>

        <ul className="mt-3 grid w-full min-w-0 grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
          {items.map((item) => (
            <li key={item.id} className="min-w-0">
              <a href={`#${item.id}`} className="on-this-page-link">
                <span className="min-w-0 break-words">{toHeadingCase(item.label)}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
