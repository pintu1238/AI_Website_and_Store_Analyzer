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
          <p className="px-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--lime)]">
            Why us
          </p>
          <div className="mt-3 overflow-hidden rounded-xl border border-white/10 bg-white shadow-[0_8px_32px_rgba(0,0,0,0.2)]">
            <div className="grid grid-cols-3 bg-[var(--lime-muted)] px-2.5 py-2.5 text-[10px] font-bold text-[#111]">
              <span>Feature</span>
              <span className="text-center">Ours</span>
              <span className="text-center text-[var(--muted)]">Typical</span>
            </div>
            {ROWS.map((r) => (
              <div
                key={r.feature}
                className="grid grid-cols-3 border-t border-[var(--border)] px-2.5 py-2 text-[10px]"
              >
                <span className="text-[var(--muted)]">{r.feature}</span>
                <span className="text-center font-semibold text-[#111]">
                  <span className="text-[var(--lime-deep)]">✓ </span>
                  {r.us}
                </span>
                <span className="text-center text-[var(--muted)]">{r.them}</span>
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
        <div className="space-y-0 bg-[var(--surface)] px-4 py-5">
          {ROWS.map((r, i) => (
            <div
              key={r.feature}
              className={`flex items-center justify-between py-2.5 text-xs ${
                i > 0 ? "border-t border-[var(--border)]" : ""
              }`}
            >
              <span className="text-[var(--muted)]">{r.feature}</span>
              <span className="text-right font-medium text-[#111]">
                {r.us}{" "}
                <span className="font-normal text-[var(--muted)]">vs {r.them}</span>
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
        <div className="space-y-2 p-3">
          {ROWS.map((r) => (
            <div
              key={r.feature}
              className="rounded-xl border border-[var(--border)] bg-white px-3 py-2.5 shadow-sm"
            >
              <p className="text-[10px] font-medium uppercase tracking-wide text-[var(--muted)]">
                {r.feature}
              </p>
              <p className="mt-1 text-xs font-semibold text-[#111]">Us: {r.us}</p>
              <p className="text-[10px] text-[var(--muted)]">Others: {r.them}</p>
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
        <div className="bg-[var(--surface)] p-4">
          <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-sm">
            <div className="grid grid-cols-2 bg-[#111] text-center text-[10px] font-bold">
              <span className="py-2.5 text-[var(--lime)]">Ours</span>
              <span className="py-2.5 text-white/45">Typical</span>
            </div>
            {ROWS.map((r) => (
              <div
                key={r.feature}
                className="grid grid-cols-2 border-t border-[var(--border)] text-center text-[10px]"
              >
                <div className="bg-[var(--lime-muted)]/30 px-2 py-2.5">
                  <p className="text-[8px] text-[var(--muted)]">{r.feature}</p>
                  <p className="mt-0.5 font-semibold text-[#111]">{r.us}</p>
                </div>
                <div className="bg-[var(--surface)] px-2 py-2.5">
                  <p className="text-[8px] text-[var(--muted)]">{r.feature}</p>
                  <p className="text-[var(--muted)]">{r.them}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}