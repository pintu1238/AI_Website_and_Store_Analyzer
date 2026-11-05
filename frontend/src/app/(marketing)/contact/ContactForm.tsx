"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { CONTACT_EMAIL } from "@/constants/app";

const topics = [
  "Product question",
  "Audit help",
  "Privacy request",
  "Partnership",
] as const;

type Topic = (typeof topics)[number];

const fieldClass =
  "mt-2 w-full rounded-xl border border-[#e5e7eb] bg-white px-3.5 py-2.5 text-sm text-[#111111] outline-none transition placeholder:text-[#9ca3af] focus:border-[#c4f542] focus:ring-2 focus:ring-[#c4f542]/40";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<Topic>(topics[0]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setError("Add your name so we know who to reply to.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Enter a real email address.");
      return;
    }
    if (trimmedMessage.length < 12) {
      setError("Add a short note — a sentence is enough.");
      return;
    }

    const subject = encodeURIComponent(`${topic} — ${trimmedName}`);
    const body = encodeURIComponent(
      `${trimmedMessage}\n\n— ${trimmedName}\n${trimmedEmail}`,
    );
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setError("");
    setSent(true);
  }

  if (sent) {
    return (
      <div className="rounded-[1.5rem] border border-[#c4f542] bg-[#f4f5f3] p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#111111]">Message ready</p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#111111]">
          Your email app should open with this note.
        </h2>
        <p className="mt-3 text-sm leading-6 text-[#6b7280]">
          If it does not, write {CONTACT_EMAIL} and mention {topic.toLowerCase()}. We reply to the
          address you entered, {email.trim()}.
        </p>
        <button
          type="button"
          className="mt-6 text-sm font-semibold text-[#111111] underline decoration-[#c4f542] decoration-2 underline-offset-4"
          onClick={() => setSent(false)}
        >
          Edit message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="rounded-[1.5rem] border border-[#e5e7eb] bg-white p-6 sm:p-8" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-[#111111]">
          Name
          <input
            className={fieldClass}
            name="name"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your name"
            required
          />
        </label>
        <label className="block text-sm font-semibold text-[#111111]">
          Email
          <input
            className={fieldClass}
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@store.com"
            required
          />
        </label>
      </div>

      <label className="mt-5 block text-sm font-semibold text-[#111111]">
        Topic
        <select
          className={fieldClass}
          name="topic"
          value={topic}
          onChange={(event) => setTopic(event.target.value as Topic)}
        >
          {topics.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>

      <label className="mt-5 block text-sm font-semibold text-[#111111]">
        Message
        <textarea
          className={`${fieldClass} min-h-36 resize-y`}
          name="message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="What should we look at?"
          required
        />
      </label>

      {error ? (
        <p className="mt-4 text-sm font-medium text-[#b91c1c]" role="alert">
          {error}
        </p>
      ) : null}

      <div className="mt-6">
        <Button type="submit">Send message</Button>
      </div>
    </form>
  );
}
