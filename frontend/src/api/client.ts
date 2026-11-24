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
  timeoutMs?: number;
};

async function requestOnce(
  path: string,
  options: ApiFetchOptions,
): Promise<Response> {
  const { auth, skipRefreshRetry: _skip, timeoutMs, ...init } = options;
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json");
  }

  if (auth) {
    const token = getAccessToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const requestTimeoutMs = timeoutMs ?? 25_000;
  const controller = new AbortController();
  const timeoutId =
    typeof window !== "undefined"
      ? window.setTimeout(() => controller.abort(), requestTimeoutMs)
      : undefined;

  try {
    return await fetch(`${API_URL}${path}`, {
      ...init,
      headers,
      cache: "no-store",
      signal: init.signal ?? controller.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error(
        `Backend did not respond within ${requestTimeoutMs / 1000}s (${API_URL}). ` +
          "Confirm the API is running (python run.py in backend/), Redis on port 6380 if scans queue, then retry.",
      );
    }
    throw error;
  } finally {
    if (timeoutId !== undefined) {
      window.clearTimeout(timeoutId);
    }
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function isRetryableApiError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    message.includes("503") ||
    lower.includes("database connection") ||
    lower.includes("temporarily unavailable")
  );
}

async function apiFetchOnce<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  if (options.auth) {
    await ensureAuthSession();
    if (!getAccessToken()) {
      throw new Error("Not authenticated");
    }
  }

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
    let detail =
      response.status === 503
        ? "Database is temporarily unavailable. Wait a few seconds and refresh."
        : `Request failed with ${response.status}`;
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

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const maxAttempts =
    path.startsWith("/health") || options.auth === false ? 1 : 2;
  let lastError: Error | undefined;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await apiFetchOnce<T>(path, options);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      if (!isRetryableApiError(lastError.message) || attempt === maxAttempts - 1) {
        throw lastError;
      }
      await sleep(250 * (attempt + 1));
    }
  }

  throw lastError ?? new Error("Request failed");
}
