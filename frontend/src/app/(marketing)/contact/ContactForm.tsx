"use client";

import { Check, ChevronDown, Mail, MessageSquareText, User } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/Button";
import { CONTACT_EMAIL } from "@/constants/app";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const topics = [
  "Product question",
  "Audit help",
  "Privacy request",
  "Partnership",
] as const;

type Topic = (typeof topics)[number];

const fieldShell =
  "mt-2 flex w-full items-center gap-2.5 rounded-[2px] border border-[#e5e7eb] bg-[#fafaf9] px-3.5 py-3 text-sm text-[#111111] outline-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-[#9ca3af] focus-within:border-[#c4f542] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#c4f542]/35 dark:border-[#333338] dark:bg-[#141416] dark:text-[#fafafa] dark:focus-within:border-[#c4f542]";

const inputBare =
  "min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-[#111111] outline-none placeholder:text-[#9ca3af] dark:text-[#fafafa]";

function TopicDropdown({
  value,
  onChange,
}: {
  value: Topic;
  onChange: (topic: Topic) => void;
}) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const [shown, setShown] = useState(false);
  const [open, setOpen] = useState(false);

  function clearCloseTimer() {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }

  function openMenu() {
    clearCloseTimer();
    setShown(true);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setOpen(true));
    });
  }

  function closeMenu() {
    setOpen(false);
    clearCloseTimer();
    closeTimer.current = window.setTimeout(() => setShown(false), 220);
  }

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  useEffect(() => {
    if (!shown) return;

    function onPointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) closeMenu();
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") closeMenu();
    }

    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [shown]);

  return (
    <div ref={rootRef} className="relative">
      <label id={`${listId}-label`} className="text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
        Topic <span className="text-[#b91c1c]">*</span>
      </label>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`Topic, ${value}`}
        onClick={() => (open ? closeMenu() : openMenu())}
        className={cn(
          fieldShell,
          "w-full justify-between text-left font-medium",
          open && "border-[#c4f542] bg-white ring-2 ring-[#c4f542]/35",
        )}
      >
        <span className="inline-flex items-center gap-2.5">
          <MessageSquareText className="h-4 w-4 shrink-0 text-[#6b7280]" aria-hidden />
          {toHeadingCase(value)}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-[#6b7280] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            open && "rotate-180",
          )}
          aria-hidden
        />
      </button>

      {shown ? (
        <ul
          id={listId}
          role="listbox"
          aria-label="Topic"
          className={cn("contact-topic-panel", open && "contact-topic-panel--open")}
        >
          {topics.map((item, index) => {
            const active = item === value;
            return (
              <li key={item}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  style={{ animationDelay: `${index * 42}ms` }}
                  className={cn("contact-topic-option", active && "contact-topic-option--active")}
                  onClick={() => {
                    onChange(item);
                    closeMenu();
                  }}
                >
                  <span>{toHeadingCase(item)}</span>
                  <Check
                    className={cn("h-4 w-4 shrink-0", active ? "opacity-100" : "opacity-0")}
                    strokeWidth={2.5}
                    aria-hidden
                  />
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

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
      <div className="contact-form flex h-full flex-col rounded-[2px] border border-[#c4f542] bg-white p-6 shadow-[0_18px_50px_rgba(17,17,17,0.06)] dark:bg-[#18181b] sm:p-8">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] bg-[#c4f542] text-lg font-semibold text-[#111111]">
          ✓
        </span>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[#6b7280]">
          {toHeadingCase("Message ready")}
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
          Your email app should open with this note.
        </h2>
        <p className="mt-3 max-w-md text-sm leading-6 text-[#6b7280]">
          If it does not, write {CONTACT_EMAIL} and mention {topic.toLowerCase()}. We reply to{" "}
          {email.trim()}.
        </p>
        <button
          type="button"
          className="mt-6 text-sm font-semibold text-[#111111] underline decoration-[#c4f542] decoration-2 underline-offset-4 dark:text-[#fafafa]"
          onClick={() => setSent(false)}
        >
          {toHeadingCase("Edit message")}
        </button>
      </div>
    );
  }

  return (
    <form
      id="write"
      onSubmit={onSubmit}
      className="contact-form flex h-full min-h-0 flex-col rounded-[2px] border border-[#e5e7eb] bg-white p-5 shadow-[0_18px_50px_rgba(17,17,17,0.06)] dark:border-[#333338] dark:bg-[#18181b] sm:p-7 lg:p-8"
      noValidate
    >
      <h2 className="text-2xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
        {toHeadingCase("Get in touch with us")}
      </h2>
      <p className="mt-2 max-w-lg text-sm leading-6 text-[#6b7280]">
        Everything marked with an asterisk is needed before we can reply. Nothing is saved on this
        page — send opens your email app with the note already filled in.
      </p>

      <div className="mt-7">
        <TopicDropdown value={topic} onChange={setTopic} />
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
          Name <span className="text-[#b91c1c]">*</span>
          <span className={fieldShell}>
            <User className="h-4 w-4 shrink-0 text-[#6b7280]" aria-hidden />
            <input
              className={inputBare}
              name="name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
              required
            />
          </span>
        </label>
        <label className="block text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
          Email <span className="text-[#b91c1c]">*</span>
          <span className={fieldShell}>
            <Mail className="h-4 w-4 shrink-0 text-[#6b7280]" aria-hidden />
            <input
              className={inputBare}
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@store.com"
              required
            />
          </span>
        </label>
      </div>

      <label className="mt-5 flex min-h-0 flex-1 flex-col text-sm font-semibold text-[#111111] dark:text-[#fafafa]">
        Message <span className="text-[#b91c1c]">*</span>
        <textarea
          className={cn(
            "mt-2 min-h-44 w-full flex-1 resize-y rounded-[2px] border border-[#e5e7eb] bg-[#fafaf9] px-3.5 py-3 text-sm font-normal text-[#111111] outline-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-[#9ca3af] focus:border-[#c4f542] focus:bg-white focus:ring-2 focus:ring-[#c4f542]/35 dark:border-[#333338] dark:bg-[#141416] dark:text-[#fafafa] lg:min-h-[14rem]",
          )}
          name="message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Store URL, the page that looked wrong, and what the report showed."
          required
        />
      </label>

      {error ? (
        <p className="mt-4 text-sm font-medium text-[#b91c1c]" role="alert">
          {error}
        </p>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button type="submit" className="w-full sm:w-auto">
          {toHeadingCase("Send message")} →
        </Button>
        <p className="text-xs leading-5 text-[#6b7280]">Addressed to {CONTACT_EMAIL}</p>
      </div>
    </form>
  );
}
