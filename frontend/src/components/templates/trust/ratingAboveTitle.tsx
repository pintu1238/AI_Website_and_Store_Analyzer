"use client";

import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";
import { cn } from "@/lib/utils";

const RATING = { score: "4.9", count: 214 };

/** Bold — dark column, lime stars band above title (conversion-first) */
export function RatingAboveTitleBold() {
  return (
    <TemplateChrome
      code="rating_above_title"
      title="Bold stars above title"
      blurb="Charcoal buy column — rating band, then product name."
    >
      <StoreFrame>
        <FakeNav />
        <div className="grid sm:grid-cols-2">
          <div className="relative min-h-[180px] bg-[#111111]">
            <div className="absolute inset-0 bg-gradient-to-tr from-[var(--lime)]/20 to-transparent" />
            <span className="absolute bottom-3 left-3 rounded-full bg-[var(--lime)] px-2 py-0.5 text-[9px] font-bold text-[#111]">
              Bestseller
            </span>
          </div>
          <div className="flex flex-col justify-center bg-[#0f0f0f] p-5 text-white">
            <div className="mb-3 inline-flex w-fit items-center gap-2 rounded-lg border border-[var(--lime)]/30 bg-[var(--lime-muted)] px-3 py-2">
              <span className="text-sm text-[#f59e0b]" aria-hidden>
                ★★★★★
              </span>
              <span className="text-sm font-black text-[#111111]">
                {RATING.score}
              </span>
              <span className="text-[10px] text-[#333]">
                ({RATING.count} reviews)
              </span>
            </div>
            <p className="text-lg font-bold leading-tight">
              COREPULSE Creatine 249g
            </p>
            <p className="mt-1 text-sm text-white/50">₹1,299 · Free scoop</p>
            <button
              type="button"
              className="mt-4 w-full rounded-xl bg-[var(--lime)] py-3 text-sm font-bold text-[#111111]"
            >
              Add to cart
            </button>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Minimal — micro star glyphs above title, hairline only */
export function RatingAboveTitleMinimal() {
  return (
    <TemplateChrome
      code="rating_above_title"
      title="Minimal rating line"
      blurb="Tiny star row — count inline, zero chrome."
    >
      <StoreFrame>
        <FakeNav />
        <div className="grid sm:grid-cols-2">
          <div className="min-h-[120px] bg-[var(--surface)]" />
          <div className="space-y-1 border-l border-[var(--border)] p-4">
            <p className="flex items-baseline gap-1.5">
              <span
                className="text-[10px] tracking-widest text-[#d4a574]"
                aria-label="5 out of 5 stars"
              >
                ★★★★★
              </span>
              <span className="text-[10px] text-[var(--muted)]">
                {RATING.score} · {RATING.count} reviews
              </span>
            </p>
            <p className="text-sm font-medium text-[#111111]">Alpine Fleece</p>
            <p className="text-xs text-[var(--muted)]">₹3,499</p>
            <button
              type="button"
              className="mt-3 w-full rounded-full border border-[#111111] py-2 text-xs"
            >
              Add to cart
            </button>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Luxury — editorial cream spread, serif rating rule */
export function RatingAboveTitleLuxury() {
  return (
    <TemplateChrome
      code="rating_above_title"
      title="Luxury rating mark"
      blurb="Serif masthead — gold stars on a single editorial line."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#f7f4ef] px-8 py-10 text-center">
          <p className="font-serif text-[10px] tracking-[0.32em] text-[#9a8a5c]">
            The Collection
          </p>
          <div className="mx-auto mt-4 flex max-w-xs flex-col items-center gap-2">
            <p className="font-serif text-[13px] text-[#6b5a2e]">
              <span className="text-[#c9a227]">★★★★★</span>
              <span className="mx-2 text-[#d4c4a0]">—</span>
              <span className="italic">{RATING.score} from {RATING.count} patrons</span>
            </p>
            <hr className="w-16 border-[#e8d5a3]" />
          </div>
          <h2 className="mt-4 font-serif text-2xl text-[#1a1a1a]">
            AuraFlow Studio
          </h2>
          <p className="mt-2 font-serif text-sm italic text-[#6b6b6b]">
            ₹12,499 · Complimentary calibration
          </p>
          <button
            type="button"
            className="mt-6 border border-[#6b5a2e] px-8 py-2.5 font-serif text-xs tracking-widest text-[#6b5a2e]"
          >
            Reserve
          </button>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Mobile — stacked phone buy box, rating chip then title */
export function RatingAboveTitleMobile() {
  return (
    <TemplateChrome
      code="rating_above_title"
      title="Mobile stacked buy box"
      blurb="Phone PDP — thumb stack: image, rating row, title, sticky CTA."
    >
      <StoreFrame className="mx-auto max-w-[320px]">
        <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-white">
          <div className="aspect-[5/4] bg-gradient-to-b from-[#2a2a2a] to-[#111]" />
          <div className="space-y-2 p-4 pb-20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <span className="text-[11px] text-[#f59e0b]">★★★★★</span>
                <span className="text-[11px] font-bold">{RATING.score}</span>
              </div>
              <span className="text-[10px] text-[var(--muted)]">
                {RATING.count} reviews
              </span>
            </div>
            <h1 className="text-base font-bold leading-snug">
              Wireless ANC Headphones
            </h1>
            <p className="text-sm font-semibold text-[#111111]">₹6,999</p>
            <p className="text-[11px] leading-relaxed text-[var(--muted)]">
              40mm drivers · 32hr battery · Hear every detail.
            </p>
          </div>
          <div className="sticky bottom-0 border-t bg-white/95 p-3 backdrop-blur">
            <button
              type="button"
              className="w-full rounded-2xl bg-[#111111] py-3 text-sm font-semibold text-white"
            >
              Add to cart
            </button>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** App — native nav header with rating pill */
export function RatingAboveTitleApp() {
  return (
    <TemplateChrome
      code="rating_above_title"
      title="App social proof header"
      blurb="Native product screen — pill in nav, title in content."
    >
      <StoreFrame className="overflow-hidden rounded-2xl">
        <nav className="flex items-center gap-2 border-b bg-[#f8f8f8] px-3 py-2.5">
          <span className="text-lg" aria-hidden>
            ‹
          </span>
          <span className="flex-1 text-center text-[11px] font-semibold text-[var(--muted)]">
            Product
          </span>
          <span className="text-lg" aria-hidden>
            ♡
          </span>
        </nav>
        <div className="aspect-video bg-gradient-to-br from-[#e5e7eb] to-[#cfd4ca]" />
        <div className="bg-[var(--surface)] p-4">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 shadow-sm",
            )}
          >
            <span className="text-[10px] text-[#f59e0b]">★</span>
            <span className="text-[10px] font-bold text-[#111111]">
              {RATING.score}
            </span>
            <span className="text-[10px] text-[var(--muted)]">
              ({RATING.count})
            </span>
          </span>
          <h1 className="mt-2 text-lg font-bold text-[#111111]">
            Trail Soft Tee
          </h1>
          <p className="mt-0.5 text-sm text-[var(--muted)]">₹1,899</p>
          <div className="mt-4 rounded-2xl border border-[var(--border)] bg-white p-3">
            <p className="text-[10px] font-semibold text-[var(--muted)]">
              Size
            </p>
            <div className="mt-2 flex gap-2">
              {["S", "M", "L"].map((s) => (
                <span
                  key={s}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-medium",
                    s === "M"
                      ? "bg-[#111111] text-white"
                      : "border border-[var(--border)]",
                  )}
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
          <button
            type="button"
            className="mt-4 w-full rounded-2xl bg-[#111111] py-3 text-sm font-semibold text-white"
          >
            Add to bag
          </button>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}