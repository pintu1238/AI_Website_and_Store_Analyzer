import { apiFetch } from "@/api/client";

export type AdminDayCount = { date: string; count: number };
export type AdminStatusCount = { status: string; count: number };
export type AdminScoreBucket = { label: string; count: number };
export type AdminChecklistFailItem = {
  code: string;
  label: string;
  count: number;
  pct: number;
};
export type AdminRunningAuditItem = {
  id: string;
  domain: string | null;
  user_email: string | null;
  status: string;
  progress: number;
  created_at: string;
};
export type AdminFailedAuditItem = {
  id: string;
  domain: string | null;
  user_email: string | null;
  status: string;
  error_message: string | null;
  created_at: string;
};
export type AdminSignupItem = {
  id: string;
  full_name: string;
  email: string;
  created_at: string;
};
export type AdminHealthPill = { name: string; status: string };

export type AdminOverview = {
  users_total: number;
  users_active: number;
  websites_total: number;
  audits_total: number;
  audits_today: number;
  audits_7d: number;
  audits_failed_7d: number;
  audits_running: number;
  avg_score_7d: number | null;
  scans_by_day: AdminDayCount[];
  status_mix: AdminStatusCount[];
  score_distribution: AdminScoreBucket[];
  top_failing_points: AdminChecklistFailItem[];
  running_pipeline: AdminRunningAuditItem[];
  recent_failed: AdminFailedAuditItem[];
  recent_signups: AdminSignupItem[];
  health: AdminHealthPill[];
  users_sparkline: number[];
  stores_sparkline: number[];
  scans_sparkline: number[];
  scores_sparkline: Array<number | null>;
};

export type AdminUserListItem = {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  created_at: string;
  websites_count: number;
  audits_count: number;
  last_audit_at?: string | null;
};

export type AdminUserStats = {
  users_total: number;
  users_active: number;
  users_disabled: number;
  users_new_7d: number;
};

export type AdminTopScannerItem = {
  id: string;
  full_name: string;
  email: string;
  audits_count: number;
};

export type AdminUsersResponse = {
  items: AdminUserListItem[];
  total: number;
  stats: AdminUserStats | null;
  recent_signups: AdminSignupItem[];
  top_scanners: AdminTopScannerItem[];
};

export type AdminUsersQuery = {
  q?: string;
  role?: string;
  status?: string;
  sort?: string;
  limit?: number;
  offset?: number;
};

export type AdminUserDetail = {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  websites: Array<{
    id: string;
    domain: string;
    normalized_url: string;
    status: string;
    created_at: string;
  }>;
  recent_audits: Array<{
    id: string;
    status: string;
    overall_score: number | null;
    domain: string | null;
    created_at: string;
    finished_at: string | null;
  }>;
};

export type AdminAuditListItem = {
  id: string;
  status: string;
  progress: number;
  overall_score: number | null;
  user_email: string | null;
  domain: string | null;
  error_message?: string | null;
  created_at: string;
  finished_at: string | null;
};

export type AdminAuditStats = {
  audits_total: number;
  audits_completed: number;
  audits_failed: number;
  audits_running: number;
};

export type AdminAuditPipelineItem = {
  id: string;
  domain: string | null;
  user_email: string | null;
  status: string;
  progress: number;
  created_at: string;
};

export type AdminAuditsResponse = {
  items: AdminAuditListItem[];
  total: number;
  stats: AdminAuditStats | null;
  pipeline: AdminAuditPipelineItem[];
};

export type AdminAuditsQuery = {
  status?: string;
  q?: string;
  range?: string;
  sort?: string;
  limit?: number;
  offset?: number;
};

export type AdminLogItem = {
  id: string;
  actor_id: string | null;
  actor_email: string | null;
  action: string;
  target_type: string;
  target_id: string | null;
  note: string | null;
  meta: Record<string, unknown> | null;
  created_at: string;
};

export type AdminLogStats = {
  events_total: number;
  events_today: number;
  disables: number;
  enables: number;
  retries: number;
};

export type AdminLogsResponse = {
  items: AdminLogItem[];
  total: number;
  stats: AdminLogStats | null;
};

export type AdminLogsQuery = {
  q?: string;
  action?: string;
  range?: string;
  limit?: number;
  offset?: number;
};

export type AdminSystemPill = { name: string; status: string };

export type AdminSystemErrorItem = {
  source: string;
  message: string;
  at: string | null;
};

export type AdminSystem = {
  database: { status: string; error?: string | null };
  redis: {
    status: string;
    url?: string;
    error?: string;
    queue_depth?: number | null;
  };
  ollama: {
    enabled?: boolean;
    base_url?: string;
    model?: string;
    status?: string;
    reachable?: boolean | null;
    error?: string | null;
  } & Record<string, unknown>;
  crawl: Record<string, unknown>;
  worker: {
    mode?: string;
    status?: string;
    workers_online?: number | null;
    queue_depth?: number | null;
  };
  app_env: string;
  app_version?: string;
  api_uptime_seconds?: number;
  checked_at?: string | null;
  health?: AdminSystemPill[];
  recent_errors?: AdminSystemErrorItem[];
};

export function fetchAdminOverview() {
  return apiFetch<AdminOverview>("/admin/overview", { auth: true });
}

export function fetchAdminUsers(query: AdminUsersQuery | string = {}) {
  const params =
    typeof query === "string"
      ? { q: query }
      : query;
  const sp = new URLSearchParams();
  if (params.q?.trim()) sp.set("q", params.q.trim());
  if (params.role) sp.set("role", params.role);
  if (params.status) sp.set("status", params.status);
  if (params.sort) sp.set("sort", params.sort);
  if (params.limit != null) sp.set("limit", String(params.limit));
  if (params.offset != null) sp.set("offset", String(params.offset));
  const qs = sp.toString();
  return apiFetch<AdminUsersResponse>(`/admin/users${qs ? `?${qs}` : ""}`, {
    auth: true,
  });
}

export function fetchAdminUser(userId: string) {
  return apiFetch<AdminUserDetail>(`/admin/users/${userId}`, { auth: true });
}

export function setAdminUserActive(
  userId: string,
  is_active: boolean,
  note?: string,
) {
  return apiFetch<AdminUserDetail>(`/admin/users/${userId}/set-active`, {
    method: "POST",
    auth: true,
    body: JSON.stringify({ is_active, note: note || null }),
  });
}

export function bulkSetAdminUsersActive(
  user_ids: string[],
  is_active: boolean,
  note?: string,
) {
  return apiFetch<{ updated: number; skipped: number; errors: string[] }>(
    "/admin/users/bulk-set-active",
    {
      method: "POST",
      auth: true,
      body: JSON.stringify({ user_ids, is_active, note: note || null }),
    },
  );
}

export function fetchAdminAudits(query: AdminAuditsQuery | string = {}) {
  const params = typeof query === "string" ? { status: query } : query;
  const sp = new URLSearchParams();
  if (params.status) sp.set("status", params.status);
  if (params.q?.trim()) sp.set("q", params.q.trim());
  if (params.range) sp.set("range", params.range);
  if (params.sort) sp.set("sort", params.sort);
  if (params.limit != null) sp.set("limit", String(params.limit));
  if (params.offset != null) sp.set("offset", String(params.offset));
  const qs = sp.toString();
  return apiFetch<AdminAuditsResponse>(`/admin/audits${qs ? `?${qs}` : ""}`, {
    auth: true,
  });
}

export function retryAdminAudit(auditId: string) {
  return apiFetch<AdminAuditListItem>(`/admin/audits/${auditId}/retry`, {
    method: "POST",
    auth: true,
  });
}

export function fetchAdminLogs(query: AdminLogsQuery = {}) {
  const sp = new URLSearchParams();
  if (query.q?.trim()) sp.set("q", query.q.trim());
  if (query.action) sp.set("action", query.action);
  if (query.range) sp.set("range", query.range);
  if (query.limit != null) sp.set("limit", String(query.limit));
  if (query.offset != null) sp.set("offset", String(query.offset));
  const qs = sp.toString();
  return apiFetch<AdminLogsResponse>(`/admin/logs${qs ? `?${qs}` : ""}`, {
    auth: true,
  });
}

export function fetchAdminSystem() {
  return apiFetch<AdminSystem>("/admin/system", { auth: true });
}
