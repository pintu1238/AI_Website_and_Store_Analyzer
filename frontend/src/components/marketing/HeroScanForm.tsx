"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { auditProgressPath, startWebsiteAudit } from "@/api/audits";
import { createWebsite } from "@/api/websites";
import { IconGlobe } from "@/components/icons/UiIcons";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { validateWebsiteUrlInput } from "@/utils/urlValidation";

const EXAMPLES = [
  { label: "example.com", url: "https://example.com" },
  { label: "web.dev", url: "https://web.dev" },
];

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
    <div className={cn(!compact && "mx-auto mt-10 max-w-2xl")}>
      <form
        onSubmit={onSubmit}
        className={cn(
          "flex flex-col gap-2 rounded-full border border-[#1b211814] bg-white p-1.5 sm:flex-row sm:items-center",
          !compact && "shadow-[0_18px_50px_rgba(27,33,24,0.08)]",
          compact && "shadow-[0_14px_44px_rgba(0,0,0,0.22)]",
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2 px-3">
          <IconGlobe className="text-[#687064]" />
          <input
            required
            type="url"
            inputMode="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://your-website.com"
            className="h-11 w-full bg-transparent text-sm text-[#1b2118] outline-none placeholder:text-[#687064]"
            aria-label="Website URL"
          />
        </div>
        <Button type="submit" size="md" className="sm:min-w-[8.5rem]" disabled={isLoading || submitting}>
          {submitting ? "Analyzing…" : "Analyze →"}
        </Button>
      </form>

      {!compact && (
        <p className="mt-3 text-center text-sm text-[#687064]">
          Try an example:{" "}
          {EXAMPLES.map((item, index) => (
            <span key={item.url}>
              <button
                type="button"
                className="font-medium text-[#1b2118] hover:underline"
                onClick={() => setUrl(item.url)}
              >
                {item.label}
              </button>
              {index === 0 ? "  " : null}
            </span>
          ))}
        </p>
      )}
      {error && <p className="mt-2 text-center text-sm text-red-600">{error}</p>}
    </div>
  );
}
