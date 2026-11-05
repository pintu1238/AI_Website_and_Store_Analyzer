import type { Metadata } from "next";
import { Check, Mail } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { APP_NAME, CONTACT_EMAIL } from "@/constants/app";
import { ROUTES } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";

import { ContactForm } from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact Us | SignalCart",
  description:
    "Write to SignalCart about an audit, a privacy request, or a partnership. We read notes about public storefront scans.",
};

const facts = ["Audit help", "Privacy requests", "Partnerships"];

const include = [
  "The storefront URL you scanned.",
  "The page that looked wrong — home, product, or cart.",
  "What the report said, in one sentence.",
];

const notes = [
  {
    index: "01",
    title: "Audits and accounts",
    body: "Tell us the storefront URL and what looked wrong in the report. Account questions are fastest from the email on your workspace.",
  },
  {
    index: "02",
    title: "Privacy",
    body: "Ask for a copy of your saved reports or for the workspace to be deleted. We only scan pages a shopper can already open.",
  },
  {
    index: "03",
    title: "Partnerships",
    body: "Agencies and app teams can write with the stores you want scored and how you would use the checklist.",
  },
];

export default function ContactPage() {
  return (
    <>
      <section className="hero-mesh hero-mesh-animated relative overflow-hidden pb-24 pt-14 sm:pb-28 sm:pt-20">
        <Container>
          <div className="mx-auto max-w-3xl text-center">
            <p className="inline-flex items-center rounded-full bg-[#c4f542] px-3.5 py-1.5 text-xs font-semibold text-[#111111]">
              Company
            </p>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight text-[#111111] sm:text-5xl">
              {toHeadingCase("Contact us")}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#6b7280]">
              Questions about a {APP_NAME} scan, your account, or a privacy request. Send a note
              and we will reply at the email you give us.
            </p>
            <ul className="mt-6 flex flex-wrap items-center justify-center gap-2">
              {facts.map((item) => (
                <li
                  key={item}
                  className="inline-flex items-center gap-2 rounded-full border border-[#e5e7eb] bg-white px-3 py-1.5 text-xs font-semibold text-[#111111]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#c4f542]" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section className="relative z-10 -mt-12 bg-transparent pb-16 sm:-mt-14 sm:pb-20">
        <Container>
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)]">
            <ContactForm />

            <aside className="space-y-4">
              <div className="overflow-hidden rounded-[1.75rem] bg-[#111111] p-6 text-white sm:p-7">
                <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#c4f542]">
                  <Mail className="h-3.5 w-3.5" aria-hidden />
                  Direct email
                </p>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="mt-4 block break-all text-[1.65rem] font-semibold leading-tight tracking-tight text-white underline decoration-[#c4f542] decoration-2 underline-offset-[6px]"
                >
                  {CONTACT_EMAIL}
                </a>
                <p className="mt-4 text-sm leading-6 text-white/70">
                  Prefer your own mail app? Write here. The form above addresses the same inbox.
                </p>
              </div>

              <div className="rounded-[1.75rem] border border-[#e5e7eb] bg-[#f4f5f3] p-6">
                <h2 className="text-base font-semibold tracking-tight text-[#111111]">
                  {toHeadingCase("What to include")}
                </h2>
                <ul className="mt-4 space-y-3">
                  {include.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm leading-6 text-[#6b7280]">
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#c4f542] text-[#111111]">
                        <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="divide-y divide-[#e5e7eb] overflow-hidden rounded-[1.75rem] border border-[#e5e7eb] bg-white">
                {notes.map((item) => (
                  <article key={item.title} className="p-6">
                    <p className="text-xs font-bold tracking-[0.14em] text-[#6b7280]">{item.index}</p>
                    <h2 className="mt-2 text-base font-semibold tracking-tight text-[#111111]">
                      {toHeadingCase(item.title)}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-[#6b7280]">{item.body}</p>
                  </article>
                ))}
              </div>

              <p className="px-1 text-sm leading-6 text-[#6b7280]">
                How we handle saved reports is on the{" "}
                <a
                  href={ROUTES.privacy}
                  className="font-semibold text-[#111111] underline decoration-[#c4f542] underline-offset-4"
                >
                  privacy policy
                </a>
                .
              </p>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}
