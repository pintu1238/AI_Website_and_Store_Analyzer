"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  auditDetailPath,
  fetchAuditCategory,
  type AuditCategoryReport,
} from "@/api/audits";
import { ChecklistPanel } from "@/components/audit/ChecklistPanel";
import { FindingActions } from "@/components/examples/FindingActions";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { AUDIT_CATEGORIES } from "@/constants/report";
import { ROUTES } from "@/constants/routes";
import {
  CHECKLIST_POINTS,
  type ChecklistGroup,
} from "@/constants/shopifyChecklist";
import { toHeadingCase } from "@/lib/headingCase";

function fallbackChecklist(
  category: string,
  findings: AuditCategoryReport["findings"],
) {
  const missingCodes = new Set(
    findings
      .map((finding) => {
        if (finding.code.startsWith("missing_")) {
          return finding.code.slice("missing_".length);
        }
        return null;
      })
      .filter((code): code is string => Boolean(code)),
  );
  const detailByCode = new Map(
    findings
      .filter((finding) => finding.code.startsWith("missing_"))
      .map((finding) => [
        finding.code.slice("missing_".length),
        finding.detail ?? finding.title,
      ]),
  );

  return CHECKLIST_POINTS.filter(
    (point) => point.group === (category as ChecklistGroup),
  ).map((point) => {
    const present = !missingCodes.has(point.code);
    return {
      code: point.code,
      label: point.label,
      present,
      description: point.description,
      marks: point.marks,
      finding_code: present ? null : `missing_${point.code}`,
      detail: present ? null : detailByCode.get(point.code) ?? point.description,
    };
  });
}

export default function CategoryReportClient() {
  const params = useParams<{ id: string; category: string }>();
  const auditId = params.id;
  const category = params.category;

  const known = AUDIT_CATEGORIES.some((item) => item.key === category);
  const [report, setReport] = useState<AuditCategoryReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!known) {
      setError("Unknown category");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAuditCategory(auditId, category);
      setReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load category");
    } finally {
      setLoading(false);
    }
  }, [auditId, category, known]);

  useEffect(() => {
    void load();
  }, [load]);

  const checklist = useMemo(() => {
    if (!report) return [];
    if (report.checklist && report.checklist.length > 0) {
      return report.checklist;
    }
    return fallbackChecklist(category, report.findings);
  }, [category, report]);

  return (
    <AppShell
      title={report?.label ?? "Category report"}
      description="Shopify checklist group score"
    >
      <div className="mb-4 flex flex-wrap gap-3">
        <Button href={auditDetailPath(auditId)} variant="secondary">
          Back to overview
        </Button>
        <Button href={ROUTES.history} variant="secondary">
          History
        </Button>
      </div>

      {loading ? (
        <p className="text-sm text-[var(--muted)]">Loading category...</p>
      ) : error ? (
        <p className="text-sm text-red-600">{error}</p>
      ) : !report ? (
        <p className="text-sm text-[var(--muted)]">No report.</p>
      ) : (
        <div className="space-y-6">
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-[var(--muted)]">
                  {report.category} · weight {(report.weight * 100).toFixed(0)}%
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-[var(--foreground)]">
                  {toHeadingCase(report.label)}
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
                  {report.how_scored}
                </p>
                <p className="mt-2 text-xs text-[var(--muted)]">
                  Formula {report.formula_version}
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs uppercase tracking-wide text-[var(--muted)]">
                  Score
                </p>
                <p className="mt-1 text-4xl font-semibold tabular-nums text-[var(--foreground)]">
                  {report.score != null ? Number(report.score).toFixed(0) : "—"}
                </p>
                <p className="mt-1 text-xs text-[var(--muted)]">out of 100</p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">
              {toHeadingCase("Conversion checklist")}
            </h3>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Each Notes point is present or missing for this store group. Present and
              missing rows both include <span className="font-medium text-[var(--foreground)]">Example</span>.
            </p>
            <div className="mt-4">
              <ChecklistPanel
                items={checklist}
                presentCount={
                  report.checklist_present ??
                  checklist.filter((item) => item.present).length
                }
                totalCount={report.checklist_total ?? checklist.length}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">
              {toHeadingCase(`Missing findings (${report.findings_total})`)}
            </h3>
            {report.findings.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--muted)]">
                All checklist points present in this group.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {report.findings.map((finding) => (
                  <li
                    key={finding.id}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3"
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-wide text-[var(--muted)]">
                      <span>{finding.severity}</span>
                      <span>{finding.code}</span>
                      <FindingActions code={finding.code} className="normal-case tracking-normal" />
                    </div>
                    <p className="mt-1 text-sm font-medium text-[var(--foreground)]">
                      {finding.title}
                    </p>
                    {finding.detail ? (
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {finding.detail}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </AppShell>
  );
}
