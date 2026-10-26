"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useState } from "react";

import {
  archiveWebsite,
  createWebsite,
  fetchWebsites,
  websiteDetailPath,
  type Website,
} from "@/api/websites";
import { IconScanner, IconWebsites } from "@/components/icons/NavIcons";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import {
  stripRedundantUrlSchemes,
  validateWebsiteUrlInput,
} from "@/utils/urlValidation";

function siteMark(domain: string) {
  const clean = domain.replace(/^www\./i, "").replace(/[^a-z0-9]/gi, "");
  return (clean.slice(0, 2) || "W").toUpperCase();
}

function formatAdded(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function WebsitesClient() {
  const [items, setItems] = useState<Website[]>([]);
  const [url, setUrl] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);

  const loadWebsites = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWebsites();
      setItems(data.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load stores");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWebsites();
  }, [loadWebsites]);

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
      await loadWebsites();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add store");
    } finally {
      setSubmitting(false);
    }
  }

  async function onQuickArchive(site: Website) {
    const confirmed = window.confirm(
      `Archive "${site.display_name ?? site.domain}"? You can add it again later.`,
    );
    if (!confirmed) return;
    try {
      await archiveWebsite(site.id);
      await loadWebsites();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Archive failed");
    }
  }

  return (
    <AppShell title="Reports" description="Tracked storefronts in your workspace">
      <section className="dash-in relative overflow-hidden border border-[#1b211814] bg-white px-5 py-6 sm:px-8 sm:py-7">
        <div className="pointer-events-none absolute -right-16 -top-20 h-[200px] w-[200px] rounded-full bg-[#505b3b]/15 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#687064]">
              Store inventory
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#1b2118] sm:text-[2.1rem]">
              Your tracked stores
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#687064]">
              Save Shopify and D2C storefronts you audit often. Start scans from the scanner or open
              a store to manage labels and archive old URLs.
            </p>
          </div>
          <Button
            href={ROUTES.scanner}
            variant="secondary"
            size="md"
            className="inline-flex shrink-0 items-center gap-2"
          >
            <IconScanner className="h-4 w-4" />
            Open store scanner
          </Button>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
        <section className="dash-in dash-d1 border border-[#1b211814] bg-white p-6 sm:p-7">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#505b3b] text-[#f7f9f4]">
              <span className="text-xl font-semibold leading-none">+</span>
            </span>
            <div>
              <h2 className="text-lg font-semibold text-[#1b2118]">Add a store</h2>
              <p className="mt-1 text-sm text-[#687064]">
                Public URL only — validated before save.
              </p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-[#1b2118]">Store URL</span>
              <div className="flex items-center gap-2 rounded-xl border border-[#1b211814] bg-[#f7f9f4]/90 px-3 focus-within:border-[#505b3b] focus-within:ring-2 focus-within:ring-[#c8f542]/35">
                <IconWebsites className="h-4 w-4 shrink-0 text-[#687064]" />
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
                  className="h-12 w-full bg-transparent text-sm text-[#1b2118] outline-none placeholder:text-[#687064]"
                />
              </div>
            </label>

            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-[#1b2118]">Label (optional)</span>
              <input
                name="display_name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Flagship storefront"
                className="h-12 w-full rounded-xl border border-[#1b211814] bg-white px-4 text-sm text-[#1b2118] outline-none transition placeholder:text-[#687064] focus:border-[#505b3b] focus:ring-2 focus:ring-[#c8f542]/35"
              />
            </label>

            {fieldError && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {fieldError}
              </p>
            )}
            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? "Saving…" : "Save to workspace"}
            </Button>
          </form>
        </section>

        <section className="dash-in dash-d2 border border-[#1b211814] bg-white p-6 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-[#1b2118]">Active stores</h2>
              <p className="mt-0.5 text-sm text-[#687064]">
                {loading ? "Loading…" : `${items.length} saved in this account`}
              </p>
            </div>
            <Link
              href={ROUTES.history}
              className="rounded-full bg-[#f3f6ea] px-3 py-1 text-[12px] font-semibold text-[#505b3b] transition hover:bg-[#e8f3c8]"
            >
              Reports hub →
            </Link>
          </div>

          {loading ? (
            <div className="mt-8 space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse rounded-[18px] border border-[#1b211814] bg-[#f7f9f4]/80"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="mt-8 rounded-[20px] border border-dashed border-[#1b211828] bg-[#f7f9f4] px-6 py-10 text-center">
              <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#637a1c] ring-1 ring-[#1b211814]">
                <IconWebsites className="h-5 w-5" />
              </span>
              <p className="mt-4 text-base font-semibold text-[#1b2118]">No stores yet</p>
              <p className="mt-1 text-sm text-[#687064]">
                Add a URL on the left or run your first scan.
              </p>
              <Button href={ROUTES.scanner} size="sm" className="mt-5">
                Open scanner
              </Button>
            </div>
          ) : (
            <ul className="mt-6 space-y-3">
              {items.map((site, index) => (
                <li
                  key={site.id}
                  className={cn(
                    "group rounded-[18px] border border-[#1b211814] bg-[#f7f9f4]/60 p-4 transition hover:border-[#505b3b]/35 hover:bg-white",
                    `dash-d${Math.min(index + 1, 5)}`,
                  )}
                >
                  <div className="flex gap-3 sm:gap-4">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#505b3b] text-sm font-semibold text-[#f7f9f4]">
                      {siteMark(site.domain)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={websiteDetailPath(site.id)}
                        className="text-base font-semibold text-[#1b2118] hover:text-[#516416]"
                      >
                        {site.display_name ?? site.domain}
                      </Link>
                      <p className="mt-0.5 truncate text-sm text-[#687064]">{site.url}</p>
                      <p className="mt-1.5 text-xs text-[#687064]">Added {formatAdded(site.created_at)}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Link
                          href={websiteDetailPath(site.id)}
                          className="inline-flex h-9 items-center justify-center rounded-full border border-[#1b211828] bg-white px-4 text-[12px] font-medium text-[#1b2118] hover:bg-[#f7f9f4]"
                        >
                          Manage
                        </Link>
                        <a
                          href={site.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 items-center justify-center gap-1 rounded-full border border-[#1b211828] bg-white px-3 text-[12px] font-medium text-[#687064] hover:text-[#1b2118]"
                        >
                          Visit 
                        </a>
                        <button
                          type="button"
                          onClick={() => void onQuickArchive(site)}
                          className="inline-flex h-9 items-center justify-center rounded-full border border-red-200 bg-white px-4 text-[12px] font-medium text-red-700 hover:bg-red-50"
                        >
                          Archive
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}