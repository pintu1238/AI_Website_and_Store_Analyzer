"use client";

import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";
import { cn } from "@/lib/utils";

const BRANDS = [
  { id: "apple", alt: "Apple", src: "/images/brands/logo-apple.svg" },
  { id: "boat", alt: "boAt", src: "/images/brands/logo-boat.svg" },
  { id: "noise", alt: "Noise", src: "/images/brands/logo-noise.svg" },
  { id: "sony", alt: "Sony", src: "/images/brands/logo-sony.svg" },
  { id: "jbl", alt: "JBL", src: "/images/brands/logo-jbl.svg" },
  { id: "samsung", alt: "Samsung", src: "/images/brands/logo-samsung.svg" },
] as const;

function LogoImg({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={cn("h-8 w-auto max-w-[100px] object-contain", className)}
      width={100}
      height={32}
      loading="lazy"
    />
  );
}

function Card({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-[54px] w-[120px] shrink-0 items-center justify-center rounded-xl border border-[#e6e6e6] bg-white px-3 shadow-[0_2px_8px_rgba(17,17,17,0.04),inset_0_1px_0_rgba(255,255,255,0.8)]",
        className,
      )}
    >
      <LogoImg src={src} alt={alt} className="opacity-90" />
    </div>
  );
}

/** Bold — Shop by brand section deep on page with marquee motion */
export function BrandMarqueeBold() {
  return (
    <TemplateChrome
      code="brand_marquee"
      title="Shop by brand (deep)"
      blurb="After 4 sections — Shop by brand + moving logo cards."
    >
      <StoreFrame className="max-h-[420px] overflow-y-auto">
        <FakeNav />
        <div className="bg-[#111] px-4 py-5 text-white">
          <p className="text-[10px] uppercase tracking-wide text-white/35">1 · Hero</p>
          <p className="mt-0.5 text-sm font-semibold tracking-tight">Sound that travels</p>
        </div>
        <div className="border-b px-4 py-4 text-[11px] text-[var(--muted)]">
          2 · Featured products
        </div>
        <div className="border-b bg-[var(--surface)] px-4 py-4 text-[11px] text-[var(--muted)]">
          3 · Brand story
        </div>
        <div className="border-b px-4 py-4 text-[11px] text-[var(--muted)]">
          4 · Shipping FAQ
        </div>
        <div className="bg-gradient-to-b from-[#f7f7f5] to-[#efefec] px-4 py-9 text-center">
          <h4 className="text-[17px] font-semibold tracking-tight text-[#111]">
            Shop by brand
          </h4>
          <p className="mx-auto mt-1.5 max-w-xs text-[11px] leading-relaxed text-[#666]">
            Apple, boAt, Sony, JBL — top names in audio.
          </p>
          <div className="relative mt-6 overflow-hidden">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#f0f0ed] to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#efefec] to-transparent" />
            <div className="animate-brand-marquee flex w-max gap-3">
              {[...BRANDS, ...BRANDS].map((b, i) => (
                <Card key={`${b.id}-${i}`} src={b.src} alt={b.alt} />
              ))}
            </div>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Minimal — single static row, no heading block */
export function BrandMarqueeMinimal() {
  return (
    <TemplateChrome
      code="brand_marquee"
      title="Minimal logo row"
      blurb="Quiet deep strip — logos only, no Shop-by-brand header."
    >
      <StoreFrame>
        <FakeNav />
        <div className="min-h-[64px] bg-white" />
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 border-y border-[var(--border)] bg-[#fafafa] px-4 py-6">
          {BRANDS.map((b) => (
            <LogoImg
              key={b.id}
              src={b.src}
              alt={b.alt}
              className="h-7 opacity-60 grayscale"
            />
          ))}
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Luxury — As seen in press, dark gold */
export function BrandMarqueeLuxury() {
  return (
    <TemplateChrome
      code="brand_marquee"
      title="Luxury as-seen-in"
      blurb="Press / media treatment — not a shop-by-brand grid."
    >
      <StoreFrame>
        <FakeNav />
        <div className="relative bg-[#0a0a0a] px-4 py-11 text-center">
          <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#e8d5a3]/25 to-transparent" />
          <p className="font-serif text-[11px] tracking-[0.32em] text-[#e0c88e]">
            AS SEEN IN
          </p>
          <div className="mx-auto mt-7 flex max-w-lg flex-wrap items-center justify-center gap-x-10 gap-y-5">
            {["VOGUE", "GQ", "WIRED", "FORBES", "ELLE"].map((n) => (
              <span
                key={n}
                className="font-serif text-[13px] tracking-[0.22em] text-white/65 transition-colors hover:text-[#e8d5a3]"
              >
                {n}
              </span>
            ))}
          </div>
          <div className="mx-auto mt-8 h-px w-24 bg-gradient-to-r from-transparent via-[#e8d5a3]/40 to-transparent" />
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Mobile — horizontal scroll rail on phone */
export function BrandMarqueeMobile() {
  return (
    <TemplateChrome
      code="brand_marquee"
      title="Mobile brand rail"
      blurb="Phone frame — swipeable brand cards only."
    >
      <StoreFrame className="mx-auto max-w-[320px] overflow-hidden">
        <FakeNav />
        <p className="px-3 pt-3 text-[11px] font-semibold tracking-tight text-[#111]">
          Brands
        </p>
        <div className="flex snap-x gap-2.5 overflow-x-auto p-3">
          {BRANDS.map((b) => (
            <Card
              key={b.id}
              src={b.src}
              alt={b.alt}
              className="h-[48px] w-[104px] snap-start"
            />
          ))}
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** App — partner chip cloud */
export function BrandMarqueeApp() {
  return (
    <TemplateChrome
      code="brand_marquee"
      title="App partner chips"
      blurb="Wrapped name chips — different from logo cards."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[var(--surface)] p-4">
          <div className="rounded-2xl border border-white/5 bg-[#111] p-4 shadow-lg">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--lime)]">
              Partners
            </p>
            <div className="mt-3.5 flex flex-wrap gap-2">
              {BRANDS.map((b) => (
                <span
                  key={b.id}
                  className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold text-white/90"
                >
                  {b.alt}
                </span>
              ))}
            </div>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}