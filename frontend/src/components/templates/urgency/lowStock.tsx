"use client";

import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";

/** Bold — COREPULSE-style urgency pill + live inventory meter above ATC */
export function LowStockBold() {
  return (
    <TemplateChrome
      code="low_stock"
      title="Corepulse stock meter"
      blurb="Dark inventory strip + meter above ATC — honest scarcity."
    >
      <StoreFrame>
        <FakeNav />
        <div className="grid gap-0 sm:grid-cols-2">
          <div className="min-h-[180px] bg-gradient-to-br from-[#1a1a1a] via-[#2a2a22] to-[#c9a84b]/40" />
          <div className="space-y-3 bg-[#0f0f0f] p-4 text-white">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--lime)]">
              Creatine monohydrate
            </p>
            <p className="text-lg font-semibold">COREPULSE · 249g</p>
            <p className="text-sm text-white/60">₹649</p>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-[var(--lime)]">⚡ Only 3 left</span>
                <span className="text-white/50">Size: Unflavoured</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[18%] rounded-full bg-[var(--lime)]" />
              </div>
              <p className="mt-1.5 text-[10px] text-white/45">
                Selling fast · restock in 5–7 days
              </p>
            </div>
            <button
              type="button"
              className="w-full rounded-full bg-[var(--lime)] py-2.5 text-sm font-bold text-[#111]"
            >
              Add to cart
            </button>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Minimal — single quiet line, no alarm chrome */
export function LowStockMinimal() {
  return (
    <TemplateChrome
      code="low_stock"
      title="Minimal stock whisper"
      blurb="One hairline note above ATC — no boxes, no red."
    >
      <StoreFrame>
        <FakeNav />
        <div className="grid gap-0 sm:grid-cols-[1.1fr_1fr]">
          <div className="min-h-[160px] bg-[#f3f1ec]" />
          <div className="space-y-3 p-5">
            <p className="text-sm font-medium tracking-tight text-[#111]">
              Everyday Hoodie
            </p>
            <p className="text-xs text-[var(--muted)]">₹2,490</p>
            <p className="border-t border-[#e8e4dc] pt-3 text-[11px] text-[#555]">
              Low stock · 4 remaining in M
            </p>
            <button
              type="button"
              className="w-full border border-[#111] py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#111]"
            >
              Add to cart
            </button>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Luxury — atelier allocation note, no meter */
export function LowStockLuxury() {
  return (
    <TemplateChrome
      code="low_stock"
      title="Luxury allocation note"
      blurb="Editorial scarcity — gold rule, no countdown panic."
    >
      <StoreFrame>
        <div className="bg-[#0c0c0c] px-5 py-3 text-center">
          <p className="font-serif text-[10px] tracking-[0.28em] text-[#c9a84b]">
            ATELIER · LIMITED RUN
          </p>
        </div>
        <div className="grid gap-0 sm:grid-cols-2">
          <div className="min-h-[170px] bg-gradient-to-b from-[#2a261e] to-[#12100c]" />
          <div className="space-y-4 bg-[#141210] p-5 text-[#f5f0e6]">
            <p className="font-serif text-xl">Noir Wool Coat</p>
            <p className="text-xs text-[#c9a84b]/80">₹18,900</p>
            <div className="border-y border-[#c9a84b]/35 py-3 text-center">
              <p className="font-serif text-sm tracking-wide text-[#e8d5a3]">
                Nearly sold through this season
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-white/40">
                Size 38 · 2 remaining
              </p>
            </div>
            <button
              type="button"
              className="w-full border border-[#c9a84b] py-2.5 text-[10px] font-semibold tracking-[0.2em] text-[#c9a84b]"
            >
              RESERVE
            </button>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Mobile — Auraflow-ish stacked phone: pulse badge over full ATC */
export function LowStockMobile() {
  return (
    <TemplateChrome
      code="low_stock"
      title="Mobile pulse badge"
      blurb="Phone PDP — floating pulse chip above full-width ATC."
    >
      <StoreFrame className="mx-auto max-w-[300px]">
        <div className="relative aspect-[4/5] bg-gradient-to-br from-[#1e2430] to-[#0b0d12]">
          <div className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#111]">
            <span className="mr-1 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500" />
            2 left
          </div>
        </div>
        <div className="space-y-2 bg-white p-3">
          <p className="text-sm font-semibold">ANC Buds Pro</p>
          <p className="text-xs text-[var(--muted)]">From ₹2,999</p>
          <button
            type="button"
            className="w-full rounded-xl bg-[#111] py-3 text-xs font-bold text-white"
          >
            Add to cart
          </button>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** App — native sheet with inventory ring */
export function LowStockApp() {
  return (
    <TemplateChrome
      code="low_stock"
      title="App inventory sheet"
      blurb="Bottom sheet card — ring meter + soft CTA (not a PDP clone)."
    >
      <div className="mx-auto max-w-[340px] rounded-[28px] bg-[#e8eae6] p-3 shadow-inner">
        <div className="rounded-[22px] bg-white p-4 shadow-lg">
          <div className="flex items-start gap-3">
            <div className="relative h-14 w-14 shrink-0 rounded-2xl bg-gradient-to-br from-[#dfe3da] to-[#aeb6a4]">
              <svg className="absolute inset-1" viewBox="0 0 48 48" aria-hidden>
                <circle
                  cx="24"
                  cy="24"
                  r="18"
                  fill="none"
                  stroke="#eceee9"
                  strokeWidth="4"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="18"
                  fill="none"
                  stroke="var(--lime)"
                  strokeWidth="4"
                  strokeDasharray="28 113"
                  strokeLinecap="round"
                  transform="rotate(-90 24 24)"
                />
              </svg>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">
                Inventory
              </p>
              <p className="text-sm font-semibold text-[#111]">Selling fast</p>
              <p className="text-[11px] text-[var(--muted)]">5 of 40 units left</p>
            </div>
          </div>
          <button
            type="button"
            className="mt-4 w-full rounded-2xl bg-[#111] py-3 text-xs font-bold text-[var(--lime)]"
          >
            Secure yours
          </button>
        </div>
      </div>
    </TemplateChrome>
  );
}
