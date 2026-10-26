import AuditOverviewClient from "./AuditOverviewClient";

// Auth-gated client page can be dropped during instant-nav validation.
export const instant = false;

export default function AuditOverviewPage() {
  return <AuditOverviewClient />;
}
