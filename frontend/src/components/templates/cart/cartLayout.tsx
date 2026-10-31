"use client";

import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";

const LINE = {
  name: "Everyday Oversized Tee",
  variant: "Sand / M",
  price: "₹1,299",
  qty: 1,
};

/** Bold — full-bleed dark drawer, lime sticky checkout rail */
export function CartLayoutBold() {
  return (
    <TemplateChrome
      code="cart_layout"
      title="Bold cart drawer"
      blurb="Slide-over bag on charcoal — lime pay rail, zero guesswork."
    >
      <StoreFrame>
        <FakeNav />
        <div className="relative min-h-[260px] bg-[#0a0a0a]">
          <div className="absolute inset-y-0 right-0 w-[72%] border-l border-[var(--lime)]/25 bg-[#141414] shadow-[-24px_0_48px_rgba(0,0,0,0.45)]">
            <div className="flex items-center justify-between border-b border-white/10 px-3 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--lime)]">
                Bag · 1 item
              </p>
              <span className="text-lg leading-none text-white/50">×</span>
            </div>
            <div className="space-y-3 p-3">
              <div className="flex gap-2.5 rounded-lg border border-white/10 bg-white/5 p-2">
                <div className="h-14 w-14 shrink-0 rounded-md bg-gradient-to-br from-[#3d3a32] to-[#1a1814]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-white">
                    {LINE.name}
                  </p>
                  <p className="text-[10px] text-white/45">{LINE.variant}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="rounded-full border border-white/15 px-2 py-0.5 text-[10px] text-white/70">
                      Qty {LINE.qty}
                    </span>
                    <span className="text-xs font-bold text-[var(--lime)]">
                      {LINE.price}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute bottom-0 left-0 right-0 border-t border-white/10 bg-[#0f0f0f] p-3">
              <div className="mb-2 flex justify-between text-[11px] text-white/60">
                <span>Subtotal</span>
                <span className="font-bold text-white">{LINE.price}</span>
              </div>
              <button
                type="button"
                className="w-full rounded-full bg-[var(--lime)] py-2.5 text-sm font-bold text-[#111]"
              >
                Checkout →
              </button>
            </div>
          </div>
          <div className="pointer-events-none p-4 opacity-30">
            <div className="h-32 rounded-lg bg-white/5" />
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Minimal — airy page cart, hairline rules, pill outline CTA */
export function CartLayoutMinimal() {
  return (
    <TemplateChrome
      code="cart_layout"
      title="Minimal cart page"
      blurb="Open canvas list — typography carries the sale."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-white px-5 py-6">
          <h2 className="text-sm font-medium tracking-tight text-[#111]">
            Cart
          </h2>
          <p className="mt-0.5 text-[11px] text-[var(--muted)]">1 item</p>
          <div className="mt-6 border-t border-[#e8e4dc] pt-5">
            <div className="flex gap-4">
              <div className="h-[72px] w-[56px] shrink-0 bg-[#f3f1ec]" />
              <div className="flex flex-1 flex-col justify-between py-0.5">
                <div>
                  <p className="text-[13px] font-medium text-[#111]">
                    {LINE.name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--muted)]">
                    {LINE.variant}
                  </p>
                </div>
                <div className="flex items-end justify-between">
                  <p className="text-[11px] text-[#555]">Qty {LINE.qty}</p>
                  <p className="text-sm tabular-nums text-[#111]">{LINE.price}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-8 space-y-4 border-t border-[#e8e4dc] pt-5">
            <div className="flex justify-between text-[12px]">
              <span className="text-[var(--muted)]">Subtotal</span>
              <span className="font-medium text-[#111]">{LINE.price}</span>
            </div>
            <p className="text-[10px] leading-relaxed text-[var(--muted)]">
              Taxes and shipping calculated at checkout.
            </p>
            <button
              type="button"
              className="w-full rounded-full border border-[#111] py-2.5 text-[12px] font-semibold text-[#111]"
            >
              Proceed to checkout
            </button>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Luxury — thermal receipt aesthetic, gold rule, serif totals */
export function CartLayoutLuxury() {
  return (
    <TemplateChrome
      code="cart_layout"
      title="Luxury editorial bag"
      blurb="Receipt-like slip on cream — gold perforation, serif totals."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#f7f4ee] px-4 py-5">
          <div className="mx-auto max-w-[280px] bg-[#fffdf8] px-4 py-5 shadow-[0_1px_0_#e8d5a3,inset_0_1px_0_#fff]">
            <p className="text-center font-serif text-[9px] tracking-[0.32em] text-[#8a7640]">
              · · · BOUTIQUE · · ·
            </p>
            <p className="mt-3 text-center font-serif text-lg tracking-wide text-[#1a1612]">
              Your bag
            </p>
            <div
              className="my-3 border-t border-dashed border-[#d4c4a0]"
              aria-hidden
            />
            <div className="space-y-2 font-mono text-[10px] text-[#3d362c]">
              <div className="flex justify-between gap-2">
                <span className="max-w-[58%] truncate font-serif text-[11px] normal-case tracking-normal text-[#111]">
                  {LINE.name}
                </span>
                <span>{LINE.price}</span>
              </div>
              <div className="flex justify-between text-[9px] text-[#8a8070]">
                <span>{LINE.variant}</span>
                <span>×{LINE.qty}</span>
              </div>
            </div>
            <div
              className="my-3 border-t border-dashed border-[#d4c4a0]"
              aria-hidden
            />
            <div className="flex justify-between border-t border-[#e8d5a3]/60 pt-3 font-serif text-sm text-[#1a1612]">
              <span>Total</span>
              <span>{LINE.price}</span>
            </div>
            <button
              type="button"
              className="mt-4 w-full border border-[#b8952e] bg-transparent py-2.5 font-serif text-[10px] tracking-[0.22em] text-[#6b5a2e]"
            >
              COMPLETE PURCHASE
            </button>
            <p className="mt-3 text-center text-[8px] uppercase tracking-[0.2em] text-[#a89878]">
              Complimentary tailoring on this order
            </p>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Mobile — phone bottom sheet with grab handle + thumb steppers */
export function CartLayoutMobile() {
  return (
    <TemplateChrome
      code="cart_layout"
      title="Mobile cart sheet"
      blurb="Full-width sheet, drag handle, lime thumb checkout."
    >
      <StoreFrame className="mx-auto max-w-[320px]">
        <div className="relative min-h-[300px] bg-[#e5e7eb]">
          <div className="absolute inset-x-0 bottom-0 rounded-t-2xl bg-white shadow-[0_-8px_32px_rgba(0,0,0,0.12)]">
            <div className="flex justify-center py-2">
              <span className="h-1 w-10 rounded-full bg-[#d1d5db]" />
            </div>
            <div className="px-4 pb-4">
              <p className="text-[13px] font-bold text-[#111]">Your cart</p>
              <p className="text-[10px] text-[var(--muted)]">1 item · ₹1,299</p>
              <div className="mt-3 flex gap-2 border-b border-[var(--border)] pb-3">
                <div className="h-16 w-16 shrink-0 rounded-xl bg-gradient-to-br from-[#d6c6a8] to-[#a89a7e]" />
                <div className="flex flex-1 flex-col justify-between">
                  <p className="text-[11px] font-semibold leading-tight">
                    {LINE.name}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex h-8 items-center rounded-lg bg-[var(--surface)] text-[12px] font-semibold">
                      <span className="px-2.5 text-[var(--muted)]">−</span>
                      <span className="w-6 text-center">{LINE.qty}</span>
                      <span className="px-2.5 text-[var(--muted)]">+</span>
                    </div>
                    <span className="text-xs font-bold">{LINE.price}</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="mt-3 w-full rounded-xl bg-[var(--lime)] py-3 text-xs font-bold text-[#111]"
              >
                Checkout · {LINE.price}
              </button>
            </div>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** App — floating commerce card, pill steppers, dark lime CTA */
export function CartLayoutApp() {
  return (
    <TemplateChrome
      code="cart_layout"
      title="App native bag sheet"
      blurb="Rounded sheet, segmented qty, native pay affordance."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#eef0eb] p-4">
          <div className="overflow-hidden rounded-[22px] bg-white shadow-[0_4px_24px_rgba(17,17,17,0.08)]">
            <div className="bg-[#111] px-4 py-2.5">
              <p className="text-center text-[10px] font-bold uppercase tracking-wide text-white/70">
                Shopping bag
              </p>
            </div>
            <div className="p-3">
              <div className="flex gap-3">
                <div className="h-[68px] w-[68px] shrink-0 rounded-2xl bg-gradient-to-br from-[#cfd4ca] to-[#8b9380]" />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-[#111]">
                    {LINE.name}
                  </p>
                  <p className="text-[10px] text-[var(--muted)]">{LINE.variant}</p>
                  <div className="mt-2 flex w-fit overflow-hidden rounded-full border border-[var(--border)]">
                    <button
                      type="button"
                      className="flex h-7 w-8 items-center justify-center bg-[var(--surface)] text-sm text-[var(--muted)]"
                    >
                      −
                    </button>
                    <span className="flex h-7 w-9 items-center justify-center text-xs font-bold">
                      {LINE.qty}
                    </span>
                    <button
                      type="button"
                      className="flex h-7 w-8 items-center justify-center bg-[var(--surface)] text-sm text-[var(--muted)]"
                    >
                      +
                    </button>
                  </div>
                </div>
                <p className="text-sm font-bold text-[#111]">{LINE.price}</p>
              </div>
              <div className="mt-3 space-y-2 border-t border-[var(--border)] pt-3">
                <div className="flex justify-between text-[11px]">
                  <span className="text-[var(--muted)]">Subtotal</span>
                  <span className="font-bold">{LINE.price}</span>
                </div>
                <button
                  type="button"
                  className="w-full rounded-2xl bg-[#111] py-2.5 text-sm font-bold text-[var(--lime)]"
                >
                  Go to checkout
                </button>
              </div>
            </div>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}