"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

import type { ExampleCatalogEntry } from "@/data/exampleTemplates";
import { EXAMPLE_STYLE_LABELS } from "@/data/exampleTemplates";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

type ExampleModalProps = {
  entry: ExampleCatalogEntry;
  open: boolean;
  onClose: () => void;
};

export function ExampleModal({ entry, open, onClose }: ExampleModalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const [activeId, setActiveId] = useState(entry.templates[0]?.id ?? "");

  useEffect(() => {
    if (!open) return;
    setActiveId(entry.templates[0]?.id ?? "");
  }, [open, entry]);

  useEffect(() => {
    if (!open) return;

    previouslyFocused.current = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => closeRef.current?.focus(), 0);
    const prevOverflow = document.body.style.overflow;
    const prevTouch = document.body.style.touchAction;
    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }

      if (
        (e.key === "ArrowRight" || e.key === "ArrowLeft") &&
        entry.templates.length > 1
      ) {
        const idx = entry.templates.findIndex((t) => t.id === activeId);
        if (idx < 0) return;
        e.preventDefault();
        const next =
          e.key === "ArrowRight"
            ? (idx + 1) % entry.templates.length
            : (idx - 1 + entry.templates.length) % entry.templates.length;
        setActiveId(entry.templates[next].id);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      document.body.style.touchAction = prevTouch;
      previouslyFocused.current?.focus?.();
    };
  }, [open, onClose, entry.templates, activeId]);

  if (!open) return null;

  const active =
    entry.templates.find((t) => t.id === activeId) ?? entry.templates[0];
  const Preview = active?.Preview;

  const modal = (
    <div
      className="fixed inset-0 z-[210] flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="presentation"
    >
      <button
        type="button"
        className="absolute inset-0 bg-[#111111]/55 backdrop-blur-[2px]"
        aria-label="Close examples"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-[211] flex h-[min(92dvh,100%)] max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-[var(--border)] bg-[var(--background)] shadow-2xl dark:border-[#333338] dark:bg-[#141416] dark:shadow-[0_24px_64px_rgba(0,0,0,0.65)] sm:h-auto sm:max-h-[min(88dvh,720px)] sm:rounded-2xl"
      >
        <header className="flex items-start justify-between gap-3 border-b border-[var(--border)] px-4 py-4 dark:border-[#333338] sm:px-5">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)] dark:text-[#d4d4d8]">
              Example · {entry.group}
            </p>
            <h2
              id={titleId}
              className="mt-1 text-lg font-semibold text-[var(--foreground)] dark:text-[#fafafa]"
            >
              {toHeadingCase(entry.label)}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] text-lg text-[var(--foreground)] hover:bg-[var(--surface)] dark:border-[#3f3f46] dark:text-[#fafafa] dark:hover:bg-[#1c1c1f] dark:hover:border-[#c4f542]/40"
            aria-label="Close"
          >
            ×
          </button>
        </header>

        <div className="space-y-2 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 dark:border-[#333338] dark:bg-[#1c1c1f] sm:px-5">
          <p className="text-xs leading-relaxed text-[var(--muted)] dark:text-[#d4d4d8]">
            <span className="font-semibold text-[var(--foreground)] dark:text-[#fafafa]">Where: </span>
            {toHeadingCase(entry.placement.summary)}
          </p>
          <p className="text-xs leading-relaxed text-[var(--muted)] dark:text-[#a1a1aa]">
            {entry.placement.detail}
          </p>
          <p className="text-xs leading-relaxed text-[var(--muted)] dark:text-[#a1a1aa]">
            <span className="font-semibold text-[var(--foreground)] dark:text-[#fafafa]">
              {toHeadingCase("Why it converts")}:{" "}
            </span>
            {entry.placement.why}
          </p>
        </div>

        {entry.templates.length > 0 ? (
          <>
            <div
              className="shrink-0 overflow-hidden border-b border-[var(--border)] px-4 py-3 sm:px-5"
              role="tablist"
              aria-label="Template styles"
            >
              <div className="flex flex-wrap gap-2">
                {entry.templates.map((t) => {
                  const selected = t.id === active?.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      title={t.title}
                      onClick={() => setActiveId(t.id)}
                      className={cn(
                        "inline-flex min-h-10 cursor-pointer items-center rounded-full px-3.5 py-2 text-xs font-semibold transition",
                        selected
                          ? "bg-[#111111] text-[var(--lime)] dark:bg-[#c4f542] dark:text-[#0a0a0a]"
                          : "border border-[var(--border)] bg-[var(--background)] text-[var(--muted)] hover:text-[var(--foreground)] dark:border-[#3f3f46] dark:bg-[#1c1c1f] dark:text-[#d4d4d8] dark:hover:border-[#c4f542]/40 dark:hover:text-[#fafafa]",
                      )}
                    >
                      {EXAMPLE_STYLE_LABELS[t.style]}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))] dark:bg-[#141416] sm:p-5">
              <div className="mb-3 space-y-1">
                <p className="text-sm font-medium text-[var(--foreground)] dark:text-[#fafafa]">
                  {active?.title ? toHeadingCase(active.title) : null}
                </p>
                {active?.pitch ? (
                  <p className="text-sm text-[var(--muted)] dark:text-[#a1a1aa]">
                    <span className="font-medium text-[var(--foreground)] dark:text-[#e4e4e7]">
                      {toHeadingCase("What you see")}:{" "}
                    </span>
                    {active.pitch}
                  </p>
                ) : null}
              </div>
              {Preview ? (
                <Preview />
              ) : (
                <p className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-4 py-8 text-center text-sm text-[var(--muted)]">
                  Preview component not wired for this variant yet.
                </p>
              )}
            </div>
          </>
        ) : (
          <div className="p-6 text-center">
            <p className="text-sm font-medium text-[var(--foreground)]">
              Templates unavailable
            </p>
            <p className="mt-2 text-sm text-[var(--muted)]">
              This checklist point is registered but has no visual mocks yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(modal, document.body);
}
