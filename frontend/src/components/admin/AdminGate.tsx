"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { SessionBootSplash } from "@/components/auth/SessionBootSplash";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";

export function AdminGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { isLoading, isAuthenticated, user } = useAuth();
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      router.replace(ROUTES.login);
      return;
    }
    if (!isAdmin) {
      router.replace(ROUTES.dashboard);
    }
  }, [isLoading, isAuthenticated, isAdmin, router]);

  if (isLoading) {
    return <SessionBootSplash subtitle="Checking admin access…" />;
  }

  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  return <>{children}</>;
}
