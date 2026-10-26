"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

import { createWebsite } from "@/api/websites";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ROUTES } from "@/constants/routes";

export function ScannerPanel() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [url, setUrl] = useState("https://");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fromQuery = searchParams.get("url");
    if (fromQuery) {
      setUrl(fromQuery);
    }
  }, [searchParams]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const website = await createWebsite({ url: url.trim() });
      setMessage(`Website saved: ${website.domain}. Audit queue arrives on Day 6.`);
      router.replace(`${ROUTES.scanner}?url=${encodeURIComponent(website.url)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save website");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--background)] shadow-sm">
      <div className="border-b border-[var(--border)] bg-gradient-to-r from-[var(--primary-soft)] to-transparent px-6 py-5">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">Website URL Scanner</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Save a website to your account. Full audit jobs start on Day 6.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4 p-6">
        <Input
          label="Website URL"
          name="url"
          type="url"
          required
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://example.com"
        />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" size="md" disabled={loading}>
            {loading ? "Saving..." : "Save & prepare audit"}
          </Button>
          <Button href={ROUTES.websites} variant="secondary" size="md">
            Manage websites
          </Button>
        </div>
      </form>

      {message && (
        <div className="border-t border-[var(--border)] bg-emerald-50 px-6 py-4 text-sm text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div className="border-t border-[var(--border)] bg-red-50 px-6 py-4 text-sm text-red-700">
          {error}
        </div>
      )}
    </div>
  );
}