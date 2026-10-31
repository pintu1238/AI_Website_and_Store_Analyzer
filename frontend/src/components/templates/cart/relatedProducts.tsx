"use client";

import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";

const STACK = [
  { n: "Cargo Pant", p: "₹2,499", tag: "Layer 02" },
  { n: "Rib Beanie", p: "₹699", tag: "Layer 03" },
  { n: "Crew Socks", p: "₹399", tag: "Layer 04" },
];

const QUIET = [
  { n: "Washed Denim", p: "₹3,290" },
  { n: "Mesh Cap", p: "₹890" },
  { n: "Linen Shirt", p: "₹2,100" },
];

const LOOKS = [
  { n: "Look I · Day Edit", p: "₹8,400", hero: true },
  { n: "Look II", p: "₹4,200", hero: false },
  { n: "Look III", p: "₹3,800", hero: false },
];

const RAIL = [
  { n: "Trail Anorak", p: "₹5,499" },
  { n: "Fleece Zip", p: "₹2,899" },
  { n: "Tech Short", p: "₹1,699" },
  { n: "Merino Base", p: "₹2,299" },
];

const GRID = [
  { n: "Canvas Tote", p: "₹1,199" },
  { n: "Utility Belt", p: "₹899" },
  { n: "Capri Pant", p: "₹2,199" },
  { n: "Sunglasses", p: "₹4,499" },
];

/** Bold — dark “Complete the stack” horizontal carousel */
export function RelatedProductsBold() {
  return (
    <TemplateChrome
      code="related_products"
      title="Complete the stack"
      blurb="Dark rail — numbered layers, wide product slides."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#0f0f0f] py-4">
          <div className="flex items-end justify-between px-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--lime)]">
                Complete the stack
              </p>
              <p className="mt-0.5 text-[11px] text-white/45">
                Build on your tee · 3 picks
              </p>
            </div>
            <span className="text-[10px] text-white/30">01 / 03</span>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
            {STACK.map((it) => (
              <article
                key={it.n}
                className="w-[148px] shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#1a1a1a]"
              >
                <div className="relative aspect-[4/5] bg-gradient-to-br from-[#2a2820] to-[#0a0a0a]">
                  <span className="absolute left-2 top-2 rounded bg-[var(--lime)] px-1.5 py-0.5 text-[8px] font-bold uppercase text-[#111]">
                    {it.tag}
                  </span>
                </div>
                <div className="space-y-0.5 p-2.5">
                  <p className="text-[11px] font-semibold text-white">{it.n}</p>
                  <p className="text-[10px] text-[var(--lime)]">{it.p}</p>
                  <button
                    type="button"
                    className="mt-1.5 w-full rounded-full border border-white/20 py-1 text-[9px] font-bold text-white"
                  >
                    + Stack
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Minimal — quiet single-row “You may also like” */
export function RelatedProductsMinimal() {
  return (
    <TemplateChrome
      code="related_products"
      title="Minimal related row"
      blurb="Hairline carousel — no chrome, whisper labels."
    >
      <StoreFrame>
        <FakeNav />
        <div className="border-t border-[#e8e4dc] bg-white px-4 py-5">
          <p className="text-[11px] text-[var(--muted)]">You may also like</p>
          <div className="mt-4 flex divide-x divide-[#e8e4dc]">
            {QUIET.map((it) => (
              <button
                key={it.n}
                type="button"
                className="min-w-0 flex-1 px-3 text-left first:pl-0 last:pr-0"
              >
                <div className="aspect-[3/4] bg-[#f3f1ec]" />
                <p className="mt-2 truncate text-[11px] font-medium text-[#111]">
                  {it.n}
                </p>
                <p className="text-[10px] text-[var(--muted)]">{it.p}</p>
              </button>
            ))}
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Luxury — curated edit, 3 editorial looks, asymmetric mosaic */
export function RelatedProductsLuxury() {
  const [hero, ...rest] = LOOKS;
  return (
    <TemplateChrome
      code="related_products"
      title="Curated edit · 3 looks"
      blurb="Editorial mosaic — one hero look, two supporting tiles."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#141210] px-4 py-6">
          <p className="text-center font-serif text-[10px] tracking-[0.28em] text-[#c9a84b]">
            CURATED EDIT
          </p>
          <p className="mt-1 text-center font-serif text-sm text-[#f5f0e6]">
            Three ways to wear it
          </p>
          <article className="mt-5 flex gap-3 border border-[#c9a84b]/30 bg-[#1c1a16] p-2">
            <div className="h-24 w-28 shrink-0 bg-gradient-to-b from-[#3a3428] to-[#1a1610]" />
            <div className="flex flex-col justify-center">
              <p className="font-serif text-sm text-[#f5f0e6]">{hero.n}</p>
              <p className="mt-0.5 text-[10px] text-[#c9a84b]/80">{hero.p}</p>
              <button
                type="button"
                className="mt-2 self-start border-b border-[#c9a84b] pb-0.5 text-[9px] tracking-[0.14em] text-[#c9a84b]"
              >
                VIEW LOOK
              </button>
            </div>
          </article>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {rest.map((it) => (
              <article
                key={it.n}
                className="border border-[#c9a84b]/20 bg-[#1c1a16] p-2"
              >
                <div className="aspect-square bg-gradient-to-b from-[#3a3428] to-[#1a1610]" />
                <p className="mt-2 font-serif text-[11px] text-[#f5f0e6]">
                  {it.n}
                </p>
                <p className="text-[9px] text-[#c9a84b]/70">{it.p}</p>
              </article>
            ))}
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Mobile — horizontal snap rail, peek next card */
export function RelatedProductsMobile() {
  return (
    <TemplateChrome
      code="related_products"
      title="Mobile snap rail"
      blurb="Scroll-snap carousel — one card centered, peek siblings."
    >
      <StoreFrame className="mx-auto max-w-[320px]">
        <div className="bg-white p-3">
          <p className="text-[12px] font-bold text-[#111]">Pairs well with</p>
          <div className="mt-3 flex snap-x snap-mandatory gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
      {RAIL.map((it, i) => (
        <article
          key={it.n}
          className="w-[62%] shrink-0 snap-center overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
        >
          <div
            className="aspect-[5/6] bg-gradient-to-br from-[#cfd4ca] to-[#8b9380]"
            style={{ filter: `hue-rotate(${i * 32}deg)` }}
          />
          <div className="p-2.5">
            <p className="text-[11px] font-semibold">{it.n}</p>
            <p className="text-[10px] text-[var(--muted)]">{it.p}</p>
          </div>
        </article>
      ))}
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** App — 2-col native grid with lime Add chips */
export function RelatedProductsApp() {
  return (
    <TemplateChrome
      code="related_products"
      title="App upsell grid"
      blurb="Two-up product cells — chip Add, no full-width buttons."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#eef0eb] p-3">
          <div className="rounded-2xl bg-white p-3 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--muted)]">
                Add to bag
              </p>
              <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-[9px] font-semibold">
                4 items
              </span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {GRID.map((it, i) => (
                <article
                  key={it.n}
                  className="overflow-hidden rounded-xl bg-[var(--surface)]"
                >
                  <div
                    className="relative aspect-square bg-gradient-to-br from-[#cfd4ca] to-[#8b9380]"
                    style={{ filter: `hue-rotate(${i * 24}deg)` }}
                  >
                    <button
                      type="button"
                      className="absolute bottom-1.5 right-1.5 rounded-full bg-[#111] px-2 py-0.5 text-[9px] font-bold text-[var(--lime)]"
                    >
                      Add
                    </button>
                  </div>
                  <div className="px-2 pb-2 pt-1.5">
                    <p className="truncate text-[10px] font-semibold">{it.n}</p>
                    <p className="text-[9px] text-[var(--muted)]">{it.p}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}