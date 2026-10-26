"use client";

import Link from "next/link";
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
  { label: "myshopify demo", url: "https://y9yn6k-me.myshopify.com" },
  { label: "shopify.com", url: "https://www.shopify.com" },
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
          "flex flex-col gap-2 rounded-full border border-[#e5e7eb] bg-white p-1.5 sm:flex-row sm:items-center",
          !compact && "shadow-[0_18px_50px_rgba(17,17,17,0.08)]",
          compact && "shadow-[0_14px_44px_rgba(0,0,0,0.22)]",
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2 px-3">
          <IconGlobe className="text-[#6b7280]" />
          <input
            required
            type="url"
            inputMode="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://your-website.com"
            className="h-11 w-full bg-transparent text-sm text-[#111111] outline-none placeholder:text-[#6b7280]"
            aria-label="Website URL"
          />
        </div>
        <Button type="submit" size="md" className="sm:min-w-[8.5rem]" disabled={isLoading || submitting}>
          {submitting ? "Analyzing…" : "Analyze →"}
        </Button>
      </form>

      {!compact && (
        <div className="mt-4 space-y-2 text-center text-sm text-[#6b7280]">
          <p>
            <Link
              href={ROUTES.sampleReport}
              className="font-semibold text-[#111111] underline decoration-[#111111]/35 underline-offset-4 hover:underline"
            >
              See a live teardown
            </Link>
            <span> — sample report, no login</span>
          </p>
          <p>
            Try an example:{" "}
            {EXAMPLES.map((item, index) => (
              <span key={item.url}>
                {index > 0 ? " · " : null}
                <button
                  type="button"
                  className="font-medium text-[#111111] hover:underline"
                  onClick={() => setUrl(item.url)}
                >
                  {item.label}
                </button>
              </span>
            ))}
          </p>
        </div>
      )}
      {compact ? (
        <p className="mt-3 text-center text-sm">
          <Link
            href={ROUTES.sampleReport}
            className="font-semibold text-[#c8f542] underline decoration-[#c8f542]/40 underline-offset-4 hover:text-white"
          >
            See a live teardown
          </Link>
        </p>
      ) : null}
      {error && <p className="mt-2 text-center text-sm text-red-600">{error}</p>}
    </div>
  );
}
