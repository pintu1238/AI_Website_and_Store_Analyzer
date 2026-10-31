"use client";

import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";

/** Bold — dark sticky with lime ATC + variant chip */
export function StickyAtcBold() {
  return (
    <TemplateChrome
      code="sticky_atc"
      title="Bold sticky buy bar"
      blurb="Fixed bottom — thumb + price + lime ATC while scrolling."
    >
      <StoreFrame className="relative max-h-[360px] overflow-hidden">
        <FakeNav />
        <div className="space-y-3 bg-[#111] p-4 pb-28 text-white">
          <div className="aspect-[16/9] rounded-xl bg-gradient-to-br from-[#2a2a22] to-[#c9a84b]/30" />
          <p className="text-lg font-semibold">Creatine · 249g</p>
          <p className="text-xs text-white/50">
            Long story, lab tests, and usage sit below — sticky keeps buy intent
            alive.
          </p>
          <div className="h-20 rounded-xl bg-white/5" />
          <div className="h-16 rounded-xl bg-white/5" />
        </div>
        <div className="absolute inset-x-0 bottom-0 z-10 flex items-center gap-3 border-t border-white/10 bg-[#0a0a0a] px-3 py-2.5">
          <div className="h-10 w-10 shrink-0 rounded-lg bg-gradient-to-br from-[#dfe3da] to-[#9aa392]" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[10px] text-white/50">Unflavoured · 249g</p>
            <p className="text-sm font-bold text-white">₹649</p>
          </div>
          <button
            type="button"
            className="shrink-0 rounded-full bg-[var(--lime)] px-4 py-2 text-xs font-bold text-[#111]"
          >
            Add to cart
          </button>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Minimal — ultra-thin white bar, ATC only */
export function StickyAtcMinimal() {
  return (
    <TemplateChrome
      code="sticky_atc"
      title="Minimal sticky line"
      blurb="Hairline white bar — price left, tiny ATC right."
    >
      <StoreFrame className="relative max-h-[340px] overflow-hidden bg-[#faf9f6]">
        <FakeNav />
        <div className="space-y-3 p-5 pb-20">
          <div className="h-28 rounded-lg bg-[#ebe8e1]" />
          <p className="text-sm font-medium">Ceramic Bottle</p>
          <p className="text-xs leading-relaxed text-[var(--muted)]">
            Materials, care, and shipping notes scroll underneath a quiet sticky.
          </p>
          <div className="h-24 rounded-lg bg-white" />
        </div>
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-[#e8e4dc] bg-white/90 px-4 py-2 backdrop-blur">
          <span className="text-xs font-medium">₹2,199</span>
          <button
            type="button"
            className="text-[11px] font-semibold underline underline-offset-4"
          >
            Add to cart
          </button>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Luxury — floating dock with gold outline, not full-bleed bar */
export function StickyAtcLuxury() {
  return (
    <TemplateChrome
      code="sticky_atc"
      title="Luxury floating dock"
      blurb="Inset gold dock — not a full-bleed sticky strip."
    >
      <StoreFrame className="relative max-h-[360px] overflow-hidden bg-[#0c0c0c]">
        <div className="px-5 py-3 text-center">
          <p className="font-serif text-[10px] tracking-[0.28em] text-[#c9a84b]">
            THE HOUSE
          </p>
        </div>
        <div className="space-y-3 px-5 pb-28">
          <div className="aspect-[16/10] rounded-sm bg-gradient-to-b from-[#2a261e] to-[#12100c]" />
          <p className="font-serif text-xl text-[#f5f0e6]">Noir Wool Coat</p>
          <p className="text-xs text-white/40">Story, craft, and sizing guide…</p>
          <div className="h-16 border border-[#c9a84b]/20" />
        </div>
        <div className="absolute inset-x-4 bottom-4 z-10 flex items-center justify-between rounded-sm border border-[#c9a84b]/50 bg-[#141210]/95 px-4 py-3 backdrop-blur">
          <div>
            <p className="font-serif text-sm text-[#e8d5a3]">Noir Wool Coat</p>
            <p className="text-[10px] text-white/45">₹18,900</p>
          </div>
          <button
            type="button"
            className="border border-[#c9a84b] px-3 py-1.5 text-[10px] tracking-[0.16em] text-[#c9a84b]"
          >
            ADD
          </button>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Mobile — full-bleed lime ATC with safe-area feel */
export function StickyAtcMobile() {
  return (
    <TemplateChrome
      code="sticky_atc"
      title="Mobile full-bleed ATC"
      blurb="Phone — edge-to-edge CTA with price baked in."
    >
      <StoreFrame className="relative mx-auto max-h-[400px] max-w-[300px] overflow-hidden">
        <div className="aspect-[4/5] bg-gradient-to-b from-[#243044] to-[#0b0d12]" />
        <div className="space-y-2 p-3 pb-24">
          <p className="text-sm font-semibold">Open-ear Buds</p>
          <p className="text-xs text-[var(--muted)]">Hear every detail…</p>
          <div className="h-24 rounded-lg bg-[#f3f4f6]" />
        </div>
        <div className="absolute inset-x-0 bottom-0 bg-white/95 p-2 pb-3 shadow-[0_-10px_30px_rgba(0,0,0,0.12)] backdrop-blur">
          <button
            type="button"
            className="w-full rounded-2xl bg-[var(--lime)] py-3.5 text-sm font-bold text-[#111]"
          >
            Add to cart · ₹2,999
          </button>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** App — dual-action native bar (wishlist + ATC) */
export function StickyAtcApp() {
  return (
    <TemplateChrome
      code="sticky_atc"
      title="App dual-action bar"
      blurb="Native bottom bar — heart + primary ATC (not a price strip clone)."
    >
      <div className="mx-auto max-w-[320px] overflow-hidden rounded-[28px] border border-[#d5d8d1] bg-[#f4f5f2] shadow-lg">
        <div className="h-40 bg-gradient-to-br from-[#cfd4ca] to-[#8b9284]" />
        <div className="space-y-2 p-4 pb-24">
          <p className="text-base font-semibold">Trail Soft Tee</p>
          <p className="text-xs text-[var(--muted)]">Reviews, FAQ, related…</p>
          <div className="h-20 rounded-xl bg-white" />
        </div>
        <div className="flex items-center gap-2 border-t border-[#e5e7eb] bg-white px-3 py-2.5">
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#e5e7eb] text-lg"
            aria-label="Save"
          >
            ♡
          </button>
          <button
            type="button"
            className="flex-1 rounded-2xl bg-[#111] py-3 text-xs font-bold text-white"
          >
            Add · ₹1,899
          </button>
        </div>
      </div>
    </TemplateChrome>
  );
}
