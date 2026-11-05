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
import { scannerTheme } from "@/components/scanner/scannerTheme";
import { cn } from "@/lib/utils";
import {
  stripRedundantUrlSchemes,
  validateWebsiteUrlInput,
} from "@/utils/urlValidation";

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
      setUrl(stripRedundantUrlSchemes(fromQuery));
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
        "app-scanner-inner",
        className,
      )}
    >
      <div className="relative border-b border-[#e5e7eb] bg-white px-6 py-6">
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

      <div className={cn("mx-6 mb-4 mt-4 px-4 py-4 sm:mx-7 sm:px-5", scannerTheme.outlineInsetMuted)}>
        <div className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#6b7280]" {...lucideDefaults} />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6b7280]">
              {toHeadingCase("Before you scan")}
            </p>
            <ul className={cn("mt-2 space-y-1 text-sm leading-6", scannerTheme.body)}>
              {eligibility.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-5 p-6 sm:p-7">
        <div className={cn("rounded-[10px] border border-[#e5e7eb] bg-white p-4")}>
          <Input
            label="Shopify store URL"
            name="url"
            type="url"
            inputMode="url"
            autoComplete="url"
            required
            value={url}
            onChange={(e) => setUrl(stripRedundantUrlSchemes(e.target.value))}
            onPaste={(e) => {
              const pasted = e.clipboardData.getData("text").trim();
              if (!pasted) return;
              e.preventDefault();
              const cleaned = stripRedundantUrlSchemes(pasted);
              setUrl(
                /^https?:\/\//i.test(cleaned)
                  ? cleaned
                  : `https://${cleaned.replace(/^\/+/, "")}`,
              );
            }}
            placeholder="https://your-store.myshopify.com"
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" size="md" className="min-w-[10.5rem]" disabled={loading}>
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
        <div className="border-t border-[#e5e7eb] bg-[#fafaf9] px-6 py-4 text-sm text-[#111111]">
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