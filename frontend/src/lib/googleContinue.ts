export type GoogleCallbackParams = {
  accessToken: string | null;
  refreshToken: string | null;
  nextPath: string | null;
};

export type AuthNextStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

export const AUTH_NEXT_STORAGE_KEY = "awa_auth_next";

export function googleAuthorizeUrl(apiBaseUrl: string): string {
  const base = apiBaseUrl.trim().replace(/\/+$/, "");
  return `${base}/auth/google`;
}

/** Same-origin path only. Drops protocol-relative and external targets. */
export function safeInternalPath(next: string | null | undefined): string | null {
  if (!next) return null;
  const value = next.trim();
  if (!value.startsWith("/")) return null;
  if (value.startsWith("//") || value.startsWith("/\\")) return null;
  if (value.includes("\\") || value.includes("://") || value.includes("\0")) return null;
  return value;
}

export function parseGoogleCallbackQuery(search: string): GoogleCallbackParams {
  const raw = search.startsWith("?") ? search.slice(1) : search;
  const params = new URLSearchParams(raw);
  const accessToken = params.get("access_token")?.trim() || null;
  const refreshToken = params.get("refresh_token")?.trim() || null;
  return {
    accessToken,
    refreshToken,
    nextPath: safeInternalPath(params.get("next")),
  };
}

export function searchWithoutAuthTokens(search: string): string {
  const raw = search.startsWith("?") ? search.slice(1) : search;
  const params = new URLSearchParams(raw);
  params.delete("access_token");
  params.delete("refresh_token");
  const next = params.toString();
  return next ? `?${next}` : "";
}

export function rememberAuthNext(store: AuthNextStore, next: string | null | undefined): void {
  const safe = safeInternalPath(next);
  if (!safe) {
    store.removeItem(AUTH_NEXT_STORAGE_KEY);
    return;
  }
  store.setItem(AUTH_NEXT_STORAGE_KEY, safe);
}

export function consumeAuthNext(store: AuthNextStore): string | null {
  const value = store.getItem(AUTH_NEXT_STORAGE_KEY);
  store.removeItem(AUTH_NEXT_STORAGE_KEY);
  return safeInternalPath(value);
}
