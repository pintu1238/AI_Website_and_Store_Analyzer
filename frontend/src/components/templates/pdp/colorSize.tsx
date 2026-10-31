"use client";

import { PdpShell } from "@/components/templates/PdpShell";
import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";

const COLORS = [
  { name: "Sand", hex: "#d6c6a8" },
  { name: "Ink", hex: "#111111" },
  { name: "Moss", hex: "#5c6b4a" },
  { name: "Clay", hex: "#c47a5a" },
] as const;

const SIZES = ["XS", "S", "M", "L", "XL"] as const;

export function ColorSizeBold() {
  return (
    <TemplateChrome
      code="color_size"
      title="Bold swatches + size pills"
      blurb="Oversized color disks, lime selection ring, filled size pills."
    >
      <StoreFrame>
        <FakeNav />
        <div className="grid sm:grid-cols-2">
          <div className="min-h-[140px] bg-[#0c0c0e]" />
          <div className="space-y-5 bg-[#f7f7f5] p-4">
            <div>
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#111111]">
                  Color
                </p>
                <p className="text-[11px] font-bold text-[#111111]">
                  {COLORS[0].name}
                </p>
              </div>
              <div className="mt-2 flex gap-3">
                {COLORS.map((c, i) => (
                  <span
                    key={c.name}
                    title={c.name}
                    className={`h-10 w-10 rounded-full border-[3px] shadow-sm ${
                      i === 0
                        ? "border-[var(--lime)] ring-4 ring-[var(--lime)]/35"
                        : "border-white ring-1 ring-[#111111]/15"
                    }`}
                    style={{ background: c.hex }}
                  />
                ))}
              </div>
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#111111]">
                Size
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {SIZES.map((s, i) => (
                  <span
                    key={s}
                    className={`min-w-[2.75rem] rounded-full px-3 py-2 text-center text-[12px] font-bold ${
                      i === 2
                        ? "bg-[#111111] text-[var(--lime)] shadow-md"
                        : "border-2 border-[#111111]/15 bg-white text-[#111111]"
                    }`}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <button
              type="button"
              className="w-full rounded-xl bg-[#111111] py-2.5 text-sm font-bold text-[var(--lime)]"
            >
              Add to cart
            </button>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function ColorSizeMinimal() {
  return (
    <TemplateChrome
      code="color_size"
      title="Minimal dot + underline size"
      blurb="Tiny color dots, typographic size row with underline selection."
    >
      <PdpShell title="Trail Soft Tee" price="₹1,899">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            {COLORS.map((c, i) => (
              <span
                key={c.name}
                title={c.name}
                className={`h-2 w-2 rounded-full ${
                  i === 1 ? "ring-2 ring-[#111111] ring-offset-2" : "opacity-50"
                }`}
                style={{ background: c.hex }}
              />
            ))}
            <span className="text-[10px] text-[var(--muted)]">{COLORS[1].name}</span>
          </div>
          <div className="flex flex-wrap gap-4 text-[13px]">
            {SIZES.map((s, i) => (
              <span
                key={s}
                className={
                  i === 2
                    ? "font-semibold text-[#111111] underline decoration-2 underline-offset-4"
                    : "text-[var(--muted)]"
                }
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </PdpShell>
    </TemplateChrome>
  );
}

export function ColorSizeLuxury() {
  return (
    <TemplateChrome
      code="color_size"
      title="Luxury named finishes"
      blurb="Finish labels with gold selected state — atelier sizing."
    >
      <StoreFrame>
        <FakeNav />
        <div className="grid bg-[#faf8f4] sm:grid-cols-2">
          <div className="min-h-[150px] bg-[#15120f]" />
          <div className="space-y-6 px-5 py-6">
            <div>
              <p className="font-serif text-[10px] tracking-[0.2em] text-[#6b5a2e]">FINISH</p>
              <div className="mt-3 space-y-2">
                {COLORS.map((c, i) => (
                  <button
                    key={c.name}
                    type="button"
                    className={`flex w-full items-center gap-3 border px-3 py-2 text-left ${
                      i === 1
                        ? "border-[#c9a227] bg-[#fffdf8]"
                        : "border-transparent"
                    }`}
                  >
                    <span
                      className={`h-5 w-5 rounded-full border ${
                        i === 1 ? "border-[#c9a227]" : "border-[#e5e7eb]"
                      }`}
                      style={{ background: c.hex }}
                    />
                    <span
                      className={`font-serif text-[12px] ${
                        i === 1 ? "text-[#6b5a2e]" : "text-[var(--muted)]"
                      }`}
                    >
                      {c.name}
                    </span>
                    {i === 1 ? (
                      <span className="ml-auto text-[9px] tracking-[0.12em] text-[#c9a227]">
                        SELECTED
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="font-serif text-[10px] tracking-[0.2em] text-[#6b5a2e]">SIZE</p>
              <div className="mt-2 flex gap-1">
                {SIZES.map((s, i) => (
                  <span
                    key={s}
                    className={`flex-1 border py-2 text-center font-serif text-[11px] ${
                      i === 2
                        ? "border-[#c9a227] text-[#6b5a2e]"
                        : "border-[#e8dcc4] text-[var(--muted)]"
                    }`}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function ColorSizeMobile() {
  return (
    <TemplateChrome
      code="color_size"
      title="Mobile bottom-sheet pickers"
      blurb="Dimmed PDP with sheet — row pickers for color and size."
    >
      <StoreFrame className="mx-auto max-w-[320px] overflow-hidden">
        <div className="relative">
          <div className="aspect-[4/5] bg-gradient-to-b from-[#c5c5c5] to-[#8a8a8a]" />
          <div className="absolute inset-0 bg-black/35" />
          <div className="absolute inset-x-0 bottom-0 rounded-t-[20px] bg-white px-4 pb-5 pt-3 shadow-[0_-12px_40px_rgba(0,0,0,0.2)]">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#e5e5e5]" />
            <p className="text-[13px] font-bold">Trail Soft Tee</p>
            <p className="text-[11px] text-[var(--muted)]">₹1,899 · choose options</p>
            <p className="mt-4 text-[10px] font-semibold uppercase text-[var(--muted)]">Color</p>
            <div className="mt-2 flex gap-2">
              {COLORS.map((c, i) => (
                <button
                  key={c.name}
                  type="button"
                  className={`flex flex-1 flex-col items-center gap-1 rounded-xl py-2 ${
                    i === 0 ? "bg-[var(--lime-muted)] ring-2 ring-[var(--lime)]" : "bg-[var(--surface)]"
                  }`}
                >
                  <span
                    className="h-8 w-8 rounded-full border border-white shadow-sm"
                    style={{ background: c.hex }}
                  />
                  <span className="text-[9px] font-medium">{c.name}</span>
                </button>
              ))}
            </div>
            <p className="mt-4 text-[10px] font-semibold uppercase text-[var(--muted)]">Size</p>
            <div className="mt-2 grid grid-cols-5 gap-1.5">
              {SIZES.map((s, i) => (
                <button
                  key={s}
                  type="button"
                  className={`rounded-lg py-2.5 text-xs font-bold ${
                    i === 2 ? "bg-[#111111] text-[var(--lime)]" : "bg-[var(--surface)]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="mt-4 w-full rounded-xl bg-[#111111] py-3 text-xs font-bold text-white"
            >
              Confirm · Add to cart
            </button>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function ColorSizeApp() {
  return (
    <TemplateChrome
      code="color_size"
      title="App segmented size + chips"
      blurb="Native segmented control, inline color chips, dark canvas."
    >
      <StoreFrame className="mx-auto max-w-[340px] p-3">
        <div className="rounded-2xl bg-[#1c1c1e] p-4">
          <p className="text-[13px] font-semibold text-white">Trail Soft Tee</p>
          <p className="text-[10px] text-white/45">₹1,899</p>
          <p className="mt-4 text-[9px] font-semibold uppercase tracking-wide text-white/40">
            Size
          </p>
          <div className="mt-2 flex rounded-xl bg-black/40 p-1">
            {SIZES.map((s, i) => (
              <span
                key={s}
                className={`flex-1 rounded-lg py-2 text-center text-[11px] font-bold ${
                  i === 2 ? "bg-white text-[#111111]" : "text-white/55"
                }`}
              >
                {s}
              </span>
            ))}
          </div>
          <p className="mt-4 text-[9px] font-semibold uppercase tracking-wide text-white/40">
            Color
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {COLORS.map((c, i) => (
              <span
                key={c.name}
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-semibold ${
                  i === 0
                    ? "bg-[var(--lime)] text-[#111111]"
                    : "border border-white/15 text-white/80"
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full ring-1 ring-black/20"
                  style={{ background: c.hex }}
                />
                {c.name}
              </span>
            ))}
          </div>
          <button
            type="button"
            className="mt-4 w-full rounded-full bg-[var(--lime)] py-2.5 text-[12px] font-bold text-[#111111]"
          >
            Add to bag
          </button>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}