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
import { formatAuditNarrative } from "@/lib/headingCase";
import { cn } from "@/lib/utils";
import { stripRedundantUrlSchemes, validateWebsiteUrlInput } from "@/utils/urlValidation";

const PILLS = ["Search Visibility", "Performance", "Accessibility", "UI/UX", "Best Practices"] as const;

const HERO_EYEBROW = "Attractive Audits for High-Converting Storefronts";
const HERO_TITLE = "AI-Powered Website Analysis & Search Visibility Audits";
const HERO_BODY =
  "Run an automated website audit and get a breakdown of search visibility, performance, accessibility, and UI/UX. Actionable recommendations, ranked by impact.";

const METRICS = [
  { label: "Search Score", value: 72, bar: "bg-[#c4f542]" },
  { label: "Performance", value: 85, bar: "bg-[#84cc16]" },
  { label: "Accessibility", value: 58, bar: "bg-[#f59e0b]" },
  { label: "UI/UX", value: 91, bar: "home-hero-bar-ink" },
] as const;

const ISSUES = [
  {
    title: "Missing Meta Description on 4 Pages",
    tag: "Search",
    tone: "text-[#3f6212]",
  },
  {
    title: "Images Missing Width/Height Attributes",
    tag: "Performance",
    tone: "text-[#3f6212]",
  },
  {
    title: "Low Contrast Ratio on Navigation Links",
    tag: "Accessibility",
    tone: "text-[#d97706]",
  },
  {
    title: "Mobile Viewport Correctly Configured",
    tag: "UI/UX",
    tone: "text-[#111111]",
  },
] as const;

function ScoreRing() {
  const r = 32;
  const c = 2 * Math.PI * r;
  const filled = 0.76 * c;
  return (
    <div className="home-hero-ring flex w-full max-w-[9.5rem] cursor-default flex-col items-center self-center rounded-[20px] px-3 py-3.5 ring-1 ring-transparent transition-[transform,box-shadow,ring-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.05] hover:ring-[rgba(196,245,66,0.55)] hover:shadow-[0_0_32px_rgba(196,245,66,0.35)] group-hover:scale-[1.05] group-hover:ring-[rgba(196,245,66,0.45)] group-hover:shadow-[0_0_28px_rgba(196,245,66,0.28)] sm:w-[9.25rem] sm:max-w-none sm:shrink-0 sm:self-auto sm:rounded-[22px] sm:py-4">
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
      <p className="mt-1.5 text-[10px] font-semibold tracking-[0.08em] text-[#3f6212] dark:text-[#c4f542]">
        {formatAuditNarrative("Health Index")}
      </p>
    </div>
  );
}

function ReportCard() {
  return (
    <article className="home-hero-report group w-full min-w-0 overflow-hidden rounded-[1.35rem] border border-[#e5e7eb] bg-white p-4 shadow-[0_24px_60px_rgba(17,17,17,0.06)] transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 hover:border-[#d4d8cc] hover:shadow-[0_28px_64px_rgba(17,17,17,0.1)] sm:rounded-[1.75rem] sm:p-6 md:rounded-[2rem] md:p-8 lg:p-9 dark:border-[#333338] dark:shadow-[0_24px_60px_rgba(0,0,0,0.45)] dark:hover:border-[rgba(196,245,66,0.22)] dark:hover:shadow-[0_28px_64px_rgba(0,0,0,0.55)]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-[0.12em] text-[#6b7280] sm:text-[11px]">
            {formatAuditNarrative("Sample Report")}
          </p>
          <p className="mt-1 break-words text-base font-semibold text-[#111111] transition-colors duration-500 group-hover:text-[#0a0a0a] dark:text-[#fafafa] dark:group-hover:text-white sm:mt-1.5 sm:text-lg md:text-xl">
            example-store.com
          </p>
        </div>
        <span className="inline-flex w-fit max-w-full shrink-0 rounded-full bg-[#c4f542] px-3 py-1.5 text-[10px] font-bold tracking-wide text-[#0a0a0a] transition-transform duration-500 group-hover:scale-[1.03] sm:px-3.5 sm:py-2 sm:text-[11px]">
          {formatAuditNarrative("Overall Health")} 76/100
        </span>
      </div>

      <div className="mt-5 flex flex-col items-stretch gap-5 sm:mt-7 sm:flex-row sm:items-center sm:gap-6 md:mt-8 md:gap-7">
        <ScoreRing />
        <ul className="min-w-0 flex-1 space-y-3.5 sm:space-y-4 md:space-y-5">
          {METRICS.map((row) => (
            <li
              key={row.label}
              className="group/metric -mx-1 rounded-xl border border-transparent bg-transparent py-2 pl-3 pr-2 transition-all duration-300 hover:border-[rgba(196,245,66,0.45)] hover:bg-white hover:shadow-[inset_4px_0_0_0_#c4f542] dark:hover:border-[rgba(196,245,66,0.5)] dark:hover:bg-[#0a0a0a] dark:hover:shadow-[inset_4px_0_0_0_#c4f542]"
            >
              <div className="mb-1.5 flex items-center justify-between gap-2 text-xs sm:mb-2 sm:text-sm">
                <span className="min-w-0 truncate font-medium text-[#6b7280] transition-colors group-hover/metric:text-[#111111] dark:text-[#d4d4d8] dark:group-hover/metric:text-[#fafafa]">
                  {formatAuditNarrative(row.label)}
                </span>
                <span className="shrink-0 tabular-nums text-[#6b7280] transition-colors group-hover/metric:text-[#3f6212] dark:text-[#d4d4d8] dark:group-hover/metric:text-[#c4f542]">
                  {row.value}
                  <span className="opacity-60">/100</span>
                </span>
              </div>
              <div className="home-hero-track h-2 overflow-hidden rounded-full ring-0 ring-[#c4f542]/0 transition-[box-shadow] duration-300 group-hover/metric:ring-2 group-hover/metric:ring-[#c4f542]/25 sm:h-2.5">
                <div
                  className={cn(
                    "h-full rounded-full transition-[filter,box-shadow] duration-300 group-hover/metric:brightness-110 group-hover/metric:shadow-[0_0_12px_rgba(196,245,66,0.45)]",
                    row.bar,
                  )}
                  style={{ width: `${row.value}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5 border-t border-[#e5e7eb] pt-4 transition-colors duration-500 group-hover:border-[#d4d8cc] dark:border-[#333338] dark:group-hover:border-[rgba(196,245,66,0.15)] sm:mt-7 sm:pt-5 md:mt-8">
        <p className="text-[10px] font-semibold tracking-[0.12em] text-[#6b7280] sm:text-[11px]">
          {formatAuditNarrative("Top Issues Found")}
        </p>
        <ul className="mt-3 space-y-3 sm:mt-4 sm:space-y-3.5">
          {ISSUES.map((issue) => (
            <li
              key={issue.title}
              className="group/issue -mx-1 flex flex-col gap-1.5 rounded-xl border border-transparent bg-transparent py-2.5 pl-3 pr-2 transition-all duration-300 hover:translate-x-1 hover:border-[rgba(196,245,66,0.45)] hover:bg-white hover:shadow-[inset_4px_0_0_0_#c4f542] min-[400px]:flex-row min-[400px]:items-start min-[400px]:justify-between min-[400px]:gap-3 sm:items-center sm:gap-4 dark:hover:border-[rgba(196,245,66,0.5)] dark:hover:bg-[#0a0a0a]"
            >
              <p className="min-w-0 text-[13px] leading-snug text-[#111111] transition-colors group-hover/issue:text-[#0a0a0a] dark:text-[#fafafa] dark:group-hover/issue:text-white sm:text-sm md:text-[15px]">
                {formatAuditNarrative(issue.title)}
              </p>
              <span
                className={cn(
                  "shrink-0 rounded-full border border-transparent bg-transparent px-0 py-0 text-[10px] font-semibold tracking-[0.04em] transition-all duration-300 group-hover/issue:scale-105 group-hover/issue:border-[rgba(196,245,66,0.45)] group-hover/issue:bg-white group-hover/issue:px-2.5 group-hover/issue:py-1 dark:group-hover/issue:bg-[#0a0a0a] sm:text-[11px]",
                  issue.tone,
                  "dark:text-[#d4d4d8]",
                  issue.tag === "Accessibility" &&
                    "group-hover/issue:border-[rgba(217,119,6,0.5)] dark:text-[#fb923c] dark:group-hover/issue:border-[rgba(251,146,60,0.55)]",
                  (issue.tag === "Search" || issue.tag === "Performance") && "dark:text-[#c4f542]",
                  issue.tag === "UI/UX" && "dark:group-hover/issue:border-[rgba(228,228,231,0.4)]",
                )}
              >
                {formatAuditNarrative(issue.tag)}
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
            <p className="mt-5 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.1em] text-[#6b7280]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#c4f542]" aria-hidden />
              {formatAuditNarrative(HERO_EYEBROW)}
            </p>
            <h1 className="mt-5 text-[2rem] font-bold leading-[1.12] tracking-[-0.03em] text-[#111111] sm:text-[2.35rem] lg:text-[2.65rem]">
              {formatAuditNarrative(HERO_TITLE)}
            </h1>
            <p className="mt-4 max-w-[38rem] text-[15px] leading-7 text-[#6b7280] sm:text-base">
              {formatAuditNarrative(HERO_BODY)}
            </p>

            <form
              onSubmit={onSubmit}
              className="mt-7 flex w-full flex-col gap-2 rounded-[1.4rem] border border-[#e5e7eb] bg-white p-2 shadow-[0_16px_40px_rgba(17,17,17,0.06)] transition-[border-color,box-shadow] duration-300 hover:border-[rgba(196,245,66,0.45)] hover:shadow-[0_20px_48px_rgba(17,17,17,0.09)] focus-within:border-[rgba(196,245,66,0.55)] focus-within:shadow-[0_20px_48px_rgba(17,17,17,0.1)] sm:flex-row sm:items-center sm:rounded-full sm:p-1.5 dark:hover:border-[rgba(196,245,66,0.28)] dark:focus-within:border-[rgba(196,245,66,0.35)]"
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
                className="hero-analyze-cta group/btn inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-[#c4f542] px-6 text-[15px] font-semibold text-[#111111] shadow-none disabled:cursor-not-allowed disabled:opacity-60 sm:h-11"
              >
                {submitting ? (
                  "Analyzing…"
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <span>Analyze</span>
                    <span aria-hidden className="hero-analyze-cta__arrow">
                      →
                    </span>
                  </span>
                )}
              </button>
            </form>
            {error ? <p className="mt-2 px-2 text-sm text-[#dc2626]">{error}</p> : null}

            <ul className="mt-5 flex flex-wrap gap-2">
              {PILLS.map((pill) => (
                <li
                  key={pill}
                  className="cursor-default rounded-full border border-[#e5e7eb] bg-white px-3 py-1.5 text-[10px] font-semibold tracking-[0.04em] text-[#6b7280] transition-all duration-300 hover:-translate-y-1 hover:border-[#c4f542] hover:bg-[#eef6c4] hover:text-[#111111] hover:shadow-[0_0_0_1px_rgba(196,245,66,0.5),0_8px_24px_rgba(196,245,66,0.25)] dark:border-[#333338] dark:bg-[#141416] dark:text-[#a1a1aa] dark:hover:border-[#c4f542] dark:hover:bg-[rgba(196,245,66,0.18)] dark:hover:text-[#c4f542] dark:hover:shadow-[0_0_0_1px_rgba(196,245,66,0.6),0_0_28px_rgba(196,245,66,0.22)]"
                >
                  {formatAuditNarrative(pill)}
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
