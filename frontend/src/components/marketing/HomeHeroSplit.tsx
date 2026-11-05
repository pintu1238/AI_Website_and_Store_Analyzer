"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { auditProgressPath, startWebsiteAudit } from "@/api/audits";
import { createWebsite } from "@/api/websites";
import { IconGlobe } from "@/components/icons/UiIcons";
import { Container } from "@/components/layout/Container";
import { Reveal } from "@/components/motion/Reveal";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { stripRedundantUrlSchemes, validateWebsiteUrlInput } from "@/utils/urlValidation";

const PILLS = ["Search visibility", "Performance", "Accessibility", "UI/UX", "Best practices"] as const;

const METRICS = [
  { label: "Search Score", value: 72, bar: "bg-[#c4f542]" },
  { label: "Performance", value: 85, bar: "bg-[#84cc16]" },
  { label: "Accessibility", value: 58, bar: "bg-[#f59e0b]" },
  { label: "UI/UX", value: 91, bar: "home-hero-bar-ink" },
] as const;

const ISSUES = [
  { title: "Missing meta description on 4 pages", tag: "Search", tone: "text-[#3f6212]" },
  { title: "Images missing width/height attributes", tag: "Performance", tone: "text-[#3f6212]" },
  { title: "Low contrast ratio on navigation links", tag: "Accessibility", tone: "text-[#d97706]" },
  { title: "Mobile viewport correctly configured", tag: "UI/UX", tone: "text-[#111111]" },
] as const;

function ScoreRing() {
  const r = 32;
  const c = 2 * Math.PI * r;
  const filled = 0.76 * c;
  return (
    <div className="home-hero-ring flex w-full max-w-[9.5rem] flex-col items-center self-center rounded-[20px] px-3 py-3.5 sm:w-[9.25rem] sm:max-w-none sm:shrink-0 sm:self-auto sm:rounded-[22px] sm:py-4">
      <div className="relative h-[5rem] w-[5rem] sm:h-[6.5rem] sm:w-[6.5rem]">
        <svg viewBox="0 0 84 84" className="-rotate-90" aria-hidden>
          <circle cx="42" cy="42" r={r} fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="7" />
          <circle
            cx="42"
            cy="42"
            r={r}
            fill="none"
            stroke="#c4f542"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={`${filled} ${c}`}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-[1.75rem] font-semibold tabular-nums text-[#111111] dark:text-[#fafafa] sm:text-[2.45rem]">
          76
        </div>
      </div>
      <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#3f6212] dark:text-[#c4f542]">
        Health index
      </p>
    </div>
  );
}

function ReportCard() {
  return (
    <article className="home-hero-report w-full min-w-0 overflow-hidden rounded-[1.35rem] border border-[#e5e7eb] bg-white p-4 shadow-[0_24px_60px_rgba(17,17,17,0.06)] sm:rounded-[1.75rem] sm:p-6 md:rounded-[2rem] md:p-8 lg:p-9 dark:border-[#333338] dark:shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6b7280] sm:text-[11px]">
            Sample report
          </p>
          <p className="mt-1 break-words text-base font-semibold text-[#111111] dark:text-[#fafafa] sm:mt-1.5 sm:text-lg md:text-xl">
            example-store.com
          </p>
        </div>
        <span className="inline-flex w-fit max-w-full shrink-0 rounded-full bg-[#c4f542] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-[#0a0a0a] sm:px-3.5 sm:py-2 sm:text-[11px]">
          Overall health 76/100
        </span>
      </div>

      <div className="mt-5 flex flex-col items-stretch gap-5 sm:mt-7 sm:flex-row sm:items-center sm:gap-6 md:mt-8 md:gap-7">
        <ScoreRing />
        <ul className="min-w-0 flex-1 space-y-3.5 sm:space-y-4 md:space-y-5">
          {METRICS.map((row) => (
            <li key={row.label}>
              <div className="mb-1.5 flex items-center justify-between gap-2 text-xs sm:mb-2 sm:text-sm">
                <span className="min-w-0 truncate font-medium text-[#6b7280] dark:text-[#d4d4d8]">
                  {row.label}
                </span>
                <span className="shrink-0 tabular-nums text-[#6b7280] dark:text-[#d4d4d8]">
                  {row.value}
                  <span className="opacity-60">/100</span>
                </span>
              </div>
              <div className="home-hero-track h-2 overflow-hidden rounded-full sm:h-2.5">
                <div className={cn("h-full rounded-full", row.bar)} style={{ width: `${row.value}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 border-t border-[#e5e7eb] pt-4 dark:border-[#333338] sm:mt-7 sm:pt-5 md:mt-8">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#6b7280] sm:text-[11px]">
          Top issues found
        </p>
        <ul className="mt-3 space-y-3 sm:mt-4 sm:space-y-3.5">
          {ISSUES.map((issue) => (
            <li
              key={issue.title}
              className="flex flex-col gap-1.5 min-[400px]:flex-row min-[400px]:items-start min-[400px]:justify-between min-[400px]:gap-3 sm:items-center sm:gap-4"
            >
              <p className="min-w-0 text-[13px] leading-snug text-[#111111] dark:text-[#fafafa] sm:text-sm md:text-[15px]">
                {issue.title}
              </p>
              <span
                className={cn(
                  "shrink-0 text-[10px] font-semibold uppercase tracking-[0.12em] sm:text-[11px]",
                  issue.tone,
                  "dark:text-[#d4d4d8]",
                  issue.tag === "Accessibility" && "dark:text-[#fb923c]",
                  (issue.tag === "Search" || issue.tag === "Performance") && "dark:text-[#c4f542]",
                )}
              >
                {issue.tag}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function HomeHeroSplit() {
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
      router.push(`${ROUTES.signup}?next=${encodeURIComponent(destination)}&url=${encodeURIComponent(trimmed)}`);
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
    <section id="analyze" className="home-hero-banner home-band--black relative overflow-hidden">
      <Container size="wide" className="relative z-10 w-full py-[90px]">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-10 xl:gap-14">
          <Reveal className="max-w-[36rem]">
            <p className="text-[3.15rem] font-black leading-none tracking-[-0.045em] text-[#111111] sm:text-6xl lg:text-[4.35rem]">
              SignalCart
            </p>
            <p className="mt-5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b7280]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#c4f542]" aria-hidden />
              Attractive audits for high-converting storefronts
            </p>
            <h1 className="mt-5 text-[2rem] font-bold leading-[1.12] tracking-[-0.03em] text-[#111111] sm:text-[2.35rem] lg:text-[2.65rem]">
              AI-Powered Website Analysis & Search Visibility Audits
            </h1>
            <p className="mt-4 max-w-[38rem] text-[15px] leading-7 text-[#6b7280] sm:text-base">
              Run an automated website audit and get a breakdown of search visibility, performance, accessibility, and
              UI/UX. Actionable recommendations, ranked by impact.
            </p>

            <form
              onSubmit={onSubmit}
              className="mt-7 flex w-full flex-col gap-2 rounded-[1.4rem] border border-[#e5e7eb] bg-white p-2 shadow-[0_16px_40px_rgba(17,17,17,0.06)] sm:flex-row sm:items-center sm:rounded-full sm:p-1.5"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5 px-3">
                <IconGlobe className="h-4 w-4 shrink-0 text-[#111111]" />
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
                  aria-label="Website URL"
                  className="h-12 w-full min-w-0 bg-transparent text-[15px] outline-none sm:h-11"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading || submitting}
                className="inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-[#c4f542] px-6 text-[15px] font-semibold text-[#111111] transition hover:bg-[#b0e030] disabled:cursor-not-allowed disabled:opacity-60 sm:h-11"
              >
                {submitting ? "Analyzing…" : "Analyze →"}
              </button>
            </form>
            {error ? <p className="mt-2 px-2 text-sm text-[#dc2626]">{error}</p> : null}

            <ul className="mt-5 flex flex-wrap gap-2">
              {PILLS.map((pill) => (
                <li
                  key={pill}
                  className="rounded-full border border-[#e5e7eb] bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6b7280]"
                >
                  {pill}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={140} variant="up" amount={0.3} className="w-full">
            <ReportCard />
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
