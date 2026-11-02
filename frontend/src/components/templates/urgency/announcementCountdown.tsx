"use client";

import { Zap } from "lucide-react";

import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { useLiveCountdown } from "./useLiveCountdown";

/** Bold — COREPULSE dark urgency bar */
export function AnnouncementCountdownBold() {
  const units = useLiveCountdown(14);
  return (
    <TemplateChrome
      code="announcement_countdown"
      title="Corepulse limited-stock bar"
      blurb="Dark top bar — limited stock + lime timer + Shop now (COREPULSE)."
    >
      <StoreFrame>
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0a0a0a] px-4 py-2.5">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white">
            <Zap className="h-3.5 w-3.5 shrink-0 text-[#c4f542]" {...lucideDefaults} />
            COREPULSE Creatine — Limited stock
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] uppercase tracking-wide text-white/70">
              Sale ends in
            </span>
            <div className="flex gap-1">
              {units.map((u) => (
                <span
                  key={u.label}
                  className="rounded bg-[#c4f542] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#0a0a0a]"
                >
                  {u.value}
                </span>
              ))}
            </div>
            <button
              type="button"
              className="rounded-full bg-[#c4f542] px-3 py-1 text-[10px] font-bold text-[#0a0a0a]"
            >
              Shop now
            </button>
          </div>
        </div>
        <FakeNav />
        <div className="min-h-[90px] bg-[#f4f5f3] dark:bg-[#141416]" />
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Minimal — quiet light ticker */
export function AnnouncementCountdownMinimal() {
  const units = useLiveCountdown(9);
  return (
    <TemplateChrome
      code="announcement_countdown"
      title="Minimal offer ticker"
      blurb="Light hairline strip — inline clock, underline CTA."
    >
      <StoreFrame>
        <div className="border-b border-[#ececec] bg-[#fafafa] px-4 py-2 text-center text-[11px] text-[#444]">
          Free shipping ends in{" "}
          <span className="font-mono font-semibold text-[#111]">
            {units.map((u) => u.value).join(":")}
          </span>
          {" — "}
          <button type="button" className="font-semibold underline">
            Shop the offer
          </button>
        </div>
        <FakeNav />
        <div className="min-h-[90px] bg-white" />
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Luxury — gold private sale */
export function AnnouncementCountdownLuxury() {
  const units = useLiveCountdown(20);
  return (
    <TemplateChrome
      code="announcement_countdown"
      title="Luxury private sale band"
      blurb="Centered serif invite + gold timer blocks."
    >
      <StoreFrame>
        <div className="bg-[#0c0c0c] px-4 py-4 text-center">
          <p className="font-serif text-[11px] tracking-[0.28em] text-[#e8d5a3]">
            PRIVATE SALE · MEMBERS ONLY
          </p>
          <div className="mt-3 flex justify-center gap-2">
            {units.map((u) => (
              <div
                key={u.label}
                className="min-w-[3rem] rounded-lg border border-[#e8d5a3]/35 bg-[#1a1610] px-2 py-1.5"
              >
                <p className="font-mono text-sm font-bold text-[#e8d5a3]">
                  {u.value}
                </p>
                <p className="text-[7px] uppercase tracking-widest text-[#e8d5a3]/55">
                  {u.label}
                </p>
              </div>
            ))}
          </div>
        </div>
        <FakeNav />
        <div className="min-h-[80px] bg-[#faf8f4]" />
      </StoreFrame>
    </TemplateChrome>
  );
}

/** Mobile — AURAFLOW-style stacked announcement on phone */
export function AnnouncementCountdownMobile() {
  const units = useLiveCountdown(11);
  return (
    <TemplateChrome
      code="announcement_countdown"
      title="Auraflow mobile countdown"
      blurb="Phone stacked bar — Premium audio + white timer boxes (AURAFLOW)."
    >
      <StoreFrame className="mx-auto max-w-[320px]">
        <div className="bg-[#000] px-3 py-3 text-center">
          <p className="text-[11px] font-medium text-white">🎧 Premium audio</p>
          <p className="mt-1.5 text-[10px] text-white/70">Sales Ends in</p>
          <div className="mt-1.5 flex justify-center gap-1.5">
            {[
              { l: "d", v: "0" },
              { l: "h", v: units[0]?.value ?? "00" },
              { l: "m", v: units[1]?.value ?? "00" },
              { l: "s", v: units[2]?.value ?? "00" },
            ].map((t) => (
              <span
                key={t.l}
                className="rounded-md bg-white px-2 py-1 font-mono text-[11px] font-bold text-[#111]"
              >
                {t.v}
                {t.l}
              </span>
            ))}
          </div>
          <p className="mt-2 text-[10px] text-white/80 underline">
            Offer extended — shop now
          </p>
        </div>
        <FakeNav />
        <div className="min-h-[70px] bg-white" />
      </StoreFrame>
    </TemplateChrome>
  );
}

/** App — floating toast chip */
export function AnnouncementCountdownApp() {
  const units = useLiveCountdown(5);
  return (
    <TemplateChrome
      code="announcement_countdown"
      title="App sale toast"
      blurb="Floating native toast — not a full-width bar."
    >
      <StoreFrame>
        <FakeNav />
        <div className="relative min-h-[150px] bg-[var(--surface)] p-4">
          <div className="mx-auto flex max-w-sm items-center gap-3 rounded-2xl bg-[#111] px-3 py-2.5 shadow-[0_14px_40px_rgba(17,17,17,0.28)]">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--lime)] text-base font-bold text-[#111]">
              ⚡
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold text-white">Flash sale live</p>
              <p className="font-mono text-[10px] text-[var(--lime)]">
                {units.map((u) => u.value).join(" : ")} left
              </p>
            </div>
            <button
              type="button"
              className="rounded-full bg-white px-3 py-1 text-[10px] font-bold text-[#111]"
            >
              Open
            </button>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}
