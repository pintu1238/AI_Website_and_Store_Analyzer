import AuditPagesClient from "@/app/(app)/audits/[id]/pages/AuditPagesClient";
import { ReportChromeProvider } from "@/components/audit/reportChrome";

export const instant = false;

export default function AdminAuditPagesPage() {
  return (
    <ReportChromeProvider admin>
      <AuditPagesClient />
    </ReportChromeProvider>
  );
}
