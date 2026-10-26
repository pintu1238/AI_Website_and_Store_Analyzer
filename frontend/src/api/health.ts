import { apiFetch, getApiBaseUrl } from "@/api/client";

export type HealthResponse = {
  status: string;
  service: string;
  message: string;
  app_name: string;
  environment: string;
  database?: {
    status: string;
    error: string | null;
  };
  timestamp: string;
};

export async function fetchHealth(): Promise<HealthResponse> {
  return apiFetch<HealthResponse>("/health");
}

export { getApiBaseUrl };
