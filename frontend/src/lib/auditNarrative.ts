import type {
  Audit,
  AuditCategoryReport,
  AuditFinding,
  ChecklistItem,
  RecommendationItem,
  RecommendationsResponse,
} from "@/api/audits";
import { formatAuditNarrative } from "@/lib/headingCase";

/** Normalize finding title/detail for Top findings (idempotent). */
export function normalizeAuditFinding(finding: AuditFinding): AuditFinding {
  return {
    ...finding,
    title: formatAuditNarrative(finding.title),
    detail: finding.detail
      ? formatAuditNarrative(finding.detail)
      : finding.detail,
  };
}

export function normalizeAuditFindings(
  items: readonly AuditFinding[],
): AuditFinding[] {
  return items.map(normalizeAuditFinding);
}

function normalizeRecommendationItem(
  item: RecommendationItem,
): RecommendationItem {
  return {
    ...item,
    title: formatAuditNarrative(item.title),
    detail: formatAuditNarrative(item.detail),
  };
}

export function normalizeRecommendationsResponse(
  response: RecommendationsResponse,
): RecommendationsResponse {
  return {
    ...response,
    items: response.items.map(normalizeRecommendationItem),
  };
}

export function normalizeAuditFindingsPreview(audit: Audit): Audit {
  if (!audit.findings_preview?.length) return audit;
  return {
    ...audit,
    findings_preview: normalizeAuditFindings(audit.findings_preview),
  };
}

export function normalizeChecklistItem(item: ChecklistItem): ChecklistItem {
  return {
    ...item,
    label: formatAuditNarrative(item.label),
    description: formatAuditNarrative(item.description),
    detail: item.detail ? formatAuditNarrative(item.detail) : item.detail,
  };
}

export function normalizeAuditCategoryReport(
  report: AuditCategoryReport,
): AuditCategoryReport {
  return {
    ...report,
    label: formatAuditNarrative(report.label),
    how_scored: formatAuditNarrative(report.how_scored),
    findings: normalizeAuditFindings(report.findings),
    checklist: report.checklist?.length
      ? report.checklist.map(normalizeChecklistItem)
      : report.checklist,
  };
}