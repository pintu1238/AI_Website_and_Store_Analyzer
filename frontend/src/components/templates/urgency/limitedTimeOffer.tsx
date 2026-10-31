"use client";

import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";
import { useLiveCountdown } from "./useLiveCountdown";

function ProductCard({
  name,
  price,
  tone = "default",
}: {
  name: string;
  price: string;
  tone?: "default" | "luxury" | "lime";
}) {
  return (
    <div
      className={
        tone === "luxury"
          ? "rounded-lg border border-[#e8d5a3]/50 bg-[#faf8f4] p-2"
          : "rounded-lg border border-[var(--border)] bg-white p-2"
      }
    >
      <div
        className={
          tone === "lime"
            ? "aspect-square rounded-md bg-gradient-to-br from-[#eef6c4] to-[#dfe6d4]"
            : "aspect-square rounded-md bg-gradient-to-br from-[#e5e7eb] to-[#d1d5db]"
        }
      />
      <p className="mt-2 text-[10px] font-semibold text-[#111]">{name}</p>
      <p className="text-[10px] text-[var(--muted)]">{price}</p>
    </div>
  );
}

/** Bold — COREPULSE Deals of the day */
export function LimitedTimeOfferBold() {
  const units = useLiveCountdown(8);
  return (
    <TemplateChrome
      code="limited_time_offer"
      title="Corepulse deals of the day"
      blurb="Dark deals band — product grid + sale timer + Shop creatine."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#111] px-4 py-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--lime)]">
                Deals of the day
              </p>
              <h4 className="mt-1 text-lg font-semibold text-white">
                Ready to train harder?
              </h4>
              <p className="mt-1 max-w-sm text-[11px] text-white/55">
                Grab COREPULSE creatine — limited stock, offer extended.
              </p>
            </div>
            <div className="text-right">
              <p className="text-[9px] uppercase tracking-wide text-[#c9a84b]">
                Sale ends in
              </p>
              <div className="mt-1 flex gap-1 font-mono text-sm font-bold text-white">
                {units.map((u) => (
                  <span key={u.label} className="rounded bg-white/10 px-2 py-1">
                    {u.value}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {["249g Tub", "2 Tub Bundle", "Shaker Combo", "Gold Combo"].map(
              (n, i) => (
                <ProductCard
                  key={n}
                  name={n}
                  price={`₹${649 + i * 320}`}
                  tone="lime"
                />
              ),
            )}
          </div>
          <button
            type="button"
            className="mt-4 w-full rounded-full bg-[var(--lime)] py-2.5 text-sm font-bold text-[#111]"
          >
            Shop creatine
          </button>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Minimal — light ends-tonight row */
export function LimitedTimeOfferMinimal() {
  return (
    <TemplateChrome
      code="limited_time_offer"
      title="Minimal ends-tonight row"
      blurb="Light section — quiet countdown + 3 product tiles."
    >
      <StoreFrame>
        <FakeNav />
        <div className="border-y border-[var(--border)] bg-[var(--surface)] px-4 py-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-[#111]">Ends tonight</p>
            <p className="font-mono text-xs text-[var(--muted)]">05:12:44</p>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {["One", "Two", "Three"].map((n) => (
              <ProductCard key={n} name={`Pick ${n}`} price="From ₹799" />
            ))}
          </div>
          <button
            type="button"
            className="mt-3 text-xs font-semibold text-[#111] underline"
          >
            Shop the sale →
          </button>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Luxury — editorial capsule */
export function LimitedTimeOfferLuxury() {
  return (
    <TemplateChrome
      code="limited_time_offer"
      title="Luxury 48-hour edit"
      blurb="Editorial capsule — gold rules, 3 curated looks."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#0c0c0c] px-4 py-6 text-center">
          <p className="font-serif text-sm tracking-[0.2em] text-[#e8d5a3]">
            THE EDIT · 48 HOURS
          </p>
          <div className="mx-auto mt-4 grid max-w-md grid-cols-3 gap-2">
            {["Noir", "Ivory", "Stone"].map((n) => (
              <ProductCard key={n} name={n} price="—" tone="luxury" />
            ))}
          </div>
          <button
            type="button"
            className="mt-5 border border-[#e8d5a3] px-5 py-2 text-[11px] tracking-[0.14em] text-[#e8d5a3]"
          >
            ENTER SALE
          </button>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Mobile — AURAFLOW feature mosaic teaser + flash grid */
export function LimitedTimeOfferMobile() {
  const units = useLiveCountdown(6);
  return (
    <TemplateChrome
      code="limited_time_offer"
      title="Auraflow flash mosaic"
      blurb="Phone — dark feature mosaic + 2×2 flash deals (AURAFLOW vibe)."
    >
      <StoreFrame className="mx-auto max-w-[320px] overflow-hidden">
        <div className="bg-[#000] px-3 py-4 text-center">
          <p className="text-[9px] uppercase tracking-[0.2em] text-white/50">
            Pure sound
          </p>
          <p className="mt-1 text-[15px] font-bold uppercase leading-tight text-white">
            Hear every detail
          </p>
          <div className="mt-2 flex justify-center gap-1">
            {units.map((u) => (
              <span
                key={u.label}
                className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#111]"
              >
                {u.value}
              </span>
            ))}
          </div>
          <div className="mt-3 flex justify-center gap-2">
            <button
              type="button"
              className="rounded-full bg-white px-4 py-1.5 text-[10px] font-bold text-[#111]"
            >
              Shop
            </button>
            <button
              type="button"
              className="rounded-full border border-white/50 px-4 py-1.5 text-[10px] font-semibold text-white"
            >
              Explore
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 bg-white p-3">
          {["ANC Buds", "Open-ear", "Case Kit", "Pro Wire"].map((n) => (
            <ProductCard key={n} name={n} price="From ₹1,299" />
          ))}
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

const WINTER_LOOKS = [
  { name: "Black tailored coat", tone: "from-[#1a1a1a] to-[#3a3a3a]" },
  { name: "Cream fleece hoodie", tone: "from-[#e8e0d4] to-[#cfc4b4]" },
  { name: "White turtleneck", tone: "from-[#f5f5f5] to-[#d4d4d4]" },
  { name: "Charcoal wool coat", tone: "from-[#2c2c2c] to-[#4a4a4a]" },
  { name: "Cream cable-knit", tone: "from-[#efe6d8] to-[#d2c3ae]" },
] as const;

/** App — Winter flash sale card (editorial) */
export function LimitedTimeOfferApp() {
  const units = useLiveCountdown(18);
  const timer = [
    { label: "DAYS", value: "0" },
    { label: "HRS", value: units[0]?.value ?? "00" },
    { label: "MIN", value: units[1]?.value ?? "00" },
    { label: "SEC", value: units[2]?.value ?? "00" },
  ];

  return (
    <TemplateChrome
      code="limited_time_offer"
      title="Winter flash sale card"
      blurb="Editorial sale card — looks row, timer blocks, Shop the sale."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#6b5f78] px-3 py-5 sm:px-5 sm:py-7">
          <div className="mx-auto max-w-2xl rounded-2xl bg-[#1a1816] px-4 py-6 shadow-[0_18px_50px_rgba(17,17,17,0.35)] sm:px-7 sm:py-8">
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#c9a84b]/35 bg-[#2a241c] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-[#c9a84b]" />
                Winter flash sale
              </span>
              <h4 className="mt-4 font-serif text-[22px] leading-tight text-white sm:text-[28px]">
                Pick your look.
                <br />
                Grab the deal.
              </h4>
              <p className="mx-auto mt-2 max-w-sm text-[12px] text-white/65">
                Get your favourite winter layer before the offer ends.
              </p>
            </div>
            <div className="mt-6 flex gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-5 sm:overflow-visible">
              {WINTER_LOOKS.map((look) => (
                <div key={look.name} className="w-[88px] shrink-0 sm:w-auto">
                  <div
                    className={`aspect-[3/4] rounded-xl border border-[#c9a84b]/55 bg-gradient-to-br ${look.tone}`}
                  />
                  <p className="mt-2 text-center text-[9px] font-semibold text-white/90">
                    {look.name}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-6 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#c9a84b]">
                Sale ends in
              </p>
              <div className="mt-2.5 flex justify-center gap-2">
                {timer.map((t) => (
                  <div
                    key={t.label}
                    className="min-w-[52px] rounded-xl bg-[#2a2218] px-2.5 py-2"
                  >
                    <p className="font-mono text-lg font-bold text-white">
                      {t.value}
                    </p>
                    <p className="text-[8px] font-semibold uppercase tracking-[0.12em] text-[#c9a84b]">
                      {t.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <button
              type="button"
              className="mt-6 w-full rounded-xl bg-[#c9a84b] py-3 text-[12px] font-bold uppercase tracking-[0.08em] text-[#111]"
            >
              Shop the sale →
            </button>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}
