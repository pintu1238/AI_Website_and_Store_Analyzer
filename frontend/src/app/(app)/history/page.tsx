"use client";

import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { ROUTES } from "@/constants/routes";

export default function HistoryPage() {
  return (
    <AppShell title="History" description="Previous audit runs">
      <EmptyState
        title="No audit history"
        description="Completed and failed audits will appear here with scores and timestamps."
        actionLabel="Start a scan"
        actionHref={ROUTES.scanner}
      />
    </AppShell>
  );
}