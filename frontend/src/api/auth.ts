import {
  apiFetch,
  clearAuthTokens,
  ensureAuthSession,
  getAccessToken,
  getRefreshToken,
  isAccessTokenFresh,
  registerTokenRefresh,
  setAccessToken,
  setRefreshToken,
} from "@/api/client";

export type User = {
  id: string;
  email: string;
  full_name: string;
  role?: "user" | "admin" | string;
  auth_provider: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
};

export type AuthResponse = {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
};

export type RegisterPayload = {
  full_name: string;
  email: string;
  password: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type MessageResponse = {
  message: string;
};

export type ResetPasswordPayload = {
  token: string;
  new_password: string;
};

export type ChangePasswordPayload = {
  current_password?: string | null;
  new_password: string;
};

export function applyAuthResponse(data: AuthResponse): void {
  setAccessToken(data.access_token);
  setRefreshToken(data.refresh_token);
}

async function refreshTokensFromStorage(): Promise<boolean> {
  const refresh_token = getRefreshToken();
  if (!refresh_token) {
    return false;
  }

  try {
    const data = await apiFetch<AuthResponse>("/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refresh_token }),
      skipRefreshRetry: true,
    });
    applyAuthResponse(data);
    return true;
  } catch {
    return false;
  }
}

registerTokenRefresh(refreshTokensFromStorage);

export async function registerUser(
  payload: RegisterPayload,
): Promise<AuthResponse> {
  const data = await apiFetch<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  applyAuthResponse(data);
  return data;
}

export async function forgotPassword(email: string): Promise<MessageResponse> {
  return apiFetch<MessageResponse>("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(
  payload: ResetPasswordPayload,
): Promise<MessageResponse> {
  return apiFetch<MessageResponse>("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function changePassword(
  payload: ChangePasswordPayload,
): Promise<MessageResponse> {
  const refreshToken = getRefreshToken();
  return apiFetch<MessageResponse>("/auth/change-password", {
    method: "POST",
    auth: true,
    body: JSON.stringify({
      ...payload,
      ...(refreshToken ? { refresh_token: refreshToken } : {}),
    }),
  });
}

export async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  const data = await apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  applyAuthResponse(data);
  return data;
}

/** Store a Google handoff, then load the same user login would set from `/auth/me`. */
export async function loginWithTokens(accessToken: string, refreshToken: string): Promise<User> {
  const access = accessToken.trim();
  const refresh = refreshToken.trim();
  if (!access || !refresh) {
    throw new Error("Missing Google sign-in tokens");
  }
  setAccessToken(access);
  setRefreshToken(refresh);
  try {
    return await fetchMe();
  } catch (error) {
    clearAuthTokens();
    throw error;
  }
}

export async function refreshSession(): Promise<boolean> {
  return ensureAuthSession();
}

export async function logoutUser(): Promise<void> {
  const refresh_token = getRefreshToken();
  if (refresh_token) {
    try {
      await apiFetch<void>("/auth/logout", {
        method: "POST",
        body: JSON.stringify({ refresh_token }),
        skipRefreshRetry: true,
      });
    } catch {
      // still clear local session
    }
  }
  clearAuthTokens();
}

export async function fetchMe(): Promise<User> {
  return apiFetch<User>("/auth/me", { auth: true });
}

let bootstrapInFlight: Promise<User | null> | null = null;

async function runBootstrapSession(): Promise<User | null> {
  const hasAccess = Boolean(getAccessToken());
  const hasRefresh = Boolean(getRefreshToken());
  if (!hasAccess && !hasRefresh) {
    return null;
  }

  try {
    if (!isAccessTokenFresh()) {
      const refreshed = await ensureAuthSession();
      if (!refreshed && !isAccessTokenFresh()) {
        clearAuthTokens();
        return null;
      }
    }
    return await fetchMe();
  } catch {
    const refreshed = await ensureAuthSession();
    if (!refreshed) {
      clearAuthTokens();
      return null;
    }
    try {
      return await fetchMe();
    } catch {
      clearAuthTokens();
      return null;
    }
  }
}

/**
 * Bootstrap session once (single-flight): refresh if needed, then /me.
 * Safe under React Strict Mode double-mount.
 */
export function bootstrapSession(): Promise<User | null> {
  if (!bootstrapInFlight) {
    bootstrapInFlight = runBootstrapSession().finally(() => {
      bootstrapInFlight = null;
    });
  }
  return bootstrapInFlight;
}
