"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { AlertCircle, Globe, Info } from "lucide-react";

import { auditProgressPath, startWebsiteAudit } from "@/api/audits";
import { createWebsite } from "@/api/websites";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ROUTES } from "@/constants/routes";
import { CHECKLIST_TOTAL_POINTS } from "@/constants/shopifyChecklist";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";
import { validateWebsiteUrlInput } from "@/utils/urlValidation";

const eligibility = [
  "Public Shopify storefront only — no password or staff-only shops",
  "Scan stores you own or have permission to test",
  "Best results on home, product (PDP), and cart templates",
];

export function ScannerPanel({
  className,
  embedded,
}: {
  className?: string;
  embedded?: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [url, setUrl] = useState("https://");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  useEffect(() => {
    const fromQuery = searchParams.get("url");
    if (fromQuery) {
      setUrl(fromQuery);
      setPrefilled(true);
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
      const msg = err instanceof Error ? err.message : "Failed to start scan";
      const unauthorized =
        /401|not authenticated|invalid or expired|unauthorized/i.test(msg);
      if (unauthorized) {
        const next = `${ROUTES.scanner}?url=${encodeURIComponent(validation.normalized)}`;
        router.push(
          `${ROUTES.login}?next=${encodeURIComponent(next)}`,
        );
        return;
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className={cn(
        "dash-in dash-d1 overflow-hidden",
        embedded ? "app-scanner-inner" : "app-scanner-inner app-workspace",
        className,
      )}
    >
      <div className="relative border-b border-[#e5e7eb] bg-gradient-to-r from-[#eef6c4] via-[#f4f5f3] to-white px-6 py-6">
        <div
          className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#c4f542]/25 blur-3xl"
          aria-hidden
        />
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#111111]">
              {toHeadingCase("Shopify store scanner")}
            </h2>
            <p className="mt-1 text-sm text-[#6b7280]">
              Queue a {CHECKLIST_TOTAL_POINTS}-point conversion checklist. Progress updates live, then
              open the full report.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e5e7eb] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#111111]">
            <Globe className="h-3.5 w-3.5" {...lucideDefaults} />
            ~2–5 min typical
          </span>
        </div>
      </div>

      {prefilled && (
        <div className="flex flex-wrap items-center gap-2 border-b border-[#e5e7eb] bg-[#f4f5f3] px-6 py-3 text-sm text-[#6b7280]">
          <Info className="h-4 w-4 shrink-0 text-[#111111]" {...lucideDefaults} />
          URL pre-filled from your link — edit if needed, then start the scan.
          <button
            type="button"
            className="ml-auto text-xs font-semibold text-[#111111] underline underline-offset-2"
            onClick={() => setPrefilled(false)}
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="border-b border-[#e5e7eb] bg-[#111111] px-6 py-4 text-[#f4f5f3]">
        <div className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#c4f542]" {...lucideDefaults} />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#c8d4b8]">
              {toHeadingCase("Before you scan")}
            </p>
            <ul className="mt-2 space-y-1 text-sm leading-6 text-[#e5e7eb]">
              {eligibility.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-5 p-6 sm:p-7">
        <div className="rounded-2xl border border-[#e5e7eb] bg-[#fafaf9] p-4">
          <Input
            label="Shopify store URL"
            name="url"
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://your-store.myshopify.com"
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" size="md" className="min-w-[10.5rem] shadow-[0_8px_24px_rgba(196,245,66,0.35)]" disabled={loading}>
            {loading ? "Starting scan…" : "Start store scan"}
          </Button>
          <Button href={ROUTES.websites} variant="secondary" size="md">
            Manage stores
          </Button>
          <Button href={ROUTES.tools} variant="ghost" size="md" className="text-[#6b7280]">
            Single-page tools
          </Button>
        </div>
        <p className="text-xs text-[#6b7280]" aria-live="polite">
          {loading
            ? `Queuing audit — ${CHECKLIST_TOTAL_POINTS} checklist checks across 4 groups.`
            : "We save the store to your workspace when you submit."}
        </p>
      </form>

      {message && (
        <div className="border-t border-[#e5e7eb] bg-[#eef6c4] px-6 py-4 text-sm text-[#111111]">
          {message}
        </div>
      )}
      {error && (
        <div
          className="border-t border-[#e5e7eb] bg-red-50 px-6 py-4 text-sm text-red-700"
          role="alert"
        >
          {error}
        </div>
      )}
    </div>
  );
}