import Link from "next/link";

import { AnnotatedScreenshot } from "@/components/audit/AnnotatedScreenshot";
import { ChecklistPanel } from "@/components/audit/ChecklistPanel";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { AUDIT_CATEGORIES } from "@/constants/report";
import { ROUTES } from "@/constants/routes";
import { CHECKLIST_GROUPS, CHECKLIST_POINTS } from "@/constants/shopifyChecklist";
import { AUDIT_CATEGORY_PREVIEWS } from "@/data/auditCategories";
import {
  SAMPLE_GROUP_SCORES,
  SAMPLE_OVERALL_SCORE,
  SAMPLE_PRESENT_COUNT,
  SAMPLE_REPORT,
  SAMPLE_TOTAL_POINTS,
  sampleChecklistRows,
} from "@/data/sampleReport";
import { toHeadingCase } from "@/lib/headingCase";

const SAMPLE_MISSING_CODES = CHECKLIST_POINTS.filter(
  (point) =>
    !(SAMPLE_REPORT.presentCodes as readonly string[]).includes(point.code),
).map((point) => point.code);

export function SampleReportView() {
  return (
    <div className="bg-[#f7f9f4] pb-16 pt-10 sm:pb-20 sm:pt-14">
      <Container className="max-w-4xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#637a1c]">
              Live sample teardown · no login
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#1b2118]">
              {toHeadingCase("See what a real report looks like")}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#687064]">
              Static demo of the 23-point Shopify conversion checklist — same
              layout you get after scanning your own store.
            </p>
          </div>
          <Button href={`${ROUTES.home}#analyze`} size="md">
            Scan your store →
          </Button>
        </div>

        <section className="overflow-hidden rounded-2xl border border-[#1b211814] bg-white shadow-[0_18px_50px_rgba(27,33,24,0.06)]">
          <div className="border-b border-[#1b211814] bg-gradient-to-r from-[#eef3e4] to-transparent px-6 py-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                    Completed
                  </span>
                  <span className="text-xs text-[#687064]">
                    Formula {SAMPLE_REPORT.formulaVersion}
                  </span>
                  <span className="rounded-full border border-[#1b211814] bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#687064]">
                    Demo data
                  </span>
                </div>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#1b2118]">
                  {SAMPLE_REPORT.storeName}
                </h2>
                <p className="mt-1 truncate text-sm text-[#505b3b]">
                  {SAMPLE_REPORT.url}
                </p>
                <p className="mt-3 text-xs text-[#687064]">
                  Sample crawl · {SAMPLE_REPORT.pagesFetched} pages ·{" "}
                  {SAMPLE_PRESENT_COUNT}/{SAMPLE_TOTAL_POINTS} checklist points
                  present
                </p>
              </div>

              <div className="rounded-2xl border border-[#1b211814] bg-white/90 px-6 py-4 text-center">
                <p className="text-xs uppercase tracking-wide text-[#687064]">
                  Overall Score
                </p>
                <p className="mt-1 text-4xl font-semibold tabular-nums text-[#1b2118]">
                  {SAMPLE_OVERALL_SCORE.toFixed(1)}
                </p>
                <p className="mt-1 text-xs text-[#687064]">
                  Checklist score · {SAMPLE_TOTAL_POINTS} equal-weight points
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4 px-6 py-5">
            <p className="text-sm text-[#1b2118]">{SAMPLE_REPORT.summary}</p>
            <p className="text-sm text-[#687064]">
              Pages crawled:{" "}
              <span className="font-semibold text-[#1b2118]">
                {SAMPLE_REPORT.pagesFetched}
              </span>
              {` / ${SAMPLE_REPORT.pagesCount} recorded`}
            </p>
          </div>
        </section>

        <div className="mt-6">
          <AnnotatedScreenshot
            title="Annotated Homepage"
            missingCodes={SAMPLE_MISSING_CODES}
            storeLabel={SAMPLE_REPORT.domain}
            className="border-[#1b211814] shadow-[0_18px_50px_rgba(27,33,24,0.06)]"
          />
        </div>

        <section className="mt-6 rounded-2xl border border-[#1b211814] bg-white p-6">
          <h3 className="text-sm font-semibold text-[#1b2118]">
            Checklist Groups
          </h3>
          <p className="mt-1 text-sm text-[#687064]">
            Four Shopify groups. Overall = present / {SAMPLE_TOTAL_POINTS} ×
            100.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {AUDIT_CATEGORIES.map((category) => {
              const score = SAMPLE_GROUP_SCORES[category.key];
              const preview = AUDIT_CATEGORY_PREVIEWS.find(
                (item) => item.key === category.key,
              );
              return (
                <div
                  key={category.key}
                  className="rounded-xl border border-[#1b211814] bg-[#f7f9f4] px-4 py-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-[#1b2118]">
                      {category.label}
                    </p>
                    <span className="text-xs text-[#687064]">
                      {preview?.weight ?? ""} · Scored
                    </span>
                  </div>
                  {preview ? (
                    <p className="mt-1 text-xs text-[#687064]">
                      {preview.description}
                    </p>
                  ) : null}
                  <p className="mt-3 text-3xl font-semibold tabular-nums text-[#1b2118]">
                    {score.toFixed(0)}
                  </p>
                  <a
                    href={`#group-${category.key}`}
                    className="mt-4 inline-flex h-9 w-full items-center justify-center gap-2 rounded-full bg-[#505b3b] text-sm font-medium text-white hover:opacity-95"
                  >
                    Explore {category.label}
                    <span aria-hidden="true">→</span>
                  </a>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#1b211814] bg-white p-6">
            <h3 className="text-sm font-semibold text-[#1b2118]">{toHeadingCase("Strengths")}</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[#1b2118]">
              {SAMPLE_REPORT.strengths.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-[#1b211814] bg-white p-6">
            <h3 className="text-sm font-semibold text-[#1b2118]">{toHeadingCase("Weaknesses")}</h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[#1b2118]">
              {SAMPLE_REPORT.weaknesses.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        {CHECKLIST_GROUPS.map((group) => {
          const label =
            AUDIT_CATEGORIES.find((c) => c.key === group)?.label ?? group;
          const rows = sampleChecklistRows(group);
          return (
            <section
              key={group}
              id={`group-${group}`}
              className="mt-6 scroll-mt-24 rounded-2xl border border-[#1b211814] bg-white p-6"
            >
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h3 className="text-lg font-semibold text-[#1b2118]">
                    {label}
                  </h3>
                  <p className="mt-1 text-sm text-[#687064]">
                    Group score {SAMPLE_GROUP_SCORES[group].toFixed(0)} · demo
                    checklist
                  </p>
                </div>
              </div>
              <ChecklistPanel items={rows} />
            </section>
          );
        })}

        <section className="mt-10 rounded-[1.75rem] border border-[#1b211814] bg-[#1b2118] px-6 py-10 text-center text-[#f7f9f4] sm:px-10">
          <h2 className="text-2xl font-semibold tracking-tight">
            Ready for your store?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#c8f542]/90">
            Paste your Shopify URL on the homepage. Create a free account when
            you scan — this sample needed no login.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button href={`${ROUTES.home}#analyze`} size="md">
              Analyze your store
            </Button>
            <Link
              href={ROUTES.signup}
              className="inline-flex h-11 items-center justify-center rounded-full border border-white/25 px-5 text-sm font-medium text-[#f7f9f4] hover:bg-white/10"
            >
              Create free account
            </Link>
          </div>
        </section>
      </Container>
    </div>
  );
}
