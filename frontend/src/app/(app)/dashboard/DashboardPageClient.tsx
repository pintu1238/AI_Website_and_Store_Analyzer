"use client";

import { Suspense } from "react";

import { DashboardView } from "@/components/dashboard/DashboardView";

export default function DashboardPageClient() {
  return (
    <Suspense
      fallback={
        <div className="dashboard-canvas flex min-h-[60vh] items-center justify-center text-sm text-[#687064]">
          Loading dashboard…
        </div>
      }
    >
      <DashboardView />
    </Suspense>
  );
}
