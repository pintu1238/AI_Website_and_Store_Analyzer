"use client";

import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";
import { cn } from "@/lib/utils";

function Stars({ n = 5, className }: { n?: number; className?: string }) {
  return (
    <span
      className={cn("text-[11px] tracking-[-0.02em] text-[#f59e0b]", className)}
      aria-hidden
    >
      {"★".repeat(n)}
      <span className="text-[#3f3f46]">{"★".repeat(5 - n)}</span>
    </span>
  );
}

const DISTRIBUTION = [
  { stars: 5, pct: 78 },
  { stars: 4, pct: 14 },
  { stars: 3, pct: 4 },
  { stars: 2, pct: 2 },
  { stars: 1, pct: 2 },
] as const;

export function ReviewsSectionBold() {
  return (
    <TemplateChrome
      code="reviews_section"
      title="Bold reviews block"
      blurb="PDP dedicated reviews — score ring, breakdown, verified quote."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#0f0f0f] px-4 py-6 text-white">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-16 w-16 flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
                <p className="text-2xl font-bold tabular-nums leading-none">4.9</p>
                <Stars className="mt-1 scale-90" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-white/90">
                  Excellent
                </p>
                <p className="mt-0.5 text-[10px] text-white/45">
                  128 verified reviews
                </p>
              </div>
            </div>
            <div className="w-44 space-y-1.5">
              {DISTRIBUTION.map(({ stars, pct }) => (
                <div
                  key={stars}
                  className="flex items-center gap-2 text-[9px] text-white/50"
                >
                  <span className="w-3 tabular-nums">{stars}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-[var(--lime)]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-7 text-right tabular-nums text-white/35">
                    {pct}%
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-5 rounded-xl border border-white/8 bg-white/[0.03] px-3.5 py-3">
            <p className="text-xs leading-relaxed text-white/85">
              “Soft, true to size, and washed well.”
            </p>
            <p className="mt-2 flex items-center gap-2 text-[10px]">
              <span className="rounded-full bg-[var(--lime)]/15 px-2 py-0.5 font-bold text-[var(--lime)]">
                Verified buyer
              </span>
              <span className="text-white/35">· M size · 2w ago</span>
            </p>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function ReviewsSectionMinimal() {
  return (
    <TemplateChrome
      code="reviews_section"
      title="Minimal reviews list"
      blurb="Light list — rating summary + 2 quotes with left rule."
    >
      <StoreFrame>
        <FakeNav />
        <div className="space-y-3.5 bg-[var(--surface)] px-4 py-6">
          <div className="flex items-baseline gap-2">
            <Stars />
            <span className="text-sm font-bold tabular-nums text-[#111]">4.8</span>
            <span className="text-xs text-[var(--muted)]">(96 reviews)</span>
          </div>
          {["Fit is perfect", "Color matches photos"].map((q) => (
            <div
              key={q}
              className="rounded-lg border border-[var(--border)] border-l-2 border-l-[#111] bg-white px-3.5 py-2.5"
            >
              <Stars n={5} className="mb-1 block" />
              <p className="text-xs leading-relaxed text-[var(--muted)]">{q}</p>
            </div>
          ))}
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function ReviewsSectionLuxury() {
  return (
    <TemplateChrome
      code="reviews_section"
      title="Luxury testimonials"
      blurb="Serif quotes — sparse and premium."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#f9f7f2] px-4 py-8 text-center">
          <p className="font-serif text-4xl leading-none text-[#e8d5a3]/60">“</p>
          <p className="-mt-2 font-serif text-[15px] leading-relaxed text-[#141414]">
            Impeccable finish. Worth the wait.
          </p>
          <p className="mt-3 text-[10px] font-medium tracking-[0.18em] text-[#7a6a3a]">
            A. MENDEZ · VERIFIED
          </p>
          <div className="mx-auto mt-5 flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-[#e8d5a3]/60" />
            <span className="text-[#c9a84b]">◆</span>
            <span className="h-px w-10 bg-[#e8d5a3]/60" />
          </div>
          <p className="mt-4 text-xs text-[var(--muted)]">4.9 average · 64 reviews</p>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function ReviewsSectionMobile() {
  return (
    <TemplateChrome
      code="reviews_section"
      title="Mobile reviews sheet"
      blurb="Score bar + two stacked quotes."
    >
      <StoreFrame className="mx-auto max-w-[320px]">
        <div className="space-y-2.5 p-3">
          <div className="flex items-center justify-between rounded-2xl bg-[#111] px-3.5 py-2.5 text-white shadow-md">
            <span className="text-xl font-bold tabular-nums">4.9</span>
            <Stars />
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-semibold text-white/70">
              128
            </span>
          </div>
          {[
            "Arrived fast. Exactly as described.",
            "Soft fabric — sizing was spot on.",
          ].map((text) => (
            <div
              key={text}
              className="rounded-xl border border-[var(--border)] bg-white px-3 py-2.5 text-xs leading-relaxed text-[var(--muted)]"
            >
              “{text}”
            </div>
          ))}
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function ReviewsSectionApp() {
  return (
    <TemplateChrome
      code="reviews_section"
      title="App rating card"
      blurb="Card with lime verified chips."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[var(--surface)] p-4">
          <div className="rounded-2xl border border-[var(--border)] bg-white p-4 shadow-[0_8px_30px_rgba(17,17,17,0.06)]">
            <div className="flex items-center gap-4">
              <p className="text-[34px] font-bold tabular-nums leading-none text-[#111]">
                4.9
              </p>
              <div>
                <Stars />
                <p className="mt-0.5 text-[10px] text-[var(--muted)]">
                  Based on 128 ratings
                </p>
              </div>
            </div>
            <div className="mt-3.5 flex flex-wrap gap-2">
              <span className="rounded-full bg-[var(--lime-muted)] px-2.5 py-1 text-[9px] font-bold text-[#111]">
                Verified
              </span>
              <span className="rounded-full bg-[var(--surface)] px-2.5 py-1 text-[9px] font-semibold text-[var(--muted)]">
                With photos
              </span>
            </div>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}