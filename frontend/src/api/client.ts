import { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY } from "@/constants/app";
import { parseApiErrorBody } from "@/utils/apiError";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export function getApiBaseUrl(): string {
  return API_URL;
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function setAccessToken(token: string): void {
  window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export function clearAccessToken(): void {
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
}

export function setRefreshToken(token: string): void {
  window.localStorage.setItem(REFRESH_TOKEN_KEY, token);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function clearRefreshToken(): void {
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function clearAuthTokens(): void {
  clearAccessToken();
  clearRefreshToken();
}

/** True if JWT access token exists and is not expired (30s skew). */
export function isAccessTokenFresh(): boolean {
  const token = getAccessToken();
  if (!token) return false;
  try {
    const parts = token.split(".");
    if (parts.length < 2) return false;
    const json = atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"));
    const payload = JSON.parse(json) as { exp?: number };
    if (!payload.exp) return false;
    return payload.exp * 1000 > Date.now() + 30_000;
  } catch {
    return false;
  }
}

type TokenRefreshHandler = () => Promise<boolean>;

let tokenRefreshHandler: TokenRefreshHandler | null = null;
let refreshInFlight: Promise<boolean> | null = null;

export function registerTokenRefresh(handler: TokenRefreshHandler): void {
  tokenRefreshHandler = handler;
}

/** Single-flight refresh — safe under React Strict Mode double-mount. */
export async function ensureAuthSession(): Promise<boolean> {
  if (isAccessTokenFresh()) {
    return true;
  }
  if (!getRefreshToken() || !tokenRefreshHandler) {
    return false;
  }
  if (!refreshInFlight) {
    refreshInFlight = tokenRefreshHandler()
      .then((ok) => {
        if (!ok) {
          clearAuthTokens();
        }
        return ok;
      })
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

async function runTokenRefresh(): Promise<boolean> {
  return ensureAuthSession();
}

export type ApiFetchOptions = RequestInit & {
  auth?: boolean;
  skipRefreshRetry?: boolean;
};

async function requestOnce(
  path: string,
  options: ApiFetchOptions,
): Promise<Response> {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (options.auth) {
    const token = getAccessToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const timeoutMs = 25_000;
  const controller = new AbortController();
  const timeoutId =
    typeof window !== "undefined"
      ? window.setTimeout(() => controller.abort(), timeoutMs)
      : undefined;

  try {
    return await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
      cache: "no-store",
      signal: options.signal ?? controller.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error(
        `Backend did not respond within ${timeoutMs / 1000}s (${API_URL})`,
      );
    }
    throw error;
  } finally {
    if (timeoutId !== undefined) {
      window.clearTimeout(timeoutId);
    }
  }
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  let response = await requestOnce(path, options);

  if (
    response.status === 401 &&
    options.auth &&
    !options.skipRefreshRetry &&
    getRefreshToken()
  ) {
    const refreshed = await runTokenRefresh();
    if (refreshed) {
      response = await requestOnce(path, { ...options, skipRefreshRetry: true });
    } else {
      clearAuthTokens();
    }
  }

  if (!response.ok) {
    let detail = `Request failed with ${response.status}`;
    try {
      const body: unknown = await response.json();
      detail = parseApiErrorBody(body, detail);
    } catch {
      // ignore JSON parse errors
    }
    throw new Error(detail);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}
