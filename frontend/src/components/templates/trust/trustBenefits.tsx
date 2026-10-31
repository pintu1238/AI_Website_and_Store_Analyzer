"use client";

import { PdpShell } from "@/components/templates/PdpShell";
import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";

const BENEFITS = [
  { t: "Free shipping", d: "Orders over ₹999", icon: "◇" },
  { t: "Secure pay", d: "Encrypted checkout", icon: "◆" },
  { t: "30-day returns", d: "No questions asked", icon: "◎" },
  { t: "Support", d: "Chat 7 days", icon: "○" },
] as const;

export function TrustBenefitsBold() {
  return (
    <TemplateChrome
      code="trust_benefits"
      title="Bold trust row"
      blurb="Four clear benefits under hero or near ATC."
    >
      <StoreFrame>
        <FakeNav />
        <div className="grid grid-cols-2 gap-2 bg-[#0f0f0f] p-4 sm:grid-cols-4">
          {BENEFITS.map((b) => (
            <div
              key={b.t}
              className="rounded-xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] px-2.5 py-3.5 text-center"
            >
              <span className="text-[11px] text-[var(--lime)]">{b.icon}</span>
              <p className="mt-1.5 text-[10px] font-bold tracking-tight text-[var(--lime)]">
                {b.t}
              </p>
              <p className="mt-0.5 text-[9px] leading-snug text-white/50">{b.d}</p>
            </div>
          ))}
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function TrustBenefitsMinimal() {
  return (
    <TemplateChrome
      code="trust_benefits"
      title="Minimal icon row"
      blurb="Light strip — short labels only."
    >
      <StoreFrame>
        <FakeNav />
        <div className="flex flex-wrap items-center justify-center gap-x-1 gap-y-2 border-y border-[var(--border)] bg-[#fafafa] px-3 py-3.5">
          {BENEFITS.map((b, i) => (
            <span key={b.t} className="flex items-center gap-1">
              {i > 0 ? (
                <span className="mr-2 text-[var(--border)]" aria-hidden>
                  ·
                </span>
              ) : null}
              <span className="text-[10px] font-semibold tracking-tight text-[#111]">
                {b.t}
              </span>
            </span>
          ))}
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function TrustBenefitsLuxury() {
  return (
    <TemplateChrome
      code="trust_benefits"
      title="Luxury promise line"
      blurb="Serif promises with gold dividers."
    >
      <StoreFrame>
        <FakeNav />
        <div className="relative flex flex-wrap items-center justify-center gap-4 bg-[#0a0a0a] px-4 py-4">
          <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#e8d5a3]/20 to-transparent" />
          {BENEFITS.slice(0, 3).map((b, i) => (
            <div key={b.t} className="flex items-center gap-4">
              {i > 0 ? (
                <span className="font-serif text-[#e8d5a3]/35" aria-hidden>
                  |
                </span>
              ) : null}
              <span className="font-serif text-[11px] tracking-[0.06em] text-[#e8d5a3]">
                {b.t}
              </span>
            </div>
          ))}
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function TrustBenefitsMobile() {
  return (
    <TemplateChrome
      code="trust_benefits"
      title="Mobile 2×2 trust"
      blurb="Grid under ATC on phones."
    >
      <StoreFrame className="mx-auto max-w-[320px]">
        <div className="grid grid-cols-2 gap-2 p-3">
          {BENEFITS.map((b) => (
            <div
              key={b.t}
              className="rounded-xl border border-[var(--border)] bg-white px-2.5 py-3 text-center shadow-sm"
            >
              <p className="text-[10px] font-bold text-[#111]">{b.t}</p>
              <p className="mt-0.5 text-[8px] leading-snug text-[var(--muted)]">
                {b.d}
              </p>
            </div>
          ))}
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function TrustBenefitsApp() {
  return (
    <TemplateChrome
      code="trust_benefits"
      title="App trust chips"
      blurb="Lime chips under buy box — app feel."
    >
      <PdpShell>
        <div className="flex flex-wrap gap-1.5">
          {BENEFITS.map((b) => (
            <span
              key={b.t}
              className="rounded-full border border-[#222] bg-[#111] px-3 py-1 text-[9px] font-bold text-[var(--lime)]"
            >
              {b.t}
            </span>
          ))}
        </div>
      </PdpShell>
    </TemplateChrome>
  );
}