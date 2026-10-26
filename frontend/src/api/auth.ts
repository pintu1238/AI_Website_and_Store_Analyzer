import {
  apiFetch,
  clearAuthTokens,
  getRefreshToken,
  registerTokenRefresh,
  setAccessToken,
  setRefreshToken,
} from "@/api/client";

export type User = {
  id: string;
  email: string;
  full_name: string;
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
    });
    applyAuthResponse(data);
    return true;
  } catch {
    clearAuthTokens();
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

export async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  const data = await apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  applyAuthResponse(data);
  return data;
}

export async function refreshSession(): Promise<AuthResponse> {
  const refresh_token = getRefreshToken();
  if (!refresh_token) {
    throw new Error("No refresh token");
  }
  const data = await apiFetch<AuthResponse>("/auth/refresh", {
    method: "POST",
    body: JSON.stringify({ refresh_token }),
  });
  applyAuthResponse(data);
  return data;
}

export async function logoutUser(): Promise<void> {
  const refresh_token = getRefreshToken();
  if (refresh_token) {
    try {
      await apiFetch<void>("/auth/logout", {
        method: "POST",
        body: JSON.stringify({ refresh_token }),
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