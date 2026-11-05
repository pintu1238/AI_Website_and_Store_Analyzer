"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { auditProgressPath, startWebsiteAudit } from "@/api/audits";
import { createWebsite } from "@/api/websites";
import { IconGlobe } from "@/components/icons/UiIcons";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";
import {
  stripRedundantUrlSchemes,
  validateWebsiteUrlInput,
} from "@/utils/urlValidation";

type HeroScanFormProps = {
  compact?: boolean;
};

export function HeroScanForm({ compact = false }: HeroScanFormProps) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) return;
    setError(null);

    const destination = `${ROUTES.scanner}?url=${encodeURIComponent(trimmed)}`;

    if (!isAuthenticated) {
      router.push(
        `${ROUTES.signup}?next=${encodeURIComponent(destination)}&url=${encodeURIComponent(trimmed)}`,
      );
      return;
    }

    const validation = validateWebsiteUrlInput(trimmed);
    if (!validation.valid) {
      setError(validation.message);
      return;
    }

    setSubmitting(true);
    try {
      const website = await createWebsite({ url: validation.normalized });
      const audit = await startWebsiteAudit(website.id);
      router.push(auditProgressPath(audit.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start scan");
      router.push(destination);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className={cn(
        "w-full",
        !compact && "mx-auto mt-10 max-w-2xl max-sm:px-1",
        compact && "max-sm:min-w-0",
      )}
    >
      <form
        onSubmit={onSubmit}
        className={cn(
          "flex w-full flex-col gap-2 rounded-[1.25rem] border border-[#e5e7eb] bg-white p-1.5 dark:border-[#3f3f46] dark:bg-[#141416]",
          "max-sm:shadow-[0_12px_32px_rgba(17,17,17,0.08)] dark:max-sm:shadow-[0_8px_22px_rgba(0,0,0,0.35)]",
          "sm:flex-row sm:items-center sm:gap-2 sm:rounded-full sm:p-1.5",
          !compact && "sm:shadow-[0_18px_50px_rgba(17,17,17,0.08)] dark:sm:shadow-[0_8px_22px_rgba(0,0,0,0.4)]",
          compact &&
            "max-sm:border-[#d4d4d8] max-sm:shadow-[0_8px_22px_rgba(17,17,17,0.06)] sm:shadow-[0_14px_44px_rgba(0,0,0,0.22)] dark:max-sm:border-[#3f3f46] dark:sm:shadow-[0_6px_18px_rgba(0,0,0,0.45)]",
        )}
      >
        <div className="flex min-h-[3rem] min-w-0 flex-1 items-center gap-2.5 rounded-[0.9rem] bg-[#f4f5f3] px-3 py-0.5 dark:bg-[#1c1c1f] sm:min-h-0 sm:rounded-none sm:bg-transparent sm:px-3 sm:py-0 dark:sm:bg-transparent">
          <IconGlobe className="h-[1.125rem] w-[1.125rem] shrink-0 text-[#6b7280] dark:text-[#a1a1aa] sm:h-4 sm:w-4" />
          <input
            required
            type="url"
            inputMode="url"
            autoComplete="url"
            value={url}
            onChange={(e) => setUrl(stripRedundantUrlSchemes(e.target.value))}
            onPaste={(e) => {
              const pasted = e.clipboardData.getData("text").trim();
              if (!pasted) return;
              e.preventDefault();
              setUrl(stripRedundantUrlSchemes(pasted));
            }}
            placeholder="https://your-website.com"
            className="h-12 w-full min-w-0 bg-transparent text-base text-[#111111] outline-none placeholder:text-[#6b7280] dark:text-[#f4f4f5] dark:placeholder:text-[#71717a] sm:h-11 sm:text-sm"
            aria-label="Website URL"
          />
        </div>
        <Button
          type="submit"
          size="md"
          className="h-12 w-full min-h-[3rem] shrink-0 rounded-[0.9rem] text-[15px] font-semibold tracking-tight shadow-[0_10px_28px_rgba(196,245,66,0.32)] dark:shadow-[0_4px_14px_rgba(0,0,0,0.45)] sm:h-11 sm:min-h-0 sm:w-auto sm:min-w-[8.5rem] sm:rounded-full sm:text-sm sm:font-medium sm:shadow-none"
          disabled={isLoading || submitting}
        >
          {submitting ? toHeadingCase("Analyzing…") : `${toHeadingCase("Analyze")} →`}
        </Button>
      </form>

      {error && (
        <p className="mt-2.5 px-1 text-left text-sm text-red-600 sm:px-0 sm:text-center">{error}</p>
      )}
    </div>
  );
}
