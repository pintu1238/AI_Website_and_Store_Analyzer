"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { DashboardView } from "@/components/dashboard/DashboardView";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { toHeadingCase } from "@/lib/headingCase";

function AdminHomeRedirect({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading } = useAuth();
  const stayInWorkspace = searchParams.get("workspace") === "1";

  useEffect(() => {
    if (isLoading) return;
    if (user?.role === "admin" && !stayInWorkspace) {
      router.replace(ROUTES.admin);
    }
  }, [isLoading, user?.role, stayInWorkspace, router]);

  if (!isLoading && user?.role === "admin" && !stayInWorkspace) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-[#6b7280] dark:text-[#a1a1aa]">
        {toHeadingCase("Opening admin console…")}
      </div>
    );
  }

  return <>{children}</>;
}

export default function DashboardPageClient() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center text-sm text-[#6b7280]">
          {toHeadingCase("Loading dashboard…")}
        </div>
      }
    >
      <AdminHomeRedirect>
        <DashboardView />
      </AdminHomeRedirect>
    </Suspense>
  );
}
