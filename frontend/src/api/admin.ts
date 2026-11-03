import { apiFetch } from "@/api/client";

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
  created_at: string;
  finished_at: string | null;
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

export type AdminSystem = {
  database: { status: string; error?: string | null };
  redis: { status: string; url?: string; error?: string };
  ollama: Record<string, unknown>;
  crawl: Record<string, unknown>;
  app_env: string;
};

export function fetchAdminOverview() {
  return apiFetch<AdminOverview>("/admin/overview", { auth: true });
}

export function fetchAdminUsers(q?: string) {
  const qs = q?.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
  return apiFetch<{ items: AdminUserListItem[]; total: number }>(
    `/admin/users${qs}`,
    { auth: true },
  );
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

export function fetchAdminAudits(status?: string) {
  const qs = status ? `?status=${encodeURIComponent(status)}` : "";
  return apiFetch<{ items: AdminAuditListItem[]; total: number }>(
    `/admin/audits${qs}`,
    { auth: true },
  );
}

export function fetchAdminLogs() {
  return apiFetch<{ items: AdminLogItem[]; total: number }>("/admin/logs", {
    auth: true,
  });
}

export function fetchAdminSystem() {
  return apiFetch<AdminSystem>("/admin/system", { auth: true });
}
