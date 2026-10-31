"use client";

import {
  FakeNav,
  StoreFrame,
  TemplateChrome,
} from "@/components/templates/TemplateChrome";

const FAQS = [
  { q: "How long does shipping take?", a: "2–5 business days across India." },
  { q: "What’s your return policy?", a: "Free returns within 30 days." },
  { q: "Do you ship internationally?", a: "Yes — duties calculated at checkout." },
];

export function FooterFaqBold() {
  return (
    <TemplateChrome
      code="footer_faq"
      title="Bold site FAQ band"
      blurb="Just above the footer — storefront-wide, not only PDP."
    >
      <StoreFrame>
        <FakeNav />
        <div className="min-h-[52px] bg-[var(--surface)]" />
        <div className="bg-[#0f0f0f] px-4 py-6">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--lime)]">
                Help & FAQ
              </p>
              <p className="mt-1 text-[11px] text-white/40">Before you check out</p>
            </div>
            <button
              type="button"
              className="text-[10px] font-semibold text-[var(--lime)] underline underline-offset-2"
            >
              Chat with us
            </button>
          </div>
          <div className="mt-4 space-y-2">
            {FAQS.map((f) => (
              <div
                key={f.q}
                className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3"
              >
                <p className="text-xs font-semibold text-white">{f.q}</p>
                <p className="mt-1.5 text-[10px] leading-relaxed text-white/55">
                  {f.a}
                </p>
              </div>
            ))}
          </div>
        </div>
        <div className="border-t border-white/5 bg-[#0a0a0a] px-4 py-3.5 text-[9px] tracking-wide text-white/35">
          © Brand · Privacy · Terms
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function FooterFaqMinimal() {
  return (
    <TemplateChrome
      code="footer_faq"
      title="Minimal footer FAQ"
      blurb="Hairline accordion above footer."
    >
      <StoreFrame>
        <FakeNav />
        <div className="min-h-[44px] bg-white" />
        <div className="divide-y divide-[var(--border)] border-t border-[var(--border)] bg-[#fafafa] px-4">
          <p className="py-3 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--muted)]">
            Help
          </p>
          {FAQS.map((f) => (
            <div key={f.q} className="flex justify-between gap-3 py-3.5">
              <div>
                <p className="text-xs font-semibold text-[#111]">{f.q}</p>
                <p className="mt-1 text-[10px] leading-relaxed text-[var(--muted)]">
                  {f.a}
                </p>
              </div>
              <span className="text-sm text-[var(--muted)]">▾</span>
            </div>
          ))}
        </div>
        <div className="border-t border-[var(--border)] px-4 py-3.5 text-[9px] text-[var(--muted)]">
          Footer · Shop · Contact
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function FooterFaqLuxury() {
  return (
    <TemplateChrome
      code="footer_faq"
      title="Luxury FAQ above footer"
      blurb="Serif questions, cream band."
    >
      <StoreFrame>
        <FakeNav />
        <div className="bg-[#f9f7f2] px-4 py-7">
          <p className="text-center font-serif text-[11px] tracking-[0.22em] text-[#7a6a3a]">
            NEED HELP?
          </p>
          <div className="mt-5 space-y-4">
            {FAQS.map((f, i) => (
              <div
                key={f.q}
                className={`pt-3 text-center ${i > 0 ? "border-t border-[#e8d5a3]/35" : ""}`}
              >
                <p className="font-serif text-[15px] text-[#111]">{f.q}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
                  {f.a}
                </p>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-[#1a1814] px-4 py-3.5 text-center text-[9px] tracking-wide text-[#e8d5a3]/45">
          Maison · Care · Contact
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function FooterFaqMobile() {
  return (
    <TemplateChrome
      code="footer_faq"
      title="Mobile FAQ before footer"
      blurb="Tappable cards above footer links."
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
        <div className="border-t border-[var(--border)] px-3 py-2.5 text-[9px] text-[var(--muted)]">
          Footer links
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}

export function FooterFaqApp() {
  return (
    <TemplateChrome
      code="footer_faq"
      title="App FAQ sheet"
      blurb="Card stack sitting above footer strip."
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
        <div className="border-t border-white/5 bg-[#111] px-4 py-2.5 text-[9px] text-white/35">
          App footer
        </div>
      </StoreFrame>
    </TemplateChrome>
  );
}