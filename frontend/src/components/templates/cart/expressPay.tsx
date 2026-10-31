"use client";

import { PaymentBadge } from "@/components/templates/PaymentBadges";
import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";

/** Bold — full-width wallet stack above checkout */
export function ExpressPayBold() {
  return (
    <TemplateChrome
      code="express_pay"
      title="Bold wallet stack"
      blurb="Stacked one-tap rails on charcoal — then standard checkout."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#111] px-4 py-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--lime)]">
            Pay in one tap
          </p>
          <p className="mb-2 mt-2 text-[10px] text-white/50">
            Order · ₹1,299 · Everyday Tee
          </p>
          <button
            type="button"
            className="mt-2.5 flex w-full items-center justify-center rounded-lg bg-[#5a31f4] py-2.5"
          >
            <PaymentBadge
              id="shop-pay"
              className="h-7 w-[72px] ring-0"
            />
          </button>
          <button
            type="button"
            className="mt-2 flex w-full items-center justify-center rounded-lg bg-black py-2.5"
          >
            <PaymentBadge
              id="apple-pay"
              className="h-7 w-[52px] ring-0 brightness-110"
            />
          </button>
          <button
            type="button"
            className="mt-2 flex w-full items-center justify-center rounded-lg border border-[#e8e8e8] bg-white py-2.5"
          >
            <PaymentBadge id="google-pay" className="h-7 w-[52px] ring-0" />
          </button>
          <button
            type="button"
            className="mt-2 flex w-full items-center justify-center rounded-lg border border-[#003087]/30 bg-[#ffc439] py-2.5"
          >
            <PaymentBadge id="paypal" className="h-7 w-[52px] ring-0" />
          </button>
          <div className="my-3 flex items-center gap-2 text-[9px] text-white/40">
            <span className="h-px flex-1 bg-white/15" />
            OR
            <span className="h-px flex-1 bg-white/15" />
          </div>
          <button
            type="button"
            className="w-full rounded-full border border-white/25 py-2.5 text-sm font-semibold text-white"
          >
            Checkout as guest
          </button>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Minimal — checkout first, tiny wallet logos underneath */
export function ExpressPayMinimal() {
  const wallets = ["shop-pay", "apple-pay", "google-pay", "paypal"] as const;
  return (
    <TemplateChrome
      code="express_pay"
      title="Minimal pay footer"
      blurb="Primary CTA dominates — wallet marks sit below, whisper-quiet."
    >
      <StoreFrame>
        <FakeNav />
        <div className="space-y-4 bg-white px-5 py-6">
          <div className="flex justify-between text-sm">
            <span className="text-[var(--muted)]">Subtotal</span>
            <span className="font-medium">₹1,299</span>
          </div>
          <button
            type="button"
            className="w-full border border-[#111] py-2.5 text-[12px] font-semibold uppercase tracking-[0.1em] text-[#111]"
          >
            Checkout
          </button>
          <div className="flex justify-center gap-2 opacity-70">
            {wallets.map((id) => (
              <PaymentBadge
                key={id}
                id={id}
                className="h-4 w-7 ring-0 shadow-none"
              />
            ))}
          </div>
          <p className="text-center text-[9px] text-[var(--muted)]">
            Faster with saved wallets
          </p>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Luxury — gold Express band with centered wallets */
export function ExpressPayLuxury() {
  const wallets = ["shop-pay", "apple-pay", "paypal"] as const;
  return (
    <TemplateChrome
      code="express_pay"
      title="Luxury express band"
      blurb="Full-width gold ribbon — wallets as jewelry, serif CTA."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#faf8f4] py-5">
          <div className="bg-gradient-to-r from-[#b8952e] via-[#d4af57] to-[#b8952e] px-4 py-4">
            <p className="text-center font-serif text-[9px] tracking-[0.32em] text-[#1a1208]">
              EXPRESS
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {wallets.map((id) => (
                <span
                  key={id}
                  className="inline-flex items-center justify-center border border-[#1a1208]/15 bg-[#fffdf6] px-2.5 py-1.5"
                >
                  <PaymentBadge id={id} className="h-5 w-9 ring-0 shadow-none" />
                </span>
              ))}
            </div>
          </div>
          <div className="px-4 pt-4">
            <div className="flex justify-between font-serif text-sm text-[#1a1612]">
              <span>Total</span>
              <span>₹1,299</span>
            </div>
            <button
              type="button"
              className="mt-3 w-full border border-[#b8952e] py-2.5 font-serif text-[10px] tracking-[0.2em] text-[#6b5a2e]"
            >
              CONTINUE TO CHECKOUT
            </button>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Mobile — sticky bottom pay sheet */
export function ExpressPayMobile() {
  return (
    <TemplateChrome
      code="express_pay"
      title="Mobile pay sheet"
      blurb="Fixed thumb zone — wallets in 2-up, lime checkout pinned."
    >
      <StoreFrame className="mx-auto max-w-[320px]">
        <div className="relative min-h-[280px] bg-[#f0f0ed]">
          <div className="h-40 bg-gradient-to-b from-[#d1d5db] to-transparent" />
          <div className="absolute inset-x-0 bottom-0 rounded-t-2xl border-t border-[var(--border)] bg-white p-3 shadow-[0_-12px_40px_rgba(0,0,0,0.1)]">
            <p className="text-[11px] font-bold">Express checkout</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                className="flex items-center justify-center rounded-xl bg-black py-3"
              >
                <PaymentBadge
                  id="apple-pay"
                  className="h-8 w-14 ring-0 brightness-110"
                />
              </button>
              <button
                type="button"
                className="flex items-center justify-center rounded-xl border border-[var(--border)] bg-white py-3"
              >
                <PaymentBadge id="google-pay" className="h-8 w-14 ring-0" />
              </button>
            </div>
            <button
              type="button"
              className="mt-2 w-full rounded-xl bg-[var(--lime)] py-2.5 text-xs font-bold text-[#111]"
            >
              Checkout · ₹1,299
            </button>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** App — Apple / Google Pay as primary hero buttons */
export function ExpressPayApp() {
  return (
    <TemplateChrome
      code="express_pay"
      title="App native wallets"
      blurb="Wallet CTAs dominate — Shop Pay secondary chip row."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#eef0eb] p-4">
          <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
            <div className="border-b border-[var(--border)] px-3 py-2">
              <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">
                Secure checkout
              </p>
            </div>
            <div className="space-y-2 p-3">
              <button
                type="button"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-black py-3.5"
              >
                <PaymentBadge
                  id="apple-pay"
                  className="h-8 w-16 ring-0 brightness-110"
                />
                <span className="text-[11px] font-semibold text-white">Pay</span>
              </button>
              <button
                type="button"
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-white py-3.5"
              >
                <PaymentBadge id="google-pay" className="h-8 w-16 ring-0" />
                <span className="text-[11px] font-semibold text-[#111]">Pay</span>
              </button>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  className="flex flex-1 items-center justify-center rounded-xl bg-[#5a31f4]/10 py-2"
                >
                  <PaymentBadge id="shop-pay" className="h-6 w-12 ring-0" />
                </button>
                <button
                  type="button"
                  className="flex flex-1 items-center justify-center rounded-xl bg-[#ffc439]/40 py-2"
                >
                  <PaymentBadge id="paypal" className="h-6 w-12 ring-0" />
                </button>
              </div>
              <button
                type="button"
                className="w-full rounded-2xl bg-[#111] py-2.5 text-sm font-bold text-[var(--lime)]"
              >
                Pay with card · ₹1,299
              </button>
            </div>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}