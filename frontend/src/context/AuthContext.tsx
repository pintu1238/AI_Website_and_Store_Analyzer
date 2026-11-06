"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  bootstrapSession,
  fetchMe,
  loginUser,
  loginWithTokens as loginWithTokensRequest,
  logoutUser,
  registerUser,
  type LoginPayload,
  type RegisterPayload,
  type User,
} from "@/api/auth";
import { clearAuthTokens, getAccessToken, getRefreshToken } from "@/api/client";
import { ROUTES } from "@/constants/routes";

type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<User>;
  loginWithTokens: (accessToken: string, refreshToken: string) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        let me = await bootstrapSession();
        if (!me && (getAccessToken() || getRefreshToken())) {
          me = await fetchMe();
        }
        if (alive) setUser(me);
      } catch {
        clearAuthTokens();
        if (alive) setUser(null);
      } finally {
        if (alive) setIsLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const data = await loginUser(payload);
    setUser(data.user);
    return data.user;
  }, []);

  const loginWithTokens = useCallback(async (accessToken: string, refreshToken: string) => {
    const me = await loginWithTokensRequest(accessToken, refreshToken);
    setUser(me);
    return me;
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const data = await registerUser(payload);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
    setUser(null);
    router.push(ROUTES.login);
  }, [router]);

  const refreshProfile = useCallback(async () => {
    const me = await fetchMe();
    setUser(me);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      loginWithTokens,
      register,
      logout,
      refreshProfile,
    }),
    [user, isLoading, login, loginWithTokens, register, logout, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
