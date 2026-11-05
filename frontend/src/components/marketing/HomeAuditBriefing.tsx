import { toHeadingCase } from "@/lib/headingCase";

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
      <article className="home-surface overflow-hidden rounded-[1.75rem] border border-[#e5e7eb] bg-white shadow-[0_24px_60px_rgba(17,17,17,0.06)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
        <div className="grid lg:grid-cols-[17.5rem_1fr]">
          <aside className="flex flex-col justify-between gap-8 border-b border-[#e5e7eb] px-6 py-8 sm:px-8 lg:border-b-0 lg:border-r">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6b7280]">
                {toHeadingCase("Sample briefing")}
              </p>
              <p className="mt-2 text-sm font-medium text-[#111111]">example-store.com</p>
            </div>
            <div>
              <p className="text-[4.5rem] font-semibold leading-none tracking-[-0.05em] text-[#111111] sm:text-[5.25rem]">
                76
              </p>
              <p className="mt-3 text-sm text-[#6b7280]">{toHeadingCase("Overall health")}</p>
              <div className="mt-5 h-px w-14 bg-[#c4f542]" aria-hidden />
            </div>
            <p className="max-w-[16rem] text-sm leading-6 text-[#6b7280]">
              One mark for the store, then the four findings worth a team’s time.
            </p>
          </aside>

          <ol>
            {findings.map((item) => (
              <li
                key={item.index}
                className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-start gap-x-3 border-b border-[#e5e7eb] px-6 py-5 last:border-b-0 sm:gap-x-5 sm:px-8 sm:py-6"
              >
                <span className="pt-0.5 text-[11px] font-semibold tracking-[0.16em] text-[#6b7280]">
                  {item.index}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold tracking-wide text-[#111111]">
                    {toHeadingCase(item.name)}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-[#6b7280]">{item.note}</p>
                </div>
                <span className="text-2xl font-semibold tabular-nums tracking-tight text-[#111111] sm:text-3xl">
                  {item.score}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </article>
    </div>
  );
}
