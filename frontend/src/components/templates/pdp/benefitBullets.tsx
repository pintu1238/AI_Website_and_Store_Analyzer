"use client";

import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";

const BENEFITS = [
  {
    id: "micronized",
    title: "Super micronized",
    sub: "Dissolves in 8 seconds — no grainy shake",
    icon: "molecule" as const,
  },
  {
    id: "atp",
    title: "Boosts ATP output",
    sub: "More reps, cleaner recovery between sets",
    icon: "bolt" as const,
  },
  {
    id: "nabl",
    title: "NABL verified batch",
    sub: "83 servings · unflavoured · pure mono",
    icon: "flask" as const,
  },
] as const;

function MoleculeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="12" cy="12" r="2.2" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="5.5" cy="6.5" r="1.7" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="18.5" cy="7" r="1.7" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="7" cy="18" r="1.7" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M10.2 10.6 6.8 7.8M14 10.5l3.2-2.4M10.5 13.6 8.2 16.6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BoltIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M13 2 4 14h7l-1 8 10-14h-7l0-6Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FlaskIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M9 3h6M10 3v5.2L5.8 18.2A2.2 2.2 0 0 0 7.8 21h8.4a2.2 2.2 0 0 0 2-2.8L14 8.2V3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M8.2 14h7.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function BenefitGlyph({
  kind,
  className,
}: {
  kind: (typeof BENEFITS)[number]["icon"];
  className?: string;
}) {
  const cn = `h-6 w-6 shrink-0 ${className ?? ""}`;
  if (kind === "bolt") return <BoltIcon className={cn} />;
  if (kind === "flask") return <FlaskIcon className={cn} />;
  return <MoleculeIcon className={cn} />;
}

export function BenefitBulletsBold() {
  return (
    <TemplateChrome
      code="benefit_bullets"
      title="Bold icon benefit rows"
      blurb="Lime-bordered panel — molecule, bolt, flask rows beside imagery."
    >
      <StoreFrame>
        <FakeNav />
        <div className="grid sm:grid-cols-2">
          <div className="min-h-[140px] bg-gradient-to-br from-[#d4e8b0] to-[#8faa5c]" />
          <div className="bg-[#111111] p-4">
            <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[var(--lime)]">
              Why it works
            </p>
            <ul className="mt-4 space-y-4">
              {BENEFITS.map((b) => (
                <li key={b.id} className="flex gap-3 border-l-2 border-[var(--lime)] pl-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--lime)]/15 text-[var(--lime)]">
                    <BenefitGlyph kind={b.icon} />
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-[13px] font-bold text-white">{b.title}</p>
                    <p className="mt-0.5 text-[11px] leading-snug text-white/55">{b.sub}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-baseline justify-between border-t border-white/10 pt-3">
              <span className="text-lg font-black text-[var(--lime)]">₹649</span>
              <button
                type="button"
                className="rounded-lg bg-[var(--lime)] px-4 py-2 text-[11px] font-black text-[#111111]"
              >
                Add to cart
              </button>
            </div>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function BenefitBulletsMinimal() {
  return (
    <TemplateChrome
      code="benefit_bullets"
      title="Minimal text benefits"
      blurb="No icons — em dash list under a quiet price block."
    >
      <StoreFrame>
        <FakeNav />
        <div className="grid sm:grid-cols-2">
          <div className="min-h-[120px] bg-[#eaeaea]" />
          <div className="px-5 py-6">
            <p className="text-sm font-medium text-[#111111]">Creatine Monohydrate 249g</p>
            <p className="mt-1 text-xs text-[var(--muted)]">₹649</p>
            <ul className="mt-8 space-y-3 border-t border-[#e5e5e5] pt-5">
              {BENEFITS.map((b) => (
                <li key={b.id} className="text-[12px] leading-relaxed text-[#3a3a3a]">
                  <span className="text-[var(--muted)]">—</span>{" "}
                  <span className="font-medium text-[#111111]">{b.title}.</span> {b.sub}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function BenefitBulletsLuxury() {
  return (
    <TemplateChrome
      code="benefit_bullets"
      title="Luxury promise columns"
      blurb="Three serif columns — editorial promises, gold dividers."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#faf8f4] px-4 py-6">
          <p className="text-center font-serif text-[11px] tracking-[0.22em] text-[#6b5a2e]">
            THE PROMISE
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-[#e8d5a3]/60">
            {BENEFITS.map((b) => (
              <div key={b.id} className="px-3 text-center sm:px-4">
                <div className="mx-auto mb-3 h-px w-8 bg-[#c9a227]" />
                <p className="font-serif text-[14px] leading-snug text-[#1a1612]">{b.title}</p>
                <p className="mt-2 text-[11px] leading-relaxed text-[#6b5a2e]">{b.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function BenefitBulletsMobile() {
  return (
    <TemplateChrome
      code="benefit_bullets"
      title="Mobile stacked benefit cards"
      blurb="Full-width cards — icon header, tap-friendly stack."
    >
      <StoreFrame className="mx-auto max-w-[320px]">
        <FakeNav />
        <div className="space-y-2 bg-[var(--surface)] p-3">
          <p className="px-1 text-[13px] font-bold">COREPULSE Creatine 249g</p>
          {BENEFITS.map((b, i) => (
            <div
              key={b.id}
              className="flex gap-3 rounded-2xl border border-[var(--border)] bg-white p-3 shadow-sm"
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                  i === 0
                    ? "bg-[var(--lime-muted)] text-[#111111]"
                    : i === 1
                      ? "bg-[#111111] text-[var(--lime)]"
                      : "bg-[#f5f0e6] text-[#6b5a2e]"
                }`}
              >
                <BenefitGlyph kind={b.icon} className="h-5 w-5" />
              </div>
              <div className="min-w-0 pt-0.5">
                <p className="text-[12px] font-bold">{b.title}</p>
                <p className="mt-0.5 text-[10px] leading-snug text-[var(--muted)]">{b.sub}</p>
              </div>
            </div>
          ))}
          <button
            type="button"
            className="mt-1 w-full rounded-xl bg-[#111111] py-2.5 text-xs font-bold text-white"
          >
            Add to cart · ₹649
          </button>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function BenefitBulletsApp() {
  return (
    <TemplateChrome
      code="benefit_bullets"
      title="App feature chips"
      blurb="Horizontal chip rail + compact feature list beneath hero."
    >
      <StoreFrame className="mx-auto max-w-[340px]">
        <div className="rounded-2xl bg-[#111111] p-4">
          <p className="text-[12px] font-semibold text-white">Creatine Monohydrate</p>
          <p className="text-[10px] text-white/45">249g · ₹649</p>
          <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
            {BENEFITS.map((b, i) => (
              <span
                key={b.id}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-semibold ${
                  i === 0
                    ? "bg-[var(--lime)] text-[#111111]"
                    : "bg-white/10 text-white/80"
                }`}
              >
                <BenefitGlyph kind={b.icon} className="h-3.5 w-3.5" />
                {b.title}
              </span>
            ))}
          </div>
          <ul className="mt-3 space-y-2 border-t border-white/10 pt-3">
            {BENEFITS.map((b) => (
              <li key={b.id} className="flex items-start gap-2 text-[10px] text-white/70">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--lime)]" />
                <span>
                  <span className="font-semibold text-white">{b.title}</span> — {b.sub}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}