"use client";

import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";

const ROWS = [
  { feature: "Fabric weight", us: "220 GSM", them: "160 GSM", usWin: true },
  { feature: "Pre-shrunk", us: "Yes", them: "No", usWin: true },
  { feature: "Reinforced seams", us: "Yes", them: "No", usWin: true },
  { feature: "Return window", us: "30 days", them: "7 days", usWin: true },
] as const;

export function ComparisonBold() {
  return (
    <TemplateChrome
      code="comparison"
      title="Bold comparison table"
      blurb="Our product vs typical alternatives — honest rows."
    >
      <StoreFrame>
        <FakeNav />
        <div className="overflow-hidden bg-[#0f0f0f] px-3 py-5">
          <p className="px-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#c4f542]">
            Why us
          </p>
          <div className="mt-3 overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-[0_8px_32px_rgba(0,0,0,0.2)] dark:border-[#3f3f46] dark:bg-[#1c1c1f] dark:shadow-none">
            <div className="grid grid-cols-3 bg-[#eef6c4] px-2.5 py-2.5 text-[10px] font-bold text-[#0a0a0a] dark:bg-[#27272a] dark:text-[#fafafa]">
              <span>Feature</span>
              <span className="text-center">Ours</span>
              <span className="text-center text-[#6b7280] dark:text-[#a1a1aa]">Typical</span>
            </div>
            {ROWS.map((r) => (
              <div
                key={r.feature}
                className="grid grid-cols-3 border-t border-[#e5e7eb] px-2.5 py-2 text-[10px] dark:border-[#333338]"
              >
                <span className="text-[#6b7280] dark:text-[#d4d4d8]">{r.feature}</span>
                <span className="text-center font-semibold text-[#111111] dark:text-[#fafafa]">
                  <span className="text-[#84cc16] dark:text-[#c4f542]">✓ </span>
                  {r.us}
                </span>
                <span className="text-center text-[#6b7280] dark:text-[#a1a1aa]">{r.them}</span>
              </div>
            ))}
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function ComparisonMinimal() {
  return (
    <TemplateChrome
      code="comparison"
      title="Minimal compare list"
      blurb="Simple two-column text."
    >
      <StoreFrame>
        <FakeNav />
        <div className="space-y-0 bg-[#f4f5f3] px-4 py-5 dark:bg-[#141416]">
          {ROWS.map((r, i) => (
            <div
              key={r.feature}
              className={`flex items-center justify-between py-2.5 text-xs ${
                i > 0 ? "border-t border-[#e5e7eb] dark:border-[#333338]" : ""
              }`}
            >
              <span className="text-[#6b7280] dark:text-[#d4d4d8]">{r.feature}</span>
              <span className="text-right font-medium text-[#111111] dark:text-[#fafafa]">
                {r.us}{" "}
                <span className="font-normal text-[#6b7280] dark:text-[#a1a1aa]">
                  vs {r.them}
                </span>
              </span>
            </div>
          ))}
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function ComparisonLuxury() {
  return (
    <TemplateChrome
      code="comparison"
      title="Luxury difference sheet"
      blurb="Editorial compare — gold header."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#0a0a0a] px-4 py-6">
          <p className="text-center font-serif text-[11px] tracking-[0.24em] text-[#e0c88e]">
            THE DIFFERENCE
          </p>
          <div className="mt-5 space-y-3.5">
            {ROWS.map((r, i) => (
              <div
                key={r.feature}
                className={`pt-3 text-center ${i > 0 ? "border-t border-[#e8d5a3]/20" : ""}`}
              >
                <p className="text-[10px] uppercase tracking-wide text-white/40">
                  {r.feature}
                </p>
                <p className="mt-1.5 text-xs text-[#e8d5a3]">
                  {r.us}{" "}
                  <span className="text-white/25">·</span>{" "}
                  <span className="text-white/35">{r.them}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function ComparisonMobile() {
  return (
    <TemplateChrome
      code="comparison"
      title="Mobile stacked compare"
      blurb="Card per feature on phones."
    >
      <StoreFrame className="mx-auto max-w-[320px]">
        <div className="space-y-2 bg-[#f4f5f3] p-3 dark:bg-[#0a0a0a]">
          {ROWS.map((r) => (
            <div
              key={r.feature}
              className="rounded-xl border border-[#e5e7eb] bg-white px-3 py-2.5 shadow-sm dark:border-[#3f3f46] dark:bg-[#1c1c1f] dark:shadow-none"
            >
              <p className="text-[10px] font-medium uppercase tracking-wide text-[#6b7280] dark:text-[#a1a1aa]">
                {r.feature}
              </p>
              <p className="mt-1 text-xs font-semibold text-[#111111] dark:text-[#fafafa]">
                Us: {r.us}
              </p>
              <p className="text-[10px] text-[#6b7280] dark:text-[#a1a1aa]">
                Others: {r.them}
              </p>
            </div>
          ))}
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function ComparisonApp() {
  return (
    <TemplateChrome
      code="comparison"
      title="App vs cards"
      blurb="Side-by-side Ours / Typical pills."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#f4f5f3] p-4 dark:bg-[#141416]">
          <div className="overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white shadow-sm dark:border-[#3f3f46] dark:bg-[#1c1c1f] dark:shadow-none">
            <div className="grid grid-cols-2 bg-[#111] text-center text-[10px] font-bold">
              <span className="py-2.5 text-[#c4f542]">Ours</span>
              <span className="py-2.5 text-white/45">Typical</span>
            </div>
            {ROWS.map((r) => (
              <div
                key={r.feature}
                className="grid grid-cols-2 border-t border-[#e5e7eb] text-center text-[10px] dark:border-[#333338]"
              >
                <div className="bg-[#eef6c4]/50 px-2 py-2.5 dark:bg-[rgba(196,245,66,0.12)]">
                  <p className="text-[8px] text-[#6b7280] dark:text-[#a1a1aa]">{r.feature}</p>
                  <p className="mt-0.5 font-semibold text-[#111111] dark:text-[#fafafa]">
                    {r.us}
                  </p>
                </div>
                <div className="bg-[#f4f5f3] px-2 py-2.5 dark:bg-[#141416]">
                  <p className="text-[8px] text-[#6b7280] dark:text-[#a1a1aa]">{r.feature}</p>
                  <p className="text-[#6b7280] dark:text-[#d4d4d8]">{r.them}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}
