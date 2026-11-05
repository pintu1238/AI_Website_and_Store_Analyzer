import AdminOverviewPageClient from "./AdminOverviewPageClient";

// Auth-gated via AdminGate — opt out of instant-navigation validation.
export const instant = false;

export default function AdminOverviewPage() {
  return <AdminOverviewPageClient />;
}
