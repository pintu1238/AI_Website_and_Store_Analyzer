import AuditProgressClient from "./AuditProgressClient";

// Auth-gated client page — opt out of instant-navigation validation.
export const instant = false;

export default function AuditProgressPage() {
  return <AuditProgressClient />;
}
