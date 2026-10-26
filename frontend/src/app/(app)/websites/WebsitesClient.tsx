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
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { ROUTES } from "@/constants/routes";
import { validateWebsiteUrlInput } from "@/utils/urlValidation";

export default function WebsitesClient() {
  const [items, setItems] = useState<Website[]>([]);
  const [url, setUrl] = useState("https://");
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
      setError(err instanceof Error ? err.message : "Failed to load websites");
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
      setUrl("https://");
      setDisplayName("");
      await loadWebsites();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add website");
    } finally {
      setSubmitting(false);
    }
  }

  async function onQuickArchive(site: Website) {
    const confirmed = window.confirm(
      `Archive "${site.display_name ?? site.domain}"?`,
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
    <AppShell title="Websites" description="Manage tracked websites in your account">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">Add website</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Client + server URL validation before save.
          </p>

          <form onSubmit={onSubmit} className="mt-5 space-y-4">
            <Input
              label="Website URL"
              name="url"
              required
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setFieldError(null);
              }}
              placeholder="https://example.com"
            />
            <Input
              label="Display name (optional)"
              name="display_name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="My main site"
            />
            {fieldError && <p className="text-sm text-red-600">{fieldError}</p>}
            {error && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? "Saving..." : "Add website"}
            </Button>
          </form>
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">Your websites</h2>
            <span className="rounded-full bg-[var(--surface)] px-2 py-1 text-xs text-[var(--muted)]">
              {items.length} active
            </span>
          </div>

          {loading ? (
            <p className="mt-6 text-sm text-[var(--muted)]">Loading websites...</p>
          ) : items.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No websites yet"
                description="Add your first website using the form."
                actionLabel="Go to scanner"
                actionHref={ROUTES.scanner}
              />
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {items.map((site) => (
                <li
                  key={site.id}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <Link
                        href={websiteDetailPath(site.id)}
                        className="font-medium text-[var(--foreground)] hover:text-[var(--primary)]"
                      >
                        {site.display_name ?? site.domain}
                      </Link>
                      <p className="mt-1 truncate text-sm text-[var(--muted)]">{site.url}</p>
                      <p className="mt-2 text-xs text-[var(--muted)]">
                        Added {new Date(site.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col gap-2">
                      <Link
                        href={websiteDetailPath(site.id)}
                        className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--background)]"
                      >
                        Open
                      </Link>
                      <button
                        type="button"
                        onClick={() => void onQuickArchive(site)}
                        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                      >
                        Archive
                      </button>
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