"use client";

import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";
import { cn } from "@/lib/utils";

type Review = {
  name: string;
  age: number;
  quote: string;
  /** Local asset under /public/images/ugc — never remote */
  src: string;
};

const REVIEWS: Review[] = [
  {
    name: "Ananya",
    age: 26,
    quote: "Mixes instantly. Extra reps on squats after two weeks.",
    src: "/images/ugc/review-1.svg",
  },
  {
    name: "Rahul",
    age: 31,
    quote: "No bloating. Recovery between leg days feels faster.",
    src: "/images/ugc/review-2.svg",
  },
  {
    name: "Meera",
    age: 28,
    quote: "Dissolves in cold water. Lifts climbing steadily.",
    src: "/images/ugc/review-3.svg",
  },
  {
    name: "Vikram",
    age: 29,
    quote: "Clean taste, zero grit. Daily stack staple now.",
    src: "/images/ugc/review-4.svg",
  },
];

function UgcPhoto({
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
      className={cn("h-full w-full object-cover", className)}
      loading="eager"
      decoding="async"
    />
  );
}

function StarPin() {
  return (
    <span className="absolute right-1.5 top-1.5 z-[1] rounded bg-[var(--lime)] px-1.5 py-0.5 text-[8px] font-bold text-[#111]">
      ★5
    </span>
  );
}

/** Bold — reliable 2×2 local photo wall */
export function PhotoReviewsBold() {
  return (
    <TemplateChrome
      code="photo_reviews"
      title="Bold UGC masonry"
      blurb="Dark 2×2 photo wall — lime verified pins on every tile."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#111111] px-4 py-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--lime)]">
                Real results
              </p>
              <h4 className="mt-1 text-base font-bold text-white">
                Photo reviews
              </h4>
            </div>
            <p className="shrink-0 text-[10px] text-white/40">
              4.9 · 214 with photos
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            {REVIEWS.map((r) => (
              <article
                key={r.name}
                className="relative overflow-hidden rounded-xl bg-[#1a1a1a]"
              >
                <div className="aspect-[4/3] bg-[#222]">
                  <UgcPhoto src={r.src} alt={`${r.name} photo review`} />
                </div>
                <div className="border-t border-white/10 px-2.5 py-2">
                  <p className="line-clamp-2 text-[10px] leading-snug text-white/90">
                    “{r.quote}”
                  </p>
                  <p className="mt-1 text-[9px] font-bold text-[var(--lime)]">
                    {r.name}, {r.age} ✓
                  </p>
                </div>
                <StarPin />
              </article>
            ))}
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Minimal — text + local thumbs */
export function PhotoReviewsMinimal() {
  return (
    <TemplateChrome
      code="photo_reviews"
      title="Minimal text + thumbs"
      blurb="Quiet list — quote left, photo thumb right."
    >
      <StoreFrame>
        <FakeNav />
        <div className="divide-y border-y border-[var(--border)] bg-white">
          <div className="px-4 py-2">
            <p className="text-[10px] text-[var(--muted)]">
              Reviews with photos · 214
            </p>
          </div>
          {REVIEWS.slice(0, 3).map((r) => (
            <article key={r.name} className="flex items-start gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-[10px] text-[#d4a574]">★★★★★</p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#333]">
                  {r.quote}
                </p>
                <p className="mt-1.5 text-[10px] text-[var(--muted)]">
                  {r.name}, {r.age}
                </p>
              </div>
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-[#e8e8e8] bg-[#f3f3f3]">
                <UgcPhoto src={r.src} alt="" />
              </div>
            </article>
          ))}
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Luxury — filmstrip */
export function PhotoReviewsLuxury() {
  return (
    <TemplateChrome
      code="photo_reviews"
      title="Luxury filmstrip"
      blurb="Editorial strip — tall frames, serif captions."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#0c0c0c] px-4 py-7">
          <p className="text-center font-serif text-[10px] tracking-[0.3em] text-[#e8d5a3]">
            Client portraits
          </p>
          <div className="mt-5 flex flex-wrap items-start justify-center gap-4">
            {REVIEWS.slice(0, 3).map((r, i) => (
              <figure
                key={r.name}
                className={cn("w-[110px] shrink-0", i === 1 && "mt-6")}
              >
                <div className="overflow-hidden border border-[#c9a84b]/50 bg-[#1a1a1a]">
                  <div className="aspect-[2/3]">
                    <UgcPhoto src={r.src} alt="" />
                  </div>
                </div>
                <figcaption className="mt-2">
                  <p className="font-serif text-[10px] italic leading-snug text-[#e8d5a3]">
                    “{r.quote.slice(0, 38)}…”
                  </p>
                  <p className="mt-1 font-serif text-[9px] tracking-wide text-[#6b5a2e]">
                    {r.name.toUpperCase()} · {r.age}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Mobile — swipe cards */
export function PhotoReviewsMobile() {
  return (
    <TemplateChrome
      code="photo_reviews"
      title="Mobile swipe cards"
      blurb="Phone cards — photo, stars, verified, quote."
    >
      <StoreFrame className="mx-auto max-w-[320px]">
        <p className="px-3 pt-3 text-[11px] font-bold">Photo reviews</p>
        <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-3 py-3 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {REVIEWS.slice(0, 3).map((r) => (
            <article
              key={r.name}
              className="w-[85%] shrink-0 snap-center overflow-hidden rounded-2xl border border-[var(--border)] bg-white shadow-sm"
            >
              <div className="aspect-[5/4] bg-[#eee]">
                <UgcPhoto src={r.src} alt="" />
              </div>
              <div className="p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] font-bold text-[#f59e0b]">
                    ★★★★★ 5.0
                  </p>
                  <span className="rounded-full bg-[#f0fdf4] px-2 py-0.5 text-[8px] font-semibold text-[#166534]">
                    Verified
                  </span>
                </div>
                <p className="mt-2 text-[11px] leading-snug text-[#222]">
                  “{r.quote}”
                </p>
                <p className="mt-2 text-[10px] font-semibold text-[var(--muted)]">
                  {r.name}, {r.age}
                </p>
              </div>
            </article>
          ))}
        </div>
        <div className="flex justify-center gap-1.5 pb-3">
          {[0, 1, 2].map((d) => (
            <span
              key={d}
              className={cn(
                "h-1.5 rounded-full",
                d === 0 ? "w-4 bg-[#111]" : "w-1.5 bg-[#ccc]",
              )}
            />
          ))}
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** App — sheet grid */
export function PhotoReviewsApp() {
  return (
    <TemplateChrome
      code="photo_reviews"
      title="App photo sheet"
      blurb="Bottom sheet — filter chips + 2×2 photo grid."
    >
      <StoreFrame className="relative overflow-hidden">
        <FakeNav />
        <div className="h-16 bg-gradient-to-br from-[#e5e7eb] to-[#cfd4ca]" />
        <div className="relative -mt-4 rounded-t-3xl bg-[var(--surface)] shadow-[0_-12px_40px_rgba(0,0,0,0.12)]">
          <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-[#ccc]" />
          <div className="flex items-center justify-between px-4 pt-3">
            <p className="text-sm font-bold">Reviews</p>
            <span className="text-[10px] text-[var(--muted)]">214 total</span>
          </div>
          <div className="mt-2 flex gap-2 px-4">
            <span className="rounded-full bg-[#111111] px-3 py-1 text-[9px] font-bold text-[var(--lime)]">
              With photos
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-[9px] text-[var(--muted)]">
              All
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-[9px] text-[var(--muted)]">
              5★ only
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 p-4 pt-0">
            {REVIEWS.map((r) => (
              <button
                key={r.name}
                type="button"
                className="overflow-hidden rounded-2xl bg-white text-left shadow-sm"
              >
                <div className="relative aspect-square bg-[#eee]">
                  <UgcPhoto src={r.src} alt="" />
                  <span className="absolute bottom-1.5 left-1.5 rounded-md bg-black/70 px-1.5 py-0.5 text-[8px] font-bold text-white">
                    ★ 5
                  </span>
                </div>
                <div className="p-2">
                  <p className="line-clamp-2 text-[10px] leading-snug text-[#333]">
                    {r.quote}
                  </p>
                  <p className="mt-1 text-[9px] font-semibold text-[var(--muted)]">
                    {r.name}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}
