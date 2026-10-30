"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { SessionBootSplash } from "@/components/auth/SessionBootSplash";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";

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
    return <SessionBootSplash subtitle="Verifying your session…" />;
  }

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}