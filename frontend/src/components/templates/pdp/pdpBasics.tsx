"use client";

import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";

const PRODUCT = {
  title: "AURAFLOW Studio Pro Headphones",
  short: "Over-ear · Adaptive ANC",
  price: "₹24,990",
  was: "₹29,990",
  off: "17%",
  rating: "4.8",
  reviews: "2.4k",
  sold: "312",
} as const;

export function PdpBasicsBold() {
  return (
    <TemplateChrome
      code="pdp_basics"
      title="Bold dark conversion buy box"
      blurb="High-contrast PDP — deal strip, live sales proof, lime CTA."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#0c0c0e] text-white">
          <div className="grid sm:grid-cols-2">
            <div className="relative min-h-[168px] bg-gradient-to-br from-[#1a1a22] via-[#121218] to-[#0c0c0e]">
              <span className="absolute left-3 top-3 rounded-md bg-[var(--lime)] px-2 py-0.5 text-[9px] font-black uppercase tracking-wide text-[#111111]">
                Flash deal
              </span>
              <div className="absolute bottom-3 left-3 right-3 flex h-14 items-end justify-center rounded-lg border border-white/10 bg-white/5">
                <div className="h-10 w-10 rounded-full bg-gradient-to-b from-[#2a2a34] to-[#111111] shadow-lg" />
              </div>
            </div>
            <div className="flex flex-col p-4">
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#f5c518]">★★★★★</span>
                <span className="text-[10px] text-white/50">
                  {PRODUCT.rating} · {PRODUCT.reviews} reviews
                </span>
              </div>
              <h2 className="mt-2 text-lg font-bold leading-tight tracking-[-0.02em]">
                {PRODUCT.title}
              </h2>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--lime)]">
                {PRODUCT.short}
              </p>
              <div className="mt-3 flex flex-wrap items-end gap-2">
                <span className="text-2xl font-black text-white">{PRODUCT.price}</span>
                <span className="text-sm text-white/35 line-through">{PRODUCT.was}</span>
                <span className="rounded-full bg-[#f5c518]/20 px-2 py-0.5 text-[10px] font-bold text-[#f5c518]">
                  {PRODUCT.off} off
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2 rounded-lg border border-[var(--lime)]/30 bg-[var(--lime)]/10 px-2.5 py-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                <p className="text-[11px] font-semibold text-emerald-300">
                  In stock · {PRODUCT.sold} sold today
                </p>
              </div>
              <button
                type="button"
                className="mt-4 w-full rounded-xl bg-[var(--lime)] py-3 text-sm font-black text-[#111111] shadow-[0_8px_24px_rgba(196,255,0,0.25)]"
              >
                Buy now — free express
              </button>
              <p className="mt-2 text-center text-[9px] text-white/40">
                0% EMI · 7-day trial · 2yr warranty
              </p>
            </div>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function PdpBasicsMinimal() {
  return (
    <TemplateChrome
      code="pdp_basics"
      title="Minimal quiet buy box"
      blurb="Whitespace-first hierarchy — price, title, whisper stock line."
    >
      <StoreFrame>
        <FakeNav />
        <div className="grid sm:grid-cols-2">
          <div className="min-h-[150px] bg-[#f4f4f5]" />
          <div className="flex flex-col justify-center px-6 py-8 sm:py-10">
            <p className="text-[11px] text-[var(--muted)]">Studio Pro</p>
            <p className="mt-1 text-2xl font-light tracking-tight text-[#111111]">
              {PRODUCT.price}
            </p>
            <p className="mt-3 text-[15px] font-medium leading-snug text-[#111111]">
              {PRODUCT.title}
            </p>
            <p className="mt-4 max-w-[14rem] text-[12px] leading-relaxed text-[var(--muted)]">
              Adaptive ANC, 40h battery. Ships within 24 hours.
            </p>
            <p className="mt-6 text-[11px] text-[#111111]/60">
              {PRODUCT.rating} average · {PRODUCT.reviews} ratings
            </p>
            <button
              type="button"
              className="mt-6 w-full max-w-[200px] border-b border-[#111111] pb-1 text-left text-[13px] font-medium text-[#111111]"
            >
              Add to bag →
            </button>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function PdpBasicsLuxury() {
  return (
    <TemplateChrome
      code="pdp_basics"
      title="Luxury editorial buy box"
      blurb="Product story column — gold meta, serif narrative pricing."
    >
      <StoreFrame>
        <FakeNav />
        <div className="grid bg-[#faf8f4] sm:grid-cols-5">
          <div className="relative min-h-[180px] bg-[#15120f] sm:col-span-2">
            <p className="absolute bottom-4 left-4 font-serif text-[10px] tracking-[0.2em] text-[#c9a227]/80">
              COLLECTION IV
            </p>
          </div>
          <div className="space-y-4 px-5 py-6 sm:col-span-3">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#e8d5a3]/40 pb-3">
              <p className="font-serif text-xl leading-snug text-[#1a1612]">
                Studio Pro
                <span className="block text-[13px] font-normal text-[#6b5a2e]">
                  Hand-tuned acoustic chamber
                </span>
              </p>
              <p className="shrink-0 text-right">
                <span className="block font-serif text-lg text-[#1a1612]">{PRODUCT.price}</span>
                <span className="text-[9px] tracking-[0.14em] text-[#6b5a2e]">INCL. TAXES</span>
              </p>
            </div>
            <p className="font-serif text-[13px] italic leading-relaxed text-[#4a4035]">
              Engineered for listeners who demand silence without sacrifice — adaptive
              cancellation, warm mids, and a finish cut from single-block aluminum.
            </p>
            <p className="text-[10px] tracking-[0.16em] text-[#6b5a2e]">
              ★★★★★ {PRODUCT.rating} · CERTIFIED AUTHENTIC · LIMITED RUN
            </p>
            <p className="text-[11px] text-[#8a7a62]">Available · ships in signature case</p>
            <button
              type="button"
              className="w-full border border-[#c9a227] bg-transparent py-3 text-[10px] tracking-[0.2em] text-[#6b5a2e]"
            >
              RESERVE YOURS
            </button>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function PdpBasicsMobile() {
  return (
    <TemplateChrome
      code="pdp_basics"
      title="Mobile stacked buy box"
      blurb="Full-bleed hero → chips → price rail → thumb CTA."
    >
      <StoreFrame className="mx-auto max-w-[320px] overflow-hidden">
        <div className="relative aspect-[3/4] bg-gradient-to-b from-[#2a2a32] to-[#0e0e12]">
          <div className="absolute inset-x-0 top-0 flex items-center justify-between px-3 py-2.5">
            <span className="text-[10px] font-semibold text-white/80">← Back</span>
            <span className="rounded-full bg-black/40 px-2 py-0.5 text-[9px] text-white/70">
              1 / 6
            </span>
          </div>
          <span className="absolute bottom-16 right-3 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-[#111111]">
            −{PRODUCT.off}
          </span>
        </div>
        <div className="space-y-3 px-3 pb-3 pt-2">
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-md bg-[var(--lime-muted)] px-2 py-0.5 text-[9px] font-bold">
              Bestseller
            </span>
            <span className="rounded-md bg-[var(--surface)] px-2 py-0.5 text-[9px] text-[var(--muted)]">
              Free delivery
            </span>
          </div>
          <h2 className="text-[15px] font-bold leading-snug">{PRODUCT.title}</h2>
          <div className="flex items-center gap-2">
            <span className="text-[#f59e0b] text-xs">★ {PRODUCT.rating}</span>
            <span className="text-[10px] text-[var(--muted)]">
              ({PRODUCT.reviews}) · {PRODUCT.sold} bought this week
            </span>
          </div>
          <div className="flex items-baseline gap-2 rounded-xl bg-[var(--surface)] px-3 py-2">
            <span className="text-xl font-black">{PRODUCT.price}</span>
            <span className="text-xs text-[var(--muted)] line-through">{PRODUCT.was}</span>
          </div>
          <p className="text-[11px] font-medium text-emerald-700">✓ In stock at your pincode</p>
        </div>
        <div className="flex gap-2 border-t border-[var(--border)] bg-white p-3">
          <button
            type="button"
            className="flex-1 rounded-xl border border-[#111111] py-2.5 text-xs font-bold"
          >
            Wishlist
          </button>
          <button
            type="button"
            className="flex-[1.4] rounded-xl bg-[#111111] py-2.5 text-xs font-bold text-[var(--lime)]"
          >
            Add to cart
          </button>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function PdpBasicsApp() {
  return (
    <TemplateChrome
      code="pdp_basics"
      title="App native product sheet"
      blurb="Sheet handle, hero card, stacked facts, pill primary."
    >
      <StoreFrame className="mx-auto max-w-[340px] bg-[#1c1c1e] p-3">
        <div className="rounded-t-[20px] rounded-b-2xl bg-[#2c2c2e] shadow-xl">
          <div className="flex justify-center pt-2">
            <span className="h-1 w-10 rounded-full bg-white/25" />
          </div>
          <div className="px-4 pb-4 pt-3">
            <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#3a3a42] to-[#222228]">
              <div className="aspect-[5/3]" />
            </div>
            <p className="mt-3 text-[10px] font-semibold uppercase tracking-wide text-white/45">
              {PRODUCT.short}
            </p>
            <p className="mt-0.5 text-[16px] font-bold text-white">{PRODUCT.title}</p>
            <div className="mt-2 flex items-center gap-2">
              <span className="text-sm font-bold text-[var(--lime)]">{PRODUCT.price}</span>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-semibold text-white/70">
                {PRODUCT.off} off
              </span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-black/25 p-2">
              <div className="text-center">
                <p className="text-[13px] font-bold text-white">{PRODUCT.rating}</p>
                <p className="text-[8px] text-white/45">Rating</p>
              </div>
              <div className="border-x border-white/10 text-center">
                <p className="text-[13px] font-bold text-white">{PRODUCT.sold}</p>
                <p className="text-[8px] text-white/45">Sold</p>
              </div>
              <div className="text-center">
                <p className="text-[13px] font-bold text-emerald-400">Yes</p>
                <p className="text-[8px] text-white/45">In stock</p>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                className="flex-1 rounded-full bg-white/10 py-2.5 text-[12px] font-semibold text-white"
              >
                Save
              </button>
              <button
                type="button"
                className="flex-[1.6] rounded-full bg-[var(--lime)] py-2.5 text-[12px] font-bold text-[#111111]"
              >
                Add to cart
              </button>
            </div>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}