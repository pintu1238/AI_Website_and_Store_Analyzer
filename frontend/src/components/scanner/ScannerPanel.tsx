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

  void embedded;

  return (
    <div
      className={cn(
        "dash-in dash-d1 overflow-hidden",
        "app-scanner-inner",
        className,
      )}
    >
      <div className="relative border-b border-[#e5e7eb] bg-white px-4 py-4 dark:border-[#333338] dark:bg-[#171717] sm:px-6 sm:py-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-[#111111] sm:text-lg dark:text-[#fafafa]">
              {toHeadingCase("Shopify store scanner")}
            </h2>
            <p className="mt-1 text-sm leading-5 text-[#6b7280] dark:text-[#a1a1aa]">
              {toHeadingCase(
                "Queue a conversion checklist. Progress updates live, then open the full report.",
              )}
            </p>
          </div>
          <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-[#e5e7eb] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#111111] dark:border-[#3f3f46] dark:bg-[#141416] dark:text-[#e4e4e7]">
            <Globe className="h-3.5 w-3.5" {...lucideDefaults} />
            {toHeadingCase("~2–5 min typical")}
          </span>
        </div>
      </div>

      {prefilled && (
        <div className="flex flex-col gap-2 border-b border-[#e5e7eb] bg-[#f4f5f3] px-4 py-3 text-sm text-[#6b7280] dark:border-[#333338] dark:bg-[#141416] dark:text-[#a1a1aa] sm:flex-row sm:flex-wrap sm:items-center sm:gap-2 sm:px-6">
          <div className="flex min-w-0 items-start gap-2">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#111111] dark:text-[#e4e4e7]" {...lucideDefaults} />
            <span className="min-w-0 leading-5">
              {toHeadingCase(
                "URL pre-filled from your link — edit if needed, then start the scan.",
              )}
            </span>
          </div>
          <button
            type="button"
            className="self-start text-xs font-semibold text-[#111111] underline underline-offset-2 dark:text-[#fafafa] sm:ml-auto sm:self-center"
            onClick={() => setPrefilled(false)}
          >
            {toHeadingCase("Dismiss")}
          </button>
        </div>
      )}

      <div
        className={cn(
          "mx-4 mt-4 px-3.5 py-3.5 sm:mx-6 sm:px-5 sm:py-4",
          scannerTheme.outlineInsetMuted,
        )}
      >
        <div className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#6b7280] dark:text-[#a1a1aa]" {...lucideDefaults} />
          <div className="min-w-0">
            <p className="text-[10px] font-semibold text-[#6b7280] dark:text-[#a1a1aa]">
              {toHeadingCase("Before you scan")}
            </p>
            <ul className={cn("mt-2 space-y-1.5 text-[13px] leading-5 sm:text-sm sm:leading-6", scannerTheme.body)}>
              {eligibility.map((line) => (
                <li key={line} className="break-words">
                  {toHeadingCase(line)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-4 p-4 pb-5 sm:space-y-5 sm:p-6 sm:pb-7 lg:p-7">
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
          className="min-w-0"
        />

        <div className="flex flex-col gap-2 min-[480px]:flex-row min-[480px]:flex-wrap min-[480px]:items-stretch min-[480px]:gap-3">
          <Button
            type="submit"
            size="lg"
            className="h-12 min-h-12 w-full min-[480px]:w-auto min-[480px]:min-w-[10.5rem]"
            disabled={loading}
          >
            {loading ? "Starting scan…" : "Start store scan"}
          </Button>
          <Button
            href={ROUTES.websites}
            variant="secondary"
            size="lg"
            className="h-12 min-h-12 w-full min-[480px]:w-auto"
          >
            Manage stores
          </Button>
          <Button
            href={ROUTES.tools}
            variant="secondary"
            size="lg"
            className="h-12 min-h-12 w-full justify-center px-5 min-[480px]:w-auto"
          >
            Single-page tools
          </Button>
        </div>

        <p className="text-xs leading-5 text-[#6b7280] dark:text-[#a1a1aa]" aria-live="polite">
          {loading
            ? toHeadingCase("Queuing audit — checklist checks across 4 groups.")
            : toHeadingCase("We save the store to your workspace when you submit.")}
        </p>
      </form>

      {message && (
        <div className="border-t border-[#e5e7eb] bg-[#fafaf9] px-4 py-4 text-sm text-[#111111] dark:border-[#333338] dark:bg-[#141416] dark:text-[#fafafa] sm:px-6">
          {message}
        </div>
      )}
      {error && (
        <div
          className="border-t border-[#e5e7eb] bg-red-50 px-4 py-4 text-sm text-red-700 dark:border-[#333338] dark:bg-red-950/30 dark:text-red-300 sm:px-6"
          role="alert"
        >
          {error}
        </div>
      )}
    </div>
  );
}
