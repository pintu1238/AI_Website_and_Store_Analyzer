"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

import { createWebsite, fetchWebsites, type Website } from "@/api/websites";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { ROUTES } from "@/constants/routes";

export default function WebsitesPage() {
  const [items, setItems] = useState<Website[]>([]);
  const [url, setUrl] = useState("https://");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    setSubmitting(true);
    setError(null);
    try {
      await createWebsite({
        url,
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

  return (
    <AppShell title="Websites" description="Manage tracked websites in your account">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">Add website</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            URLs are validated and stored per user account.
          </p>

          <form onSubmit={onSubmit} className="mt-5 space-y-4">
            <Input
              label="Website URL"
              name="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
            />
            <Input
              label="Display name (optional)"
              name="display_name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="My main site"
            />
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
              {items.length} total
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
                  <p className="font-medium text-[var(--foreground)]">
                    {site.display_name ?? site.domain}
                  </p>
                  <a
                    href={site.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 block truncate text-sm text-[var(--primary)] hover:underline"
                  >
                    {site.url}
                  </a>
                  <p className="mt-2 text-xs text-[var(--muted)]">
                    Added {new Date(site.created_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AppShell>
  );
}