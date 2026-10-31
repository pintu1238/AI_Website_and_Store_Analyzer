"use client";

import { PdpShell } from "@/components/templates/PdpShell";
import {
  PaymentBadge,
  type PaymentBadgeId,
} from "@/components/templates/PaymentBadges";
import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";
import { cn } from "@/lib/utils";

const ALL_LOGOS: PaymentBadgeId[] = [
  "visa",
  "mastercard",
  "amex",
  "paypal",
  "apple-pay",
  "google-pay",
  "shop-pay",
  "amazon-pay",
  "discover",
  "diners",
];

/** Bold — COREPULSE-style Guaranteed Safe Checkout conversion card */
export function PaymentLogosBold() {
  return (
    <TemplateChrome
      code="payment_logos"
      title="Guaranteed safe checkout"
      blurb="Dark trust card — shield, lime rule, logo grid near ATC."
    >
      <PdpShell title="Creatine Monohydrate 249g" price="₹1,299">
        <div className="overflow-hidden rounded-xl border border-[#2a2a2a] bg-[#111111]">
          <div className="flex items-center justify-center gap-2 border-b border-[#2a2a2a] bg-[#1a1a1a] px-3 py-2">
            <span className="text-base" aria-hidden>
              🛡
            </span>
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-white">
              Guaranteed{" "}
              <span className="text-[var(--lime)]">Safe Checkout</span>
            </p>
          </div>
          <div className="px-3 py-3">
            <div className="grid grid-cols-5 gap-1.5">
              {ALL_LOGOS.map((id) => (
                <PaymentBadge
                  key={id}
                  id={id}
                  className="h-6 w-full rounded-md bg-white/95 ring-0"
                />
              ))}
            </div>
            <p className="mt-2 text-center text-[9px] text-white/40">
              256-bit SSL · PCI compliant
            </p>
          </div>
        </div>
      </PdpShell>
    </TemplateChrome>
  );
}

/** Minimal — hairline rules + quiet inline logo row */
export function PaymentLogosMinimal() {
  return (
    <TemplateChrome
      code="payment_logos"
      title="Minimal logo line"
      blurb="No box — logos float between two hairlines under price."
    >
      <StoreFrame>
        <FakeNav />
        <div className="grid sm:grid-cols-2">
          <div className="min-h-[140px] bg-gradient-to-br from-[#ececec] to-[#d8d8d8]" />
          <div className="flex flex-col justify-between p-4">
            <div>
              <p className="text-sm font-medium text-[#111111]">AuraFlow Pods</p>
              <p className="mt-0.5 text-xs text-[var(--muted)]">₹4,999</p>
            </div>
            <section className="py-3">
              <hr className="border-[var(--border)]" />
              <p className="my-2 text-center text-[9px] uppercase tracking-[0.2em] text-[var(--muted)]">
                We accept
              </p>
              <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 opacity-75">
                {(
                  [
                    "visa",
                    "mastercard",
                    "apple-pay",
                    "google-pay",
                    "shop-pay",
                  ] as PaymentBadgeId[]
                ).map((id) => (
                  <PaymentBadge
                    key={id}
                    id={id}
                    className="h-5 w-[2.6rem] ring-0 grayscale"
                  />
                ))}
              </div>
              <hr className="border-[var(--border)]" />
            </section>
            <button
              type="button"
              className="w-full rounded-full border border-[#111111] py-2 text-xs font-medium"
            >
              Add to cart
            </button>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Luxury — gold double-frame trust plaque */
export function PaymentLogosLuxury() {
  return (
    <TemplateChrome
      code="payment_logos"
      title="Luxury mark plaque"
      blurb="Editorial gold frame — serif label, spaced marks."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#faf8f4] px-6 py-8">
          <section className="relative mx-auto max-w-md border border-[#c9a84b]/50 bg-white px-6 py-5 shadow-[inset_0_0_0_1px_#e8d5a3]">
            <div className="absolute -top-px left-6 right-6 h-px bg-gradient-to-r from-transparent via-[#c9a84b] to-transparent" />
            <p className="text-center font-serif text-[11px] tracking-[0.28em] text-[#6b5a2e]">
              Trusted Payments
            </p>
            <p className="mt-1 text-center font-serif text-[9px] italic text-[#9a8a5c]">
              Established methods only
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              {(
                [
                  "amex",
                  "visa",
                  "mastercard",
                  "paypal",
                  "discover",
                ] as PaymentBadgeId[]
              ).map((id) => (
                <PaymentBadge
                  key={id}
                  id={id}
                  className="h-7 w-[3rem] ring-0 opacity-90"
                />
              ))}
            </div>
            <div className="absolute -bottom-px left-6 right-6 h-px bg-gradient-to-r from-transparent via-[#c9a84b] to-transparent" />
          </section>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Mobile — phone sticky ATC + thumb-zone trust strip */
export function PaymentLogosMobile() {
  return (
    <TemplateChrome
      code="payment_logos"
      title="Mobile ATC trust strip"
      blurb="Phone — logos above sticky bar, thumb-friendly."
    >
      <StoreFrame className="mx-auto max-w-[320px] overflow-hidden rounded-[2rem] border-8 border-[#111]">
        <section className="relative flex max-h-[420px] flex-col bg-white">
          <header className="flex items-center justify-between border-b px-3 py-2 text-[10px]">
            <span>9:41</span>
            <span className="font-semibold">Checkout preview</span>
            <span>⋯</span>
          </header>
          <div className="flex-1 overflow-y-auto p-3">
            <div className="aspect-square rounded-2xl bg-gradient-to-br from-[#1a1a1a] to-[#333]" />
            <p className="mt-3 text-sm font-bold">Creatine 249g</p>
            <p className="text-xs text-[var(--muted)]">₹1,299</p>
          </div>
          <footer className="border-t bg-white pb-2 pt-2 shadow-[0_-8px_24px_rgba(0,0,0,0.08)]">
            <div className="px-3 pb-2">
              <div className="flex items-center gap-1.5 rounded-lg bg-[#f5f5f5] px-2 py-1.5">
                <span className="text-[10px]" aria-hidden>
                  🔒
                </span>
                <p className="text-[9px] font-semibold text-[#111]">
                  Pay safely with
                </p>
                <div className="ml-auto flex gap-1">
                  {(["shop-pay", "apple-pay", "visa"] as PaymentBadgeId[]).map(
                    (id) => (
                      <PaymentBadge
                        key={id}
                        id={id}
                        className="h-5 w-[2.4rem] rounded ring-0"
                      />
                    ),
                  )}
                </div>
              </div>
            </div>
            <div className="px-3">
              <button
                type="button"
                className="w-full rounded-2xl bg-[var(--lime)] py-3.5 text-sm font-bold text-[#111111]"
              >
                Add to cart — ₹1,299
              </button>
            </div>
            <p className="mt-1 text-center text-[8px] text-[var(--muted)]">
              Swipe up for more payment options
            </p>
          </footer>
        </section>
      </StoreFrame>
    </TemplateChrome>
  );
}

function WalletChip({
  id,
  label,
  primary,
}: {
  id: PaymentBadgeId;
  label: string;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      className={cn(
        "flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition-shadow",
        primary
          ? "bg-[#111111] text-white shadow-md"
          : "border border-[var(--border)] bg-white",
      )}
    >
      <span
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-xl",
          primary ? "bg-white" : "bg-[#f5f5f5]",
        )}
      >
        <PaymentBadge id={id} className="h-7 w-[3rem] ring-0" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold">{label}</span>
        <span
          className={cn(
            "text-[10px]",
            primary ? "text-white/60" : "text-[var(--muted)]",
          )}
        >
          Express checkout
        </span>
      </span>
      <span className="text-[10px] text-[var(--muted)]">›</span>
    </button>
  );
}

/** App — native wallet chip stack + “More cards” row */
export function PaymentLogosApp() {
  return (
    <TemplateChrome
      code="payment_logos"
      title="App wallet chips"
      blurb="Stacked express wallets — Shop Pay primary chip."
    >
      <StoreFrame>
        <FakeNav />
        <section className="space-y-3 bg-[var(--surface)] p-4">
          <p className="text-[11px] font-semibold text-[#111111]">
            Pay with wallet
          </p>
          <div className="space-y-2">
            <WalletChip id="shop-pay" label="Shop Pay" primary />
            <WalletChip id="apple-pay" label="Apple Pay" />
            <WalletChip id="google-pay" label="Google Pay" />
          </div>
          <div className="flex items-center gap-3 py-1">
            <hr className="flex-1 border-[var(--border)]" />
            <span className="text-[10px] text-[var(--muted)]">or card</span>
            <hr className="flex-1 border-[var(--border)]" />
          </div>
          <div className="rounded-2xl bg-white p-3 shadow-sm">
            <p className="mb-2 text-[10px] font-medium text-[var(--muted)]">
              Saved cards
            </p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {(["visa", "mastercard", "amex"] as PaymentBadgeId[]).map(
                (id) => (
                  <span
                    key={id}
                    className="inline-flex shrink-0 items-center rounded-xl border border-[var(--border)] bg-[#fafafa] px-3 py-2"
                  >
                    <PaymentBadge id={id} className="h-6 w-[2.8rem] ring-0" />
                  </span>
                ),
              )}
              <span className="inline-flex shrink-0 items-center rounded-xl border border-dashed border-[var(--border)] px-3 py-2 text-[10px] text-[var(--muted)]">
                + Add
              </span>
            </div>
          </div>
        </section>
      </StoreFrame>
    </TemplateChrome>
  );
}