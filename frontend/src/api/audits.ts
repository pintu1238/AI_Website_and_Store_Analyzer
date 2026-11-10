import { apiFetch, getAccessToken, getApiBaseUrl } from "@/api/client";
import {
  normalizeAuditCategoryReport,
  normalizeAuditFindings,
  normalizeAuditFindingsPreview,
  normalizeRecommendationsResponse,
} from "@/lib/auditNarrative";

export type AuditStatus =
  | "pending"
  | "queued"
  | "running"
  | "completed"
  | "failed"
  | "cancelled";

export type AuditWebsiteSummary = {
  id: string;
  url: string;
  domain: string;
  display_name: string | null;
};

export type AuditJobSummary = {
  id: string;
  status: string;
  attempts: number;
  celery_task_id: string | null;
  last_error: string | null;
  error_code?: string | null;
};

export type Audit = {
  id: string;
  website_id: string;
  user_id: string;
  status: AuditStatus | string;
  progress: number;
  progress_stage?: string | null;
  overall_score: number | null;
  formula_version: string;
  error_message: string | null;
  error_code?: string | null;
  pages_count?: number | null;
  pages_fetched?: number | null;
  started_at: string | null;
  finished_at: string | null;
  created_at: string;
  updated_at: string;
  website: AuditWebsiteSummary | null;
  job: AuditJobSummary | null;
  category_scores?: Record<string, number | null> | null;
  summary?: string | null;
  strengths?: string[];
  weaknesses?: string[];
  findings_preview?: AuditFinding[];
};

export type AuditFinding = {
  id: string;
  category: string;
  code: string;
  severity: string;
  title: string;
  detail?: string | null;
  score_impact?: number;
  page_id?: string | null;
};

export type AuditPageType = "home" | "product" | "cart" | "other";

export type AuditPage = {
  id: string;
  url: string;
  normalized_url: string;
  status: string;
  title: string | null;
  depth: number;
  page_type?: AuditPageType | string;
  status_code: number | null;
  error_message: string | null;
  error_code?: string | null;
  fetched_at: string | null;
  content_type?: string | null;
  html_excerpt?: string | null;
  html_storage_key?: string | null;
  screenshot_path?: string | null;
};

export type AuditPageListResponse = {
  items: AuditPage[];
  total: number;
};

export function auditOpenPath(audit: Pick<Audit, "id" | "status">): string {
  if (audit.status === "completed" || audit.status === "failed") {
    return auditDetailPath(audit.id);
  }
  return auditProgressPath(audit.id);
}

export type AuditListResponse = {
  items: Audit[];
  total: number;
};

export function auditProgressPath(id: string): string {
  return `/audits/${id}/progress`;
}

export function auditDetailPath(id: string): string {
  return `/audits/${id}`;
}

export function auditPagesPath(id: string): string {
  return `/audits/${id}/pages`;
}

export function auditCategoryPath(id: string, category: string): string {
  return `/audits/${id}/categories/${category}`;
}

export type ChecklistItem = {
  code: string;
  label: string;
  present: boolean;
  description: string;
  marks: number;
  finding_code?: string | null;
  detail?: string | null;
};

export type AuditCategoryReport = {
  audit_id: string;
  category: string;
  label: string;
  score: number | null;
  weight: number;
  formula_version: string;
  how_scored: string;
  findings: AuditFinding[];
  findings_total: number;
  checklist?: ChecklistItem[];
  checklist_present?: number;
  checklist_total?: number;
};

export type AuditFindingListResponse = {
  items: AuditFinding[];
  total: number;
  category?: string | null;
};

export type RecommendationItem = {
  title: string;
  detail: string;
  checklist_code?: string | null;
  priority?: "high" | "medium" | "low" | null;
};

export type RecommendationsResponse = {
  audit_id: string;
  source: "ollama" | "template_fallback" | "unavailable" | string;
  model?: string | null;
  items: RecommendationItem[];
  message?: string | null;
  created_at?: string | null;
};

export async function fetchAuditRecommendations(
  auditId: string,
): Promise<RecommendationsResponse> {
  const data = await apiFetch<RecommendationsResponse>(
    `/audits/${auditId}/recommendations`,
    { auth: true },
  );
  return normalizeRecommendationsResponse(data);
}

export async function startWebsiteAudit(websiteId: string): Promise<Audit> {
  return apiFetch<Audit>(`/websites/${websiteId}/audits`, {
    method: "POST",
    auth: true,
    timeoutMs: 45_000,
  });
}

export async function fetchAudits(limit?: number): Promise<AuditListResponse> {
  const query = limit != null ? `?limit=${limit}` : "";
  return apiFetch<AuditListResponse>(`/audits${query}`, {
    auth: true,
    timeoutMs: 12_000,
  });
}

export async function fetchAuditById(id: string): Promise<Audit> {
  const data = await apiFetch<Audit>(`/audits/${id}`, { auth: true });
  return normalizeAuditFindingsPreview(data);
}

export async function fetchAuditCategory(
  auditId: string,
  category: string,
): Promise<AuditCategoryReport> {
  const data = await apiFetch<AuditCategoryReport>(
    `/audits/${auditId}/categories/${category}`,
    { auth: true },
  );
  return normalizeAuditCategoryReport(data);
}

export async function fetchAuditFindings(
  auditId: string,
  category?: string,
): Promise<AuditFindingListResponse> {
  const qs = category ? `?category=${encodeURIComponent(category)}` : "";
  const data = await apiFetch<AuditFindingListResponse>(
    `/audits/${auditId}/findings${qs}`,
    { auth: true },
  );
  return {
    ...data,
    items: normalizeAuditFindings(data.items),
  };
}

export async function fetchAuditPages(auditId: string): Promise<AuditPageListResponse> {
  return apiFetch<AuditPageListResponse>(`/audits/${auditId}/pages`, { auth: true });
}

export function auditHasHomeScreenshot(pages: readonly AuditPage[]): boolean {
  return pages.some((page) => Boolean(page.screenshot_path?.trim()));
}

/** Auth-aware blob URL for homepage capture (caller should revokeObjectURL). */
export async function fetchHomeScreenshotObjectUrl(
  auditId: string,
  options?: { skipUnlessKnown?: boolean; pages?: AuditPage[] },
): Promise<string | null> {
  // Only skip when we already loaded pages and none claim a screenshot.
  // If pages failed to load, still attempt the screenshot endpoint.
  if (
    options?.skipUnlessKnown &&
    Array.isArray(options.pages) &&
    options.pages.length > 0 &&
    !auditHasHomeScreenshot(options.pages)
  ) {
    return null;
  }
  try {
    const token = getAccessToken();
    const response = await fetch(
      `${getApiBaseUrl()}/audits/${auditId}/home-screenshot`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: "no-store",
      },
    );
    if (response.status === 204 || !response.ok) return null;
    const blob = await response.blob();
    if (!blob.size) return null;
    // Reject JSON/HTML error bodies mistaken for images
    if (
      blob.type &&
      !blob.type.startsWith("image/") &&
      (blob.type.includes("json") || blob.type.includes("text"))
    ) {
      return null;
    }
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

export async function fetchAuditPageById(
  auditId: string,
  pageId: string,
): Promise<AuditPage> {
  return apiFetch<AuditPage>(`/audits/${auditId}/pages/${pageId}`, { auth: true });
}

export async function retryAudit(auditId: string): Promise<Audit> {
  return apiFetch<Audit>(`/audits/${auditId}/retry`, {
    method: "POST",
    auth: true,
  });
}

export async function cancelAudit(auditId: string): Promise<Audit> {
  return apiFetch<Audit>(`/audits/${auditId}/cancel`, {
    method: "POST",
    auth: true,
  });
}
