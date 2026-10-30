import { apiFetch } from "@/api/client";

export type Website = {
  id: string;
  url: string;
  domain: string;
  display_name: string | null;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
};

export type WebsiteListResponse = {
  items: Website[];
  total: number;
};

export type WebsiteCreatePayload = {
  url: string;
  display_name?: string;
};

export type WebsiteUpdatePayload = {
  display_name?: string | null;
};

export function websiteDetailPath(id: string): string {
  return `/websites/${id}`;
}

export async function fetchWebsites(): Promise<WebsiteListResponse> {
  return apiFetch<WebsiteListResponse>("/websites", {
    auth: true,
    timeoutMs: 12_000,
  });
}

export async function createWebsite(
  payload: WebsiteCreatePayload,
): Promise<Website> {
  return apiFetch<Website>("/websites", {
    method: "POST",
    auth: true,
    body: JSON.stringify(payload),
    timeoutMs: 25_000,
  });
}

export async function fetchWebsiteById(id: string): Promise<Website> {
  return apiFetch<Website>(`/websites/${id}`, { auth: true });
}

export async function updateWebsite(
  id: string,
  payload: WebsiteUpdatePayload,
): Promise<Website> {
  return apiFetch<Website>(`/websites/${id}`, {
    method: "PATCH",
    auth: true,
    body: JSON.stringify(payload),
  });
}

export async function archiveWebsite(id: string): Promise<void> {
  await apiFetch<void>(`/websites/${id}`, {
    method: "DELETE",
    auth: true,
  });
}