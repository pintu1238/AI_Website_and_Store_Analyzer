"use client";

import { useState } from "react";

import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";
import { cn } from "@/lib/utils";

type TierBadge = "popular" | "best";

type QtyTier = {
  id: string;
  headline: string;
  detail: string;
  price: string;
  was?: string;
  savePct?: number;
  perUnit?: string;
  badge?: TierBadge;
  variantRows?: number;
};

const CREATINE_TIERS: QtyTier[] = [
  {
    id: "1",
    headline: "1 tub",
    detail: "Trial — 30 servings",
    price: "₹649",
    was: "₹749",
  },
  {
    id: "2",
    headline: "2 tubs",
    detail: "Rotation — 60 servings",
    price: "₹1,198",
    was: "₹1,498",
    savePct: 8,
    badge: "popular",
  },
  {
    id: "3",
    headline: "3 tubs",
    detail: "Stack — 90 servings",
    price: "₹1,647",
    was: "₹2,247",
    savePct: 15,
    perUnit: "₹549 / tub",
    badge: "best",
    variantRows: 3,
  },
];

const MINIMAL_STEPS = [
  { qty: "1 can", total: "₹649", unit: "—", save: null as string | null },
  { qty: "2 cans", total: "₹1,198", unit: "₹599 ea", save: "Save 8%" },
  { qty: "3 cans", total: "₹1,647", unit: "₹549 ea", save: "Save 15%" },
  { qty: "4 cans", total: "₹2,076", unit: "₹519 ea", save: "Save 22%" },
];

function tierBadgeLabel(badge: TierBadge) {
  return badge === "popular" ? "Most popular" : "Best offer";
}

function BoldRadioMark({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
        active
          ? "border-[var(--lime)] bg-[var(--lime)]"
          : "border-white/25 bg-transparent",
      )}
    >
      {active ? (
        <span className="h-2 w-2 rounded-full bg-[#111]" aria-hidden />
      ) : null}
    </span>
  );
}

function BoldVariantRow({ index }: { index: number }) {
  return (
    <div className="grid grid-cols-[auto_1fr_1fr] items-center gap-2">
      <span className="text-[10px] font-bold tabular-nums text-white/40">
        {index}
      </span>
      <button
        type="button"
        className="flex items-center justify-between rounded-lg border border-white/12 bg-black/40 px-2.5 py-2 text-left text-[10px] text-white/70"
      >
        Flavour
        <span className="text-white/35">▾</span>
      </button>
      <button
        type="button"
        className="flex items-center justify-between rounded-lg border border-white/12 bg-black/40 px-2.5 py-2 text-left text-[10px] text-white/70"
      >
        Size
        <span className="text-white/35">▾</span>
      </button>
    </div>
  );
}

/** Bold — dark conversion column, radio bundles, badge ribbons, variant expand */
export function QtyDiscountBold() {
  const selectedId = "3";

  return (
    <TemplateChrome
      code="qty_discount"
      title="Pulse bundle radios"
      blurb="Charcoal buy box — lime select, gold ribbons, flavour/size on Best offer."
    >
      <StoreFrame>
        <FakeNav />
        <div className="grid sm:grid-cols-[1.05fr_1fr]">
          <div className="relative min-h-[200px] bg-gradient-to-br from-[#141414] via-[#1c1a14] to-[#c9a84b]/30">
            <div className="absolute inset-x-0 top-0 h-1 bg-[var(--lime)]" />
            <p className="absolute bottom-4 left-4 text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
              Micronized · 249g
            </p>
          </div>
          <div className="space-y-3 bg-[#0f0f0f] p-4">
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--lime)]">
                  Buy more · save more
                </p>
                <p className="mt-0.5 text-base font-bold text-white">
                  Creatine Monohydrate
                </p>
              </div>
              <span className="rounded-full bg-[#c9a84b]/20 px-2 py-0.5 text-[9px] font-bold uppercase text-[#e8c96a]">
                Deal
              </span>
            </div>

            <div className="space-y-2.5">
              {CREATINE_TIERS.map((tier) => {
                const selected = tier.id === selectedId;
                return (
                  <div
                    key={tier.id}
                    className={cn(
                      "relative rounded-xl border px-3 py-3 transition-colors",
                      selected
                        ? "border-[var(--lime)] bg-[#1a1a12]"
                        : "border-white/10 bg-white/[0.03]",
                    )}
                  >
                    {tier.badge ? (
                      <span
                        className={cn(
                          "absolute -top-2.5 right-2 rounded-sm px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.08em]",
                          tier.badge === "popular"
                            ? "bg-[#c9a84b] text-[#111]"
                            : "bg-[var(--lime)] text-[#111]",
                        )}
                      >
                        {tierBadgeLabel(tier.badge)}
                      </span>
                    ) : null}
                    <div className="flex gap-3">
                      <BoldRadioMark active={selected} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[13px] font-bold text-white">
                              {tier.headline}
                            </p>
                            <p className="text-[10px] text-white/45">{tier.detail}</p>
                            {selected && tier.perUnit ? (
                              <p className="mt-1.5 text-[10px] font-semibold text-[var(--lime)]">
                                {tier.perUnit}
                              </p>
                            ) : null}
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold tabular-nums text-white">
                              {tier.price}
                            </p>
                            {tier.was ? (
                              <p className="text-[10px] text-white/35 line-through">
                                {tier.was}
                              </p>
                            ) : null}
                          </div>
                        </div>
                        {selected && tier.variantRows ? (
                          <div className="mt-3 space-y-2 border-t border-white/10 pt-3">
                            {Array.from({ length: tier.variantRows }).map(
                              (_, i) => (
                                <BoldVariantRow key={i} index={i + 1} />
                              ),
                            )}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              className="w-full rounded-full bg-[var(--lime)] py-3 text-sm font-black text-[#111]"
            >
              Add bundle · ₹1,647
            </button>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Minimal — typographic save ladder, zero radio chrome */
export function QtyDiscountMinimal() {
  return (
    <TemplateChrome
      code="qty_discount"
      title="Quiet save ladder"
      blurb="Progressive % steps — list only, no bundle cards or variant rows."
    >
      <StoreFrame>
        <FakeNav />
        <div className="grid sm:grid-cols-[1fr_0.9fr]">
          <div className="min-h-[140px] bg-[#f6f4f0] sm:min-h-[220px]" />
          <div className="space-y-5 p-5">
            <div>
              <p className="text-sm font-medium tracking-tight text-[#111]">
                Unflavoured creatine
              </p>
              <p className="mt-1 text-[11px] text-[var(--muted)]">
                Price drops as quantity climbs
              </p>
            </div>

            <ol className="relative border-l border-[#d9d4cb] pl-4">
              {MINIMAL_STEPS.map((step, i) => (
                <li
                  key={step.qty}
                  className={cn(
                    "relative pb-4 last:pb-0",
                    i === MINIMAL_STEPS.length - 1 && "font-medium",
                  )}
                >
                  <span
                    className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border border-[#c4bdb2] bg-[#faf9f7]"
                    aria-hidden
                  />
                  <div className="flex items-baseline justify-between gap-3 text-[12px]">
                    <div className="min-w-0">
                      <span className="text-[#444]">{step.qty}</span>
                      <span className="ml-2 text-[10px] text-[#9a948a]">
                        {step.unit}
                      </span>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="tabular-nums text-[#111]">{step.total}</span>
                      {step.save ? (
                        <span className="ml-2 text-[10px] text-emerald-800/80">
                          {step.save}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </li>
              ))}
            </ol>

            <p className="text-[10px] leading-relaxed text-[#8a8378]">
              Select quantity at checkout — savings apply automatically.
            </p>

            <button
              type="button"
              className="w-full border border-[#111] py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111]"
            >
              Add to cart
            </button>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Luxury — editorial capsule tiers, serif + gold, no shouty badges */
export function QtyDiscountLuxury() {
  const highlight = "3";

  return (
    <TemplateChrome
      code="qty_discount"
      title="Capsule tier editorial"
      blurb="Three serif columns on ink — gold rules, understated selection."
    >
      <StoreFrame className="overflow-hidden">
        <div className="border-b border-[#c9a84b]/30 bg-[#0a0a09] px-6 py-4 text-center">
          <p className="font-serif text-[11px] tracking-[0.32em] text-[#c9a84b]">
            THE VOLUME EDIT
          </p>
        </div>
        <div className="grid gap-0 bg-[#121110] sm:grid-cols-3">
          {[
            {
              id: "1",
              name: "Singular",
              note: "One vessel",
              price: "₹649",
            },
            {
              id: "2",
              name: "Pairing",
              note: "Eight percent gentler",
              price: "₹1,198",
            },
            {
              id: "3",
              name: "Trio",
              note: "Fifteen — the house pick",
              price: "₹1,647",
            },
          ].map((cap) => {
            const on = cap.id === highlight;
            return (
              <div
                key={cap.id}
                className={cn(
                  "flex flex-col border-[#c9a84b]/20 px-5 py-8 text-center sm:border-r last:sm:border-r-0",
                  on ? "bg-[#181614]" : "bg-transparent",
                )}
              >
                <p className="font-serif text-[10px] uppercase tracking-[0.22em] text-white/35">
                  {cap.note}
                </p>
                <p
                  className={cn(
                    "mt-3 font-serif text-2xl",
                    on ? "text-[#e8d5a3]" : "text-[#f5f0e6]/90",
                  )}
                >
                  {cap.name}
                </p>
                <div className="my-5 h-px w-12 self-center bg-[#c9a84b]/50" />
                <p className="font-serif text-lg tabular-nums text-[#c9a84b]">
                  {cap.price}
                </p>
                {on ? (
                  <p className="mt-4 text-[10px] tracking-[0.18em] text-white/40">
                    SELECTED
                  </p>
                ) : (
                  <button
                    type="button"
                    className="mt-4 text-[10px] tracking-[0.18em] text-white/25"
                  >
                    VIEW
                  </button>
                )}
              </div>
            );
          })}
        </div>
        <div className="flex items-center justify-between border-t border-[#c9a84b]/25 bg-[#0e0e0c] px-6 py-4">
          <p className="font-serif text-xs text-[#f5f0e6]/70">
            Velvet-poured creatine · 249g
          </p>
          <button
            type="button"
            className="border border-[#c9a84b]/60 px-5 py-2 font-serif text-[10px] tracking-[0.2em] text-[#c9a84b]"
          >
            COMPOSE BUNDLE
          </button>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Mobile — phone chassis + horizontal snap tier strip */
export function QtyDiscountMobile() {
  const [pick, setPick] = useState("2");
  const mobileTiers = [
    { id: "1", tag: "1×", off: null, price: "₹649" },
    { id: "2", tag: "2×", off: "−8%", price: "₹1,198" },
    { id: "3", tag: "3×", off: "−15%", price: "₹1,647" },
  ];

  return (
    <TemplateChrome
      code="qty_discount"
      title="Swipe tier picks"
      blurb="Narrow handset — snap-scroll cards, thumb CTA (not desktop radios)."
    >
      <div className="mx-auto max-w-[300px]">
        <div className="rounded-[2rem] border-[6px] border-[#111] bg-[#111] p-1.5 shadow-xl">
          <div className="overflow-hidden rounded-[1.4rem] bg-white">
            <div className="flex justify-center pt-2">
              <div className="h-5 w-24 rounded-full bg-[#111]" />
            </div>
            <div className="aspect-[4/5] bg-gradient-to-b from-[#1a2030] to-[#0c0e14]" />
            <div className="space-y-3 p-3">
              <p className="text-xs font-semibold text-[#111]">ANC Studio One</p>
              <p className="text-[10px] text-[var(--muted)]">Pick quantity</p>
              <div
                className="-mx-1 flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1"
                role="listbox"
                aria-label="Quantity tiers"
              >
                {mobileTiers.map((t) => {
                  const active = t.id === pick;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => setPick(t.id)}
                      className={cn(
                        "w-[42%] shrink-0 snap-center rounded-2xl border px-3 py-3 text-left transition-colors",
                        active
                          ? "border-[#111] bg-[#111] text-white"
                          : "border-[#e5e5e5] bg-[#fafafa] text-[#111]",
                      )}
                    >
                      <p className="text-lg font-black">{t.tag}</p>
                      {t.off ? (
                        <p
                          className={cn(
                            "text-[10px] font-bold",
                            active ? "text-[var(--lime)]" : "text-emerald-700",
                          )}
                        >
                          {t.off}
                        </p>
                      ) : (
                        <p className="text-[10px] text-[var(--muted)]">Standard</p>
                      )}
                      <p className="mt-2 text-sm font-bold tabular-nums">{t.price}</p>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                className="w-full rounded-2xl bg-[#111] py-3 text-xs font-bold text-white"
              >
                Add · {mobileTiers.find((t) => t.id === pick)?.price}
              </button>
            </div>
            <div className="flex justify-center pb-2">
              <div className="h-1 w-28 rounded-full bg-[#111]/10" />
            </div>
          </div>
        </div>
      </div>
    </TemplateChrome>
  );
}

/** App — native sheet, segmented qty + flavour chips */
export function QtyDiscountApp() {
  const [qtySeg, setQtySeg] = useState<"1" | "2" | "3">("3");
  const segCopy = {
    "1": { total: "₹649", hint: "Single serve" },
    "2": { total: "₹1,198", hint: "Save 8% vs single" },
    "3": { total: "₹1,647", hint: "Save 15% · best value" },
  } as const;

  return (
    <TemplateChrome
      code="qty_discount"
      title="Native qty segment"
      blurb="In-app card — iOS-style segments + flavour chips, not PDP radios."
    >
      <div className="mx-auto max-w-[340px] rounded-[28px] bg-[#dfe2dc] p-3">
        <div className="rounded-[22px] bg-[#111111] p-4 text-white shadow-lg">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[#2a2a22] to-[#c9a84b]/40" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wide text-white/45">
                In your bag
              </p>
              <p className="text-sm font-semibold">Creatine 249g</p>
            </div>
          </div>

          <p className="mt-4 text-[11px] text-white/50">Quantity</p>
          <div
            className="mt-2 flex rounded-xl bg-white/10 p-1"
            role="tablist"
          >
            {(["1", "2", "3"] as const).map((n) => (
              <button
                key={n}
                type="button"
                role="tab"
                aria-selected={qtySeg === n}
                onClick={() => setQtySeg(n)}
                className={cn(
                  "flex-1 rounded-lg py-2 text-center text-xs font-bold transition-colors",
                  qtySeg === n
                    ? "bg-[var(--lime)] text-[#111]"
                    : "text-white/55",
                )}
              >
                {n} pack
              </button>
            ))}
          </div>

          <div className="mt-3 flex items-baseline justify-between">
            <p className="text-[11px] text-white/45">{segCopy[qtySeg].hint}</p>
            <p className="text-lg font-bold tabular-nums text-[var(--lime)]">
              {segCopy[qtySeg].total}
            </p>
          </div>

          <p className="mt-4 text-[11px] text-white/50">Flavour</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {["Unflavoured", "Citrus", "Berry"].map((f, i) => (
              <button
                key={f}
                type="button"
                className={cn(
                  "rounded-full px-3 py-1.5 text-[11px] font-semibold",
                  i === 0
                    ? "bg-white text-[#111]"
                    : "border border-white/20 text-white/60",
                )}
              >
                {f}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="mt-5 w-full rounded-2xl bg-white py-3 text-xs font-black text-[#111]"
          >
            Update · {segCopy[qtySeg].total}
          </button>
        </div>
      </div>
    </TemplateChrome>
  );
}