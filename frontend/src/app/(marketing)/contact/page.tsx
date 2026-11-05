import type { Metadata } from "next";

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

const notes = [
  {
    title: "Audits and accounts",
    body: "Tell us the storefront URL and what looked wrong in the report. Account questions are fastest from the email on your workspace.",
  },
  {
    title: "Privacy",
    body: "Ask for a copy of your saved reports or for the workspace to be deleted. We only scan pages a shopper can already open.",
  },
  {
    title: "Partnerships",
    body: "Agencies and app teams can write with the stores you want scored and how you would use the checklist.",
  },
];

export default function ContactPage() {
  return (
    <>
      <section className="hero-mesh hero-mesh-animated relative overflow-hidden pb-12 pt-16 sm:pb-16 sm:pt-20">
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
          </div>
        </Container>
      </section>

      <section className="section-y bg-white pt-0">
        <Container>
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
            <ContactForm />

            <aside className="space-y-4">
              <div className="rounded-[1.5rem] border border-[#e5e7eb] bg-[#f4f5f3] p-6">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#6b7280]">Email</p>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="mt-3 block text-lg font-semibold tracking-tight text-[#111111] underline decoration-[#c4f542] decoration-2 underline-offset-4"
                >
                  {CONTACT_EMAIL}
                </a>
                <p className="mt-3 text-sm leading-6 text-[#6b7280]">
                  The form opens your email app with the message filled in, addressed here.
                </p>
              </div>

              {notes.map((item) => (
                <article key={item.title} className="rounded-[1.5rem] border border-[#e5e7eb] bg-white p-6">
                  <h2 className="text-base font-semibold tracking-tight text-[#111111]">
                    {toHeadingCase(item.title)}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[#6b7280]">{item.body}</p>
                </article>
              ))}

              <p className="px-1 text-sm leading-6 text-[#6b7280]">
                How we handle saved reports is on the{" "}
                <a href={ROUTES.privacy} className="font-semibold text-[#111111] underline decoration-[#c4f542] underline-offset-4">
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
