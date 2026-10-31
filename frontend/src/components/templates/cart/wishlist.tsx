"use client";

import { PdpShell } from "@/components/templates/PdpShell";
import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";

const PRODUCT = "Everyday Oversized Tee";
const PRICE = "₹1,299";

/** Bold — dark buy box, lime heart, saved toast */
export function WishlistBold() {
  return (
    <TemplateChrome
      code="wishlist"
      title="Bold wishlist + toast"
      blurb="Dark purchase panel, glowing heart, lime confirmation chip."
    >
      <StoreFrame>
        <FakeNav />
        <div className="grid gap-0 sm:grid-cols-2">
          <div className="min-h-[160px] bg-gradient-to-br from-[#1a1a1a] to-[#2a2820]" />
          <div className="relative bg-[#0f0f0f] p-4 text-white">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--lime)]">
              In stock
            </p>
            <p className="mt-1 text-base font-semibold">{PRODUCT}</p>
            <p className="text-sm text-white/55">{PRICE}</p>
            <button
              type="button"
              className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[var(--lime)] text-sm font-bold text-[#111]"
            >
              Add to cart
            </button>
            <button
              type="button"
              className="mt-2 flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/5 text-sm text-white"
              aria-label="Save to wishlist"
            >
              <span className="text-[var(--lime)]">♥</span>
              <span className="text-[11px]">Save to wishlist</span>
            </button>
            <div
              className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-[var(--lime)] px-2.5 py-1 shadow-lg"
              role="status"
            >
              <span className="text-[10px] font-bold text-[#111]">
                Saved to list
              </span>
            </div>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Minimal — text-only Save beside outline ATC */
export function WishlistMinimal() {
  return (
    <TemplateChrome
      code="wishlist"
      title="Minimal save link"
      blurb="No icon noise — lowercase Save as a quiet text control."
    >
      <PdpShell title={PRODUCT} price={PRICE}>
        <div className="flex items-baseline justify-between border-t border-[#e8e4dc] pt-3">
          <button
            type="button"
            className="text-[11px] text-[var(--muted)] underline decoration-[#ccc] underline-offset-2"
          >
            Save
          </button>
          <span className="text-[10px] text-[var(--muted)]">Free returns</span>
        </div>
      </PdpShell>
    </TemplateChrome>
  );
}

/** Luxury — bookmark ribbon on buy panel */
export function WishlistLuxury() {
  return (
    <TemplateChrome
      code="wishlist"
      title="Luxury bookmark ribbon"
      blurb="Gold ribbon corner — atelier save, no cartoon heart."
    >
      <StoreFrame>
        <FakeNav />
        <div className="grid gap-0 sm:grid-cols-2">
          <div className="min-h-[170px] bg-gradient-to-b from-[#2a261e] to-[#12100c]" />
          <div className="relative bg-[#141210] p-5 text-[#f5f0e6]">
            <span
              className="absolute right-0 top-0 border-l border-b border-[#c9a84b] bg-[#c9a84b] px-4 py-2.5 pl-3 font-serif text-[9px] tracking-[0.2em] text-[#1a1208]"
              style={{ clipPath: "polygon(8px 0, 100% 0, 100% 100%, 0 100%, 0 8px)" }}
            >
              SAVE
            </span>
            <p className="font-serif text-lg">{PRODUCT}</p>
            <p className="mt-0.5 text-sm text-[#c9a84b]/85">{PRICE}</p>
            <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-white/40">
              Bookmark for private sale access
            </p>
            <button
              type="button"
              className="mt-4 w-full border border-[#c9a84b] py-2.5 font-serif text-[10px] tracking-[0.2em] text-[#c9a84b]"
            >
              ADD TO BAG
            </button>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Mobile — heart overlay on product image */
export function WishlistMobile() {
  return (
    <TemplateChrome
      code="wishlist"
      title="Mobile heart overlay"
      blurb="Glass heart on hero — sticky lime ATC below."
    >
      <StoreFrame className="mx-auto max-w-[320px]">
        <FakeNav />
        <div className="relative aspect-[4/5] bg-gradient-to-b from-[#d1d5db] to-[#9ca3af]">
          <button
            type="button"
            className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-lg shadow-md backdrop-blur-sm"
            aria-label="Save to wishlist"
          >
            ♥
          </button>
          <p className="absolute bottom-3 left-3 rounded-full bg-black/50 px-2 py-0.5 text-[10px] text-white">
            Tap to save
          </p>
        </div>
        <div className="flex items-center gap-2 border-t border-[var(--border)] bg-white p-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-semibold">{PRODUCT}</p>
            <p className="text-[10px] text-[var(--muted)]">{PRICE}</p>
          </div>
          <button
            type="button"
            className="rounded-xl bg-[var(--lime)] px-4 py-2.5 text-xs font-bold text-[#111]"
          >
            Add to cart
          </button>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** App — save-to-list bottom sheet */
export function WishlistApp() {
  return (
    <TemplateChrome
      code="wishlist"
      title="App save sheet"
      blurb="Native list picker sheet — create list + Done."
    >
      <StoreFrame>
        <FakeNav />
        <div className="relative min-h-[280px] bg-[#eef0eb]">
          <div className="grid gap-0 sm:grid-cols-2 opacity-40">
            <div className="min-h-[120px] bg-gradient-to-br from-[#cfd4ca] to-[#8b9380]" />
            <div className="p-3">
              <p className="text-sm font-semibold">{PRODUCT}</p>
              <p className="text-xs text-[var(--muted)]">{PRICE}</p>
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 rounded-t-[22px] bg-white shadow-[0_-8px_32px_rgba(0,0,0,0.12)]">
            <div className="flex justify-center py-2">
              <span className="h-1 w-10 rounded-full bg-[#d1d5db]" />
            </div>
            <div className="space-y-3 px-4 pb-4">
              <p className="text-center text-sm font-semibold">Save to list</p>
              <label className="flex items-center gap-3 rounded-xl border border-[var(--lime)] bg-[var(--lime-muted)] px-3 py-2.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--lime)] text-[10px]">
                  ✓
                </span>
                <span className="text-[12px] font-semibold">Favorites</span>
              </label>
              <label className="flex items-center gap-3 rounded-xl border border-[var(--border)] px-3 py-2.5">
                <span className="h-5 w-5 rounded-full border border-[var(--border)]" />
                <span className="text-[12px] text-[var(--muted)]">Gift ideas</span>
              </label>
              <button
                type="button"
                className="text-[11px] font-semibold text-[var(--muted)]"
              >
                + Create new list
              </button>
              <button
                type="button"
                className="w-full rounded-2xl bg-[#111] py-2.5 text-sm font-bold text-[var(--lime)]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}