import AuditOverviewClient from "@/app/(app)/audits/[id]/AuditOverviewClient";
import { ReportChromeProvider } from "@/components/audit/reportChrome";

export const instant = false;

export default function AdminAuditReportPage() {
  return (
    <ReportChromeProvider admin>
      <AuditOverviewClient />
    </ReportChromeProvider>
  );
}
