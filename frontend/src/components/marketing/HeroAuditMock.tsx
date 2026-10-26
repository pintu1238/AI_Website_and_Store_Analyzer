export function HeroAuditMock() {
  const rows = [
    { label: "SEO Score", value: 72, tone: "bg-[#505b3b]" },
    { label: "Performance", value: 85, tone: "bg-[#505b3b]" },
    { label: "Accessibility", value: 58, tone: "bg-[#d97706]" },
    { label: "UI/UX", value: 91, tone: "bg-[#505b3b]" },
  ];

  const issues = [
    { title: "Missing meta description on 4 pages", tag: "SEO" },
    { title: "Images missing width/height attributes", tag: "Performance" },
    { title: "Low contrast ratio on navigation links", tag: "Accessibility" },
    { title: "Mobile viewport correctly configured", tag: "UI/UX" },
  ];

  return (
    <div className="relative mx-auto mt-16 max-w-3xl [perspective:1200px]">
      <div className="pointer-events-none absolute -left-10 top-8 h-40 w-40 rounded-full bg-[#505b3b] blur-3xl" />
      <div className="pointer-events-none absolute -right-8 bottom-4 h-44 w-44 rounded-full bg-[#505b3b]/15 blur-3xl" />

      <div
        className="animate-float relative overflow-hidden rounded-[1.6rem] border border-[#1b211814] bg-white p-5 shadow-[0_40px_80px_rgba(27,33,24,0.12)] sm:p-6"
        style={{ transform: "rotateX(8deg)" }}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#687064]">
              Sample report
            </p>
            <p className="mt-1 text-sm font-semibold text-[#1b2118]">example-store.com</p>
          </div>
          <span className="rounded-full bg-[#505b3b] px-3 py-1 text-xs font-semibold text-[#f7f9f4]">
            Overall health 76/100
          </span>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-[140px_1fr]">
          <div className="flex flex-col items-center justify-center rounded-2xl bg-[#f7f9f4] p-4">
            <div className="relative h-24 w-24">
              <svg viewBox="0 0 96 96" className="-rotate-90">
                <circle cx="48" cy="48" r="38" fill="none" stroke="#eef2e6" strokeWidth="10" />
                <circle
                  cx="48"
                  cy="48"
                  r="38"
                  fill="none"
                  stroke="#505b3b"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray="181 239"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-xl font-semibold text-[#1b2118]">
                76
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {rows.map((row) => (
              <div key={row.label}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-[#687064]">{row.label}</span>
                  <span className="font-medium tabular-nums text-[#1b2118]">{row.value}/100</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#f7f9f4]">
                  <div className={`h-full rounded-full ${row.tone}`} style={{ width: `${row.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 rounded-2xl bg-[#f7f9f4] p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#687064]">Top issues found</p>
          <ul className="mt-3 space-y-2">
            {issues.map((issue) => (
              <li key={issue.title} className="flex items-center justify-between gap-3 text-sm">
                <span className="text-[#1b2118]">{issue.title}</span>
                <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-[#1b2118]">
                  {issue.tag}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
