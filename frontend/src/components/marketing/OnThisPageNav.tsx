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
      className={cn("min-w-0 w-full max-w-full lg:sticky lg:top-24 lg:w-auto lg:self-start", className)}
    >
      <div className="w-full min-w-0 max-w-full rounded-[1.35rem] border border-[#e5e7eb] bg-gradient-to-br from-[#eef6c4]/40 via-[#f4f5f3] to-white p-4 shadow-[0_14px_36px_rgba(17,17,17,0.06)] lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b7280]">
          On this page
        </p>

        <ul className="mt-3 grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 lg:block lg:space-y-1 lg:gap-0">
          {items.map((item) => (
            <li key={item.id} className="min-w-0">
              <a
                href={`#${item.id}`}
                className={cn(
                  "cookie-toc-link flex w-full min-w-0 items-center rounded-xl border border-[#e5e7eb] bg-white/90 px-3.5 py-2.5 text-left text-sm font-semibold leading-snug text-[#111111] shadow-[0_1px_0_rgba(17,17,17,0.04)]",
                  "active:bg-white",
                  "hover:border-[#c4f542]/55 hover:bg-white",
                  "lg:inline-flex lg:w-auto lg:rounded-md lg:border-0 lg:bg-transparent lg:px-0 lg:py-1.5 lg:text-sm lg:font-normal lg:text-[#6b7280] lg:shadow-none lg:hover:border-transparent",
                  "lg:hover:bg-transparent lg:hover:text-[#111111]",
                )}
              >
                <span className="min-w-0 break-words">{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}