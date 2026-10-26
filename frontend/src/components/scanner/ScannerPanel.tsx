"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

import { auditProgressPath, startWebsiteAudit } from "@/api/audits";
import { createWebsite } from "@/api/websites";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ROUTES } from "@/constants/routes";
import { validateWebsiteUrlInput } from "@/utils/urlValidation";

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

    const validation = validateWebsiteUrlInput(url);
    if (!validation.valid) {
      setError(validation.message);
      setLoading(false);
      return;
    }

    try {
      const website = await createWebsite({ url: validation.normalized });
      const audit = await startWebsiteAudit(website.id);
      setMessage(`Scan queued for ${website.domain}`);
      router.push(auditProgressPath(audit.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start scan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--background)] shadow-sm">
      <div className="border-b border-[var(--border)] bg-gradient-to-r from-[var(--primary-soft)] to-transparent px-6 py-5">
        <h2 className="text-lg font-semibold text-[var(--foreground)]">
          Shopify store scanner
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Save the store and queue a conversion checklist audit. Watch progress
          update live.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4 p-6">
        <Input
          label="Shopify store URL"
          name="url"
          type="url"
          required
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://your-store.myshopify.com"
        />
        <div className="flex flex-wrap gap-3">
          <Button type="submit" size="md" disabled={loading}>
            {loading ? "Starting..." : "Start store scan"}
          </Button>
          <Button href={ROUTES.websites} variant="secondary" size="md">
            Manage stores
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