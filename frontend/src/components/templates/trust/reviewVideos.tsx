"use client";

import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";
import { cn } from "@/lib/utils";

function BlankReel({
  label,
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative aspect-[9/16] w-[112px] shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#2f3848] via-[#1a1f2a] to-[#0e1118] shadow-[0_8px_24px_rgba(0,0,0,0.35)]",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(255,255,255,0.12),transparent_55%)]" />
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/95 text-[11px] font-bold text-[#111] shadow-lg">
          ▶
        </span>
      </div>
      {label ? (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-2 pb-2 pt-6">
          <p className="truncate text-[10px] font-medium tracking-tight text-white/95">
            {label}
          </p>
        </div>
      ) : null}
    </div>
  );
}

/** Bold — Watch & Shop centered with CTA under reels */
export function ReviewVideosBold() {
  return (
    <TemplateChrome
      code="review_videos"
      title="Watch & shop block"
      blurb="Editorial center stack — eyebrow, serif title, reel rail, CTA."
    >
      <StoreFrame>
        <FakeNav />
        <div className="relative bg-[#f6f5f2] px-4 py-9 text-center sm:px-6">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#d4c48a]/40 to-transparent" />
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#9a7b28]">
            Watch & shop
          </p>
          <h4 className="mt-3 font-serif text-[23px] leading-tight tracking-tight text-[#141414]">
            See creatine in training
          </h4>
          <p className="mx-auto mt-2 max-w-sm text-[12px] leading-relaxed text-[#5a5a5a]">
            Athletes mix, sip, and train — then grab your tub.
          </p>
          <div className="relative mt-7 flex justify-center gap-3.5 overflow-hidden px-4">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#f6f5f2] to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#f6f5f2] to-transparent" />
            {["Priya · 5★", "Arjun · fit", "Neha · scoop", "Sam · day 30"].map(
              (l) => (
                <BlankReel key={l} label={l} />
              ),
            )}
          </div>
          <button
            type="button"
            className="mt-8 rounded-full bg-[#c4a03d] px-6 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#111] shadow-[0_4px_14px_rgba(196,160,61,0.35)]"
          >
            Shop creatine
          </button>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Minimal — inline PDP strip under buy box, no big header */
export function ReviewVideosMinimal() {
  return (
    <TemplateChrome
      code="review_videos"
      title="Minimal UGC strip"
      blurb="Quiet horizontal strip under buy box — no Watch & Shop chrome."
    >
      <StoreFrame>
        <FakeNav />
        <div className="grid sm:grid-cols-2">
          <div className="relative min-h-[148px] bg-gradient-to-br from-[#e8eaee] via-[#dde1e8] to-[#c8cec4]">
            <div className="absolute inset-4 rounded-lg border border-white/50 bg-white/20" />
          </div>
          <div className="space-y-3.5 border-l border-[var(--border)] p-4 sm:border-l">
            <p className="text-sm font-semibold tracking-tight text-[#111]">
              Creatine 249g
            </p>
            <p className="text-[11px] font-medium uppercase tracking-wide text-[var(--muted)]">
              Customer clips
            </p>
            <div className="flex gap-2 overflow-hidden">
              {["1", "2", "3"].map((n) => (
                <BlankReel
                  key={n}
                  className="w-[76px] rounded-xl"
                  label={`Clip ${n}`}
                />
              ))}
            </div>
            <button
              type="button"
              className="w-full rounded-full border border-[#111] py-2.5 text-xs font-semibold tracking-tight transition-colors hover:bg-[#111] hover:text-white"
            >
              Add to cart
            </button>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Luxury — dark editorial film stills, gold captions */
export function ReviewVideosLuxury() {
  return (
    <TemplateChrome
      code="review_videos"
      title="Luxury film stills"
      blurb="Editorial dark stage — 3 tall frames, gold titles."
    >
      <StoreFrame>
        <FakeNav />
        <div className="relative bg-[#0a0a0a] px-4 py-9 text-center">
          <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#e8d5a3]/30 to-transparent" />
          <p className="font-serif text-[11px] tracking-[0.32em] text-[#e0c88e]">
            IN THEIR WORDS
          </p>
          <div className="mx-auto mt-6 flex max-w-lg justify-center gap-3.5">
            {["Atelier", "Weekend", "Travel"].map((l) => (
              <div key={l} className="w-[30%]">
                <BlankReel className="w-full rounded-md border-[#e8d5a3]/20" />
                <p className="mt-2.5 font-serif text-[11px] tracking-wide text-[#e8d5a3]">
                  {l}
                </p>
              </div>
            ))}
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Mobile — story trio full-bleed on phone */
export function ReviewVideosMobile() {
  return (
    <TemplateChrome
      code="review_videos"
      title="Mobile story trio"
      blurb="Three full-height stories edge-to-edge on a phone frame."
    >
      <StoreFrame className="mx-auto max-w-[320px] overflow-hidden">
        <div className="grid grid-cols-3 gap-px bg-[#222] p-px">
          {["A", "B", "C"].map((l) => (
            <BlankReel
              key={l}
              className="w-full rounded-none border-0"
              label={`Story ${l}`}
            />
          ))}
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** App — horizontal reel cards with lime play chip */
export function ReviewVideosApp() {
  return (
    <TemplateChrome
      code="review_videos"
      title="App story reels"
      blurb="Rounded reel cards on surface — lime play badges."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[var(--surface)] p-4">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--muted)]">
            Stories
          </p>
          <div className="flex gap-2.5">
            {["Fit check", "Unbox", "30 days"].map((l) => (
              <div
                key={l}
                className="relative w-1/3 overflow-hidden rounded-2xl border border-[#1a1a1a]/10 bg-gradient-to-b from-[#1a1a1a] to-[#0a0a0a] shadow-sm"
              >
                <div className="aspect-[3/4]" />
                <span className="absolute left-2 top-2 rounded-full bg-[var(--lime)] px-2 py-0.5 text-[8px] font-bold text-[#111] shadow-sm">
                  ▶
                </span>
                <p className="absolute bottom-2 left-2 text-[9px] font-semibold text-white">
                  {l}
                </p>
              </div>
            ))}
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}