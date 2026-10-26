"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/constants/routes";

type ProtectedRouteProps = {
  children: ReactNode;
};

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const router = useRouter();
  const { isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(ROUTES.login);
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 bg-[#f7f9f4] px-4 text-center text-sm text-[#687064]">
        <p>Checking session…</p>
        <p className="max-w-sm text-xs text-[#687064]/80">
          If this lasts more than a few seconds, start the FastAPI backend and confirm{" "}
          <code className="rounded bg-white px-1">NEXT_PUBLIC_API_URL</code> in{" "}
          <code className="rounded bg-white px-1">.env.local</code>.
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}