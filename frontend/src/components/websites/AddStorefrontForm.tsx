"use client";

import { FormEvent, useState } from "react";
import { Plus } from "lucide-react";

import { createWebsite } from "@/api/websites";
import { IconWebsites } from "@/components/icons/NavIcons";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { Button } from "@/components/ui/Button";
import {
  stripRedundantUrlSchemes,
  validateWebsiteUrlInput,
} from "@/utils/urlValidation";

type AddStorefrontFormProps = {
  /** Called after a store is saved successfully (e.g. refresh the list). */
  onSaved?: () => void | Promise<void>;
  className?: string;
};

/** Save a storefront URL to the workspace — used outside `/websites` when needed. */
export function AddStorefrontForm({ onSaved, className }: AddStorefrontFormProps) {
  const [url, setUrl] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldError(null);
    setError(null);
    const validation = validateWebsiteUrlInput(url);
    if (!validation.valid) {
      setFieldError(validation.message);
      return;
    }
    setSubmitting(true);
    try {
      await createWebsite({
        url: validation.normalized,
        display_name: displayName.trim() || undefined,
      });
      setUrl("");
      setDisplayName("");
      await onSaved?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add store");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={className}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#111111] text-[#c4f542]">
            <Plus className="h-4 w-4" {...lucideDefaults} />
          </span>
          <div>
            <h2 className="text-base font-semibold text-[#111111]">Add storefront</h2>
            <p className="text-xs text-[#6b7280]">Public URL · optional label</p>
          </div>
        </div>
      </div>
      <form
        onSubmit={onSubmit}
        className="mt-5 grid gap-3 lg:grid-cols-[1fr_13rem_auto] lg:items-end"
      >
        <label className="block min-w-0 space-y-1.5">
          <span className="text-xs font-medium text-[#6b7280]">Store URL</span>
          <div className="flex items-center gap-2 rounded-xl border border-[#e5e7eb] bg-white px-3 shadow-sm focus-within:border-[#c4f542] focus-within:ring-2 focus-within:ring-[#c4f542]/30">
            <IconWebsites className="h-4 w-4 shrink-0 text-[#6b7280]" />
            <input
              name="url"
              type="text"
              inputMode="url"
              required
              value={url}
              onChange={(e) => {
                setUrl(stripRedundantUrlSchemes(e.target.value));
                setFieldError(null);
              }}
              onPaste={(e) => {
                const pasted = e.clipboardData.getData("text");
                if (!pasted) return;
                e.preventDefault();
                setUrl(stripRedundantUrlSchemes(pasted));
                setFieldError(null);
              }}
              placeholder="your-store.myshopify.com"
              className="h-11 w-full min-w-0 bg-transparent text-sm text-[#111111] outline-none"
            />
          </div>
        </label>
        <label className="block min-w-0 space-y-1.5">
          <span className="text-xs font-medium text-[#6b7280]">Label</span>
          <input
            name="display_name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Optional"
            className="h-11 w-full rounded-xl border border-[#e5e7eb] bg-white px-3 text-sm text-[#111111] shadow-sm outline-none focus:border-[#c4f542] focus:ring-2 focus:ring-[#c4f542]/30"
          />
        </label>
        <Button type="submit" disabled={submitting} className="h-11 w-full lg:w-auto">
          {submitting ? "Saving…" : "Save store"}
        </Button>
      </form>
      {(fieldError || error) && (
        <div className="mt-3 space-y-2">
          {fieldError && <p className="text-sm text-red-600">{fieldError}</p>}
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
      )}
    </div>
  );
}