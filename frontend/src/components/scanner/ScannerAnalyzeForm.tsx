"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { auditProgressPath, startWebsiteAudit } from "@/api/audits";
import { createWebsite } from "@/api/websites";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";
import {
  stripRedundantUrlSchemes,
  validateWebsiteUrlInput,
} from "@/utils/urlValidation";

type ScannerAnalyzeFormProps = {
  variant?: "banner" | "panel";
  className?: string;
  onError?: (message: string) => void;
  onMessage?: (message: string) => void;
};

export function ScannerAnalyzeForm({
  variant = "banner",
  className,
  onError,
  onMessage,
}: ScannerAnalyzeFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [url, setUrl] = useState("https://");
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    const fromQuery = searchParams.get("url");
    if (fromQuery) setUrl(stripRedundantUrlSchemes(fromQuery));
  }, [searchParams]);

  useEffect(() => {
    if (variant !== "banner") return;
    if (typeof window === "undefined") return;
    if (window.location.hash.replace(/^#/, "") !== "analyze") return;

    const input = document.getElementById("scanner-banner-url");
    if (!(input instanceof HTMLInputElement)) return;

    const timer = window.setTimeout(() => {
      input.scrollIntoView({ behavior: "smooth", block: "center" });
      input.focus({ preventScroll: true });
      input.select();
    }, 120);

    return () => window.clearTimeout(timer);
  }, [variant]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setLocalError(null);
    onError?.("");

    const validation = validateWebsiteUrlInput(url);
    if (!validation.valid) {
      setLocalError(validation.message);
      onError?.(validation.message);
      setLoading(false);
      return;
    }

    try {
      const website = await createWebsite({ url: validation.normalized });
      const audit = await startWebsiteAudit(website.id);
      onMessage?.(`Scan queued for ${website.domain}`);
      router.push(auditProgressPath(audit.id));
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to start scan";
      const unauthorized =
        /401|not authenticated|invalid or expired|unauthorized/i.test(msg);
      if (unauthorized) {
        const next = `${ROUTES.scanner}?url=${encodeURIComponent(validation.normalized)}`;
        router.push(`${ROUTES.login}?next=${encodeURIComponent(next)}`);
        return;
      }
      setLocalError(msg);
      onError?.(msg);
    } finally {
      setLoading(false);
    }
  }

  const isBanner = variant === "banner";

  if (isBanner) {
    return (
      <form
        id="analyze"
        onSubmit={onSubmit}
        className={cn("scanner-banner-form scroll-mt-28", className)}
      >
        <label className="scanner-banner-form__label" htmlFor="scanner-banner-url">
          {toHeadingCase("Shopify store URL")}
        </label>

        <div className="scanner-banner-form__shell">
          <div className="scanner-banner-form__field">
            <input
              id="scanner-banner-url"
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
              className="scanner-banner-form__input"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="scanner-banner-form__submit"
            aria-label={loading ? "Starting analysis" : "Start analysis"}
          >
            <span className="scanner-banner-form__submit-text">
              {loading ? "Starting…" : toHeadingCase("Start analysis")}
            </span>
          </button>
        </div>

        {localError && !onError ? (
          <p className="scanner-banner-form__error" role="alert">
            {localError}
          </p>
        ) : null}
      </form>
    );
  }

  return (
    <form onSubmit={onSubmit} className={cn("w-full min-w-0", className)}>
      <span className="mb-1.5 block text-sm font-medium text-[#111111] dark:text-[#f4f4f5]">
        {toHeadingCase("Shopify store URL")}
      </span>

      <div
        className={cn(
          "flex h-12 min-w-0 items-stretch overflow-hidden rounded-[2px] border border-[#e5e7eb] bg-white transition",
          "focus-within:border-[#c4f542] focus-within:ring-4 focus-within:ring-[rgba(196,245,66,0.28)]",
          "dark:border-[#3f3f46] dark:bg-[#141414] dark:focus-within:border-[#c4f542]",
          "dark:focus-within:ring-[rgba(196,245,66,0.2)]",
        )}
      >
        <div className="flex min-w-0 flex-1 items-center px-4">
          <input
            id="scanner-panel-url"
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
            aria-label="Shopify store URL"
            className="h-full w-full min-w-0 bg-transparent text-sm text-[#111111] outline-none placeholder:text-[#9ca3af] dark:text-[#fafafa] dark:placeholder:text-[#71717a]"
          />
        </div>
        <Button
          type="submit"
          size="lg"
          disabled={loading}
          className={cn(
            "app-page-banner__cta h-auto shrink-0 rounded-none border-0 px-5 text-sm font-semibold sm:min-w-[10.5rem] sm:px-6",
            "shadow-none hover:shadow-none hover:translate-y-0",
          )}
        >
          {loading ? "Starting…" : toHeadingCase("Start analysis")}
        </Button>
      </div>

      {localError && !onError ? (
        <p className="mt-2 text-xs text-red-600 dark:text-red-300" role="alert">
          {localError}
        </p>
      ) : null}
    </form>
  );
}
