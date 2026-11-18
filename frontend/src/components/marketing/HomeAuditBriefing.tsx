import { formatAuditNarrative } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const findings = [
  {
    index: "01",
    name: "Search",
    score: "72",
    note: "Four pages still ship without a meta description.",
  },
  {
    index: "02",
    name: "Performance",
    score: "85",
    note: "Images are missing width and height, so the layout shifts.",
  },
  {
    index: "03",
    name: "Accessibility",
    score: "58",
    note: "Navigation links fall short of a readable contrast.",
  },
  {
    index: "04",
    name: "UI / UX",
    score: "91",
    note: "The mobile viewport is set. The rest of the page can follow it.",
  },
] as const;

export function HomeAuditBriefing() {
  return (
    <div className="mx-auto mt-12 max-w-5xl">
      <article
        className={cn(
          "home-surface group/brief overflow-hidden rounded-[1.75rem] border border-[#e5e7eb] bg-white",
          "shadow-[0_24px_60px_rgba(17,17,17,0.06)] transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          "hover:-translate-y-2 hover:border-[#d4d8cc] hover:shadow-[0_28px_64px_rgba(17,17,17,0.1)]",
          "dark:border-[#333338] dark:shadow-[0_24px_60px_rgba(0,0,0,0.45)]",
          "dark:hover:border-[rgba(196,245,66,0.28)] dark:hover:shadow-[0_28px_64px_rgba(0,0,0,0.55)]",
        )}
      >
        <div className="grid lg:grid-cols-[17.5rem_1fr]">
          <aside className="flex flex-col justify-between gap-8 border-b border-[#e5e7eb] px-6 py-8 transition-colors duration-500 group-hover/brief:border-[#d4d8cc] sm:px-8 dark:border-[#333338] dark:group-hover/brief:border-[rgba(196,245,66,0.18)] lg:border-b-0 lg:border-r">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.12em] text-[#6b7280] dark:text-[#a1a1aa]">
                {formatAuditNarrative("Sample Briefing")}
              </p>
              <p className="mt-2 text-sm font-medium text-[#111111] transition-colors duration-300 group-hover/brief:text-[#0a0a0a] dark:text-[#fafafa] dark:group-hover/brief:text-white">
                example-store.com
              </p>
            </div>
            <div>
              <p className="text-[4.5rem] font-semibold leading-none tracking-[-0.05em] text-[#111111] transition-[transform,color] duration-500 group-hover/brief:scale-[1.02] sm:text-[5.25rem] dark:text-[#fafafa]">
                76
              </p>
              <p className="mt-3 text-sm text-[#6b7280] dark:text-[#d4d4d8]">
                {formatAuditNarrative("Overall Health")}
              </p>
              <div
                className="mt-5 h-px w-14 bg-[#c4f542] transition-[width] duration-700 ease-out group-hover/brief:w-24"
                aria-hidden
              />
            </div>
            <p className="max-w-[16rem] text-sm leading-6 text-[#6b7280] dark:text-[#d4d4d8]">
              {formatAuditNarrative("One mark for the store, then the four findings worth a team’s time.")}
            </p>
          </aside>

          <ol className="divide-y divide-[#e5e7eb] py-2 dark:divide-[#333338] sm:py-3">
            {findings.map((item) => (
              <li key={item.index} className="px-2 py-1 sm:px-3">
                <div
                  className={cn(
                    "group/row grid grid-cols-[2rem_minmax(0,1fr)_auto] items-start gap-x-3 rounded-xl border border-transparent",
                    "bg-transparent px-4 py-4 transition-all duration-300 sm:gap-x-5 sm:px-5 sm:py-5",
                    "hover:-translate-x-0.5 hover:border-[rgba(196,245,66,0.45)] hover:bg-white hover:shadow-[inset_4px_0_0_0_#c4f542]",
                    "dark:hover:border-[rgba(196,245,66,0.5)] dark:hover:bg-[#0a0a0a]",
                  )}
                >
                  <span className="pt-0.5 text-[11px] font-semibold tracking-[0.12em] text-[#6b7280] transition-colors group-hover/row:text-[#c4f542] dark:text-[#a1a1aa]">
                    {item.index}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold tracking-wide text-[#111111] transition-colors group-hover/row:text-[#0a0a0a] dark:text-[#fafafa]">
                      {formatAuditNarrative(item.name)}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-[#6b7280] transition-colors group-hover/row:text-[#111111] dark:text-[#d4d4d8] dark:group-hover/row:text-[#e4e4e7]">
                      {formatAuditNarrative(item.note)}
                    </p>
                  </div>
                  <span className="text-2xl font-semibold tabular-nums tracking-tight text-[#111111] transition-[transform,color] duration-300 group-hover/row:scale-105 group-hover/row:text-[#3f6212] sm:text-3xl dark:text-[#fafafa] dark:group-hover/row:text-[#c4f542]">
                    {item.score}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </article>
    </div>
  );
}