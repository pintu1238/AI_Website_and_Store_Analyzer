"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { setAccessToken, setRefreshToken } from "@/api/client";
import { SessionBootSplash } from "@/components/auth/SessionBootSplash";
import { Button } from "@/components/ui/Button";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import {
  consumeAuthNext,
  parseGoogleCallbackQuery,
  searchWithoutAuthTokens,
  type GoogleCallbackParams,
} from "@/lib/googleContinue";
import { AuthLayout } from "@/layouts/AuthLayout";

const MISSING_TOKENS = "Google sign-in did not return a session. Try again from the sign-in page.";

let capturedCallback: GoogleCallbackParams | null = null;

function onAuthCallbackPage(): boolean {
  const path = window.location.pathname;
  return path === "/auth/callback" || path === "/auth/callback/";
}

function takeGoogleCallbackFromWindow(): GoogleCallbackParams {
  if (typeof window === "undefined" || !onAuthCallbackPage()) {
    return { accessToken: null, refreshToken: null, nextPath: null };
  }

  const current = parseGoogleCallbackQuery(window.location.search);
  if (current.accessToken && current.refreshToken) {
    setAccessToken(current.accessToken);
    setRefreshToken(current.refreshToken);
    const search = searchWithoutAuthTokens(window.location.search);
    const path = `${window.location.pathname}${search}${window.location.hash}`;
    window.history.replaceState(window.history.state, "", path);
    capturedCallback = current;
    return current;
  }

  if (capturedCallback?.accessToken && capturedCallback.refreshToken) {
    return capturedCallback;
  }

  return current;
}

if (typeof window !== "undefined") {
  takeGoogleCallbackFromWindow();
}

function destinationAfterGoogle(parsed: GoogleCallbackParams): string {
  let stored: string | null = null;
  try {
    stored = consumeAuthNext(window.sessionStorage);
  } catch {
    stored = null;
  }
  return parsed.nextPath ?? stored ?? ROUTES.dashboard;
}

export default function AuthCallbackPage() {
  const router = useRouter();
  const { loginWithTokens } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const parsed = takeGoogleCallbackFromWindow();
    if (!parsed.accessToken || !parsed.refreshToken) {
      const id = window.setTimeout(() => setError(MISSING_TOKENS), 0);
      return () => window.clearTimeout(id);
    }

    const accessToken = parsed.accessToken;
    const refreshToken = parsed.refreshToken;
    let alive = true;

    void (async () => {
      try {
        await loginWithTokens(accessToken, refreshToken);
        if (!alive) return;
        const destination = destinationAfterGoogle(parsed);
        capturedCallback = null;
        router.replace(destination);
      } catch (err) {
        if (!alive) return;
        setError(err instanceof Error ? err.message : "Google sign-in failed");
      }
    })();

    return () => {
      alive = false;
    };
  }, [loginWithTokens, router]);

  if (error) {
    return (
      <AuthLayout title="Google sign-in failed" subtitle="We could not finish signing you in.">
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        <Button href={ROUTES.login} className="mt-4 w-full">
          Back to sign in
        </Button>
      </AuthLayout>
    );
  }

  return <SessionBootSplash subtitle="Signing you in…" />;
}
