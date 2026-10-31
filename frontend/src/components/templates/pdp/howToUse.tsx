"use client";

import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";

const STEPS = [
  { n: "1", t: "Unbox", d: "Remove seals and inspect" },
  { n: "2", t: "Prep", d: "Wash once before first wear" },
  { n: "3", t: "Style", d: "Pair with denim or layers" },
  { n: "4", t: "Care", d: "Cold wash, hang dry" },
] as const;

export function HowToUseBold() {
  return (
    <TemplateChrome
      code="how_to_use"
      title="Bold how-to steps"
      blurb="3–5 illustrated steps mid/lower PDP."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#0f0f0f] px-4 py-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--lime)]">
            How to use
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {STEPS.map((s) => (
              <div
                key={s.n}
                className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5"
              >
                <div className="flex aspect-square items-center justify-center rounded-lg bg-gradient-to-br from-white/15 to-white/5 text-xl font-bold tabular-nums text-[var(--lime)]">
                  {s.n}
                </div>
                <p className="mt-2 text-[11px] font-semibold text-white">{s.t}</p>
                <p className="text-[9px] leading-snug text-white/50">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function HowToUseMinimal() {
  return (
    <TemplateChrome
      code="how_to_use"
      title="Minimal numbered steps"
      blurb="Text-first steps — light chrome."
    >
      <StoreFrame>
        <FakeNav />
        <ol className="space-y-4 bg-[var(--surface)] px-4 py-6">
          {STEPS.map((s) => (
            <li key={s.n} className="flex gap-3.5 text-xs">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#111] text-[10px] font-bold text-white">
                {s.n}
              </span>
              <span className="pt-0.5">
                <span className="font-semibold text-[#111]">{s.t}</span>
                <span className="text-[var(--muted)]"> — {s.d}</span>
              </span>
            </li>
          ))}
        </ol>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function HowToUseLuxury() {
  return (
    <TemplateChrome
      code="how_to_use"
      title="Luxury ritual steps"
      blurb="Ritual framing — serif titles."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#f9f7f2] px-4 py-7">
          <p className="text-center font-serif text-[11px] tracking-[0.22em] text-[#7a6a3a]">
            THE RITUAL
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-4">
            {STEPS.map((s) => (
              <div key={s.n} className="text-center">
                <p className="font-serif text-3xl tabular-nums text-[#c4a03d]">{s.n}</p>
                <div className="mx-auto mt-2 h-px w-8 bg-[#e8d5a3]/50" />
                <p className="mt-2 text-xs font-medium text-[#111]">{s.t}</p>
                <p className="mt-1 text-[10px] leading-relaxed text-[var(--muted)]">
                  {s.d}
                </p>
              </div>
            ))}
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function HowToUseMobile() {
  return (
    <TemplateChrome
      code="how_to_use"
      title="Mobile 2×2 steps"
      blurb="Four step cards in a 2×2 phone grid."
    >
      <StoreFrame className="mx-auto max-w-[320px]">
        <div className="grid grid-cols-2 gap-2 p-3">
          {STEPS.map((s) => (
            <div
              key={s.n}
              className="rounded-xl border border-[var(--border)] bg-white p-2.5 shadow-sm"
            >
              <p className="text-lg font-bold tabular-nums text-[var(--lime-deep)]">
                {s.n}
              </p>
              <p className="text-[11px] font-semibold text-[#111]">{s.t}</p>
              <p className="mt-0.5 text-[9px] leading-snug text-[var(--muted)]">
                {s.d}
              </p>
            </div>
          ))}
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function HowToUseApp() {
  return (
    <TemplateChrome
      code="how_to_use"
      title="App step timeline"
      blurb="Vertical timeline with lime nodes."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[var(--surface)] p-4">
          <div className="rounded-2xl border border-[var(--border)] bg-white p-4 shadow-sm">
            {STEPS.map((s, i) => (
              <div key={s.n} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#111] text-[10px] font-bold text-[var(--lime)] shadow-sm">
                    {s.n}
                  </span>
                  {i < STEPS.length - 1 ? (
                    <span className="my-1 min-h-[20px] w-px flex-1 bg-gradient-to-b from-[var(--border)] to-transparent" />
                  ) : null}
                </div>
                <div className="pb-4">
                  <p className="text-xs font-semibold text-[#111]">{s.t}</p>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-[var(--muted)]">
                    {s.d}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}