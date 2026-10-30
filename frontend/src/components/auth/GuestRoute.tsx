"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { SessionBootSplash } from "@/components/auth/SessionBootSplash";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";

type GuestRouteProps = {
  children: ReactNode;
};

export function GuestRoute({ children }: GuestRouteProps) {
  const router = useRouter();
  const { isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      const next = new URLSearchParams(window.location.search).get("next");
      const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
      router.replace(safeNext ?? ROUTES.dashboard);
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return <SessionBootSplash subtitle="Preparing sign-in…" className="min-h-full flex-1" />;
  }

  if (isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}