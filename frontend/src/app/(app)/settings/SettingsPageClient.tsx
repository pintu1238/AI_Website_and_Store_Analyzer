"use client";

import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { ROUTES } from "@/constants/routes";

export default function SettingsPageClient() {
  return (
    <AppShell title="Settings" description="Account and application preferences">
      <EmptyState
        title="Settings coming soon"
        description="Notification preferences, password change, and API options will be added later."
        actionLabel="View profile"
        actionHref={ROUTES.profile}
      />
    </AppShell>
  );
}