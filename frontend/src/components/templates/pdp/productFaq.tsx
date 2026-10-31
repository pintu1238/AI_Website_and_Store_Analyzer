"use client";

import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";

const FAQS = [
  { q: "What size should I buy?", a: "True to size. Size up for oversized." },
  { q: "When will it ship?", a: "Orders before 2pm ship same day." },
  { q: "Can I return it?", a: "Free returns within 30 days." },
];

export function ProductFaqBold() {
  return (
    <TemplateChrome
      code="product_faq"
      title="Bold PDP FAQ accordion"
      blurb="Below fold — product, shipping, returns."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#0f0f0f] px-4 py-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--lime)]">
            FAQ
          </p>
          <p className="mt-1 text-xs text-white/40">Common questions</p>
          <div className="mt-4 space-y-2">
            {FAQS.map((f, i) => (
              <div
                key={f.q}
                className={`rounded-xl border px-3.5 py-3 ${
                  i === 0
                    ? "border-[var(--lime)]/25 bg-[var(--lime)]/[0.06]"
                    : "border-white/10 bg-white/[0.03]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-white">{f.q}</p>
                  <span className="text-[10px] text-white/30">{i === 0 ? "▴" : "▾"}</span>
                </div>
                <p className="mt-1.5 text-[10px] leading-relaxed text-white/55">
                  {f.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function ProductFaqMinimal() {
  return (
    <TemplateChrome
      code="product_faq"
      title="Minimal FAQ list"
      blurb="Hairline rows — open/close feel."
    >
      <StoreFrame>
        <FakeNav />
        <div className="divide-y divide-[var(--border)] bg-white px-4 py-1">
          <p className="py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
            Questions
          </p>
          {FAQS.map((f) => (
            <div
              key={f.q}
              className="flex items-start justify-between gap-3 py-3.5"
            >
              <div>
                <p className="text-xs font-semibold text-[#111]">{f.q}</p>
                <p className="mt-1 text-[10px] leading-relaxed text-[var(--muted)]">
                  {f.a}
                </p>
              </div>
              <span className="mt-0.5 text-sm text-[var(--muted)]">▾</span>
            </div>
          ))}
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function ProductFaqLuxury() {
  return (
    <TemplateChrome
      code="product_faq"
      title="Luxury FAQ"
      blurb="Serif questions, generous spacing."
    >
      <StoreFrame>
        <FakeNav />
        <div className="space-y-5 bg-[#f9f7f2] px-4 py-7">
          <p className="text-center font-serif text-[11px] tracking-[0.2em] text-[#7a6a3a]">
            QUESTIONS
          </p>
          {FAQS.map((f, i) => (
            <div
              key={f.q}
              className={`pt-4 ${i > 0 ? "border-t border-[#e8d5a3]/35" : ""}`}
            >
              <p className="font-serif text-[15px] leading-snug text-[#111]">{f.q}</p>
              <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{f.a}</p>
            </div>
          ))}
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function ProductFaqMobile() {
  return (
    <TemplateChrome
      code="product_faq"
      title="Mobile FAQ chips"
      blurb="Tappable rows on small screens."
    >
      <StoreFrame className="mx-auto max-w-[320px]">
        <div className="space-y-2 p-3">
          {FAQS.map((f) => (
            <div
              key={f.q}
              className="rounded-xl border border-[var(--border)] bg-white px-3.5 py-3 shadow-sm"
            >
              <p className="text-[11px] font-semibold text-[#111]">{f.q}</p>
              <p className="mt-1.5 text-[10px] leading-relaxed text-[var(--muted)]">
                {f.a}
              </p>
            </div>
          ))}
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function ProductFaqApp() {
  return (
    <TemplateChrome
      code="product_faq"
      title="App FAQ card"
      blurb="Card stack with lime open state."
    >
      <StoreFrame>
        <FakeNav />
        <div className="space-y-2 bg-[var(--surface)] p-4">
          {FAQS.map((f, i) => (
            <div
              key={f.q}
              className={`rounded-2xl px-3.5 py-3 ${
                i === 0
                  ? "bg-[#111] text-white shadow-md"
                  : "border border-[var(--border)] bg-white"
              }`}
            >
              <p className="text-xs font-semibold">{f.q}</p>
              <p
                className={`mt-1.5 text-[10px] leading-relaxed ${
                  i === 0 ? "text-[var(--lime)]" : "text-[var(--muted)]"
                }`}
              >
                {f.a}
              </p>
            </div>
          ))}
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}