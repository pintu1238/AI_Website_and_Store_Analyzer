import { apiFetch } from "@/api/client";

export type Website = {
  id: string;
  url: string;
  domain: string;
  display_name: string | null;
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

export async function fetchWebsites(): Promise<WebsiteListResponse> {
  return apiFetch<WebsiteListResponse>("/websites", { auth: true });
}

export async function createWebsite(
  payload: WebsiteCreatePayload,
): Promise<Website> {
  return apiFetch<Website>("/websites", {
    method: "POST",
    auth: true,
    body: JSON.stringify(payload),
  });
}

export async function fetchWebsiteById(id: string): Promise<Website> {
  return apiFetch<Website>(`/websites/${id}`, { auth: true });
}