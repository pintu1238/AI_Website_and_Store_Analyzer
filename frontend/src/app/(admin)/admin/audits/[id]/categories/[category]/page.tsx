import CategoryReportClient from "@/app/(app)/audits/[id]/categories/[category]/CategoryReportClient";
import { ReportChromeProvider } from "@/components/audit/reportChrome";

export const instant = false;

export default function AdminAuditCategoryPage() {
  return (
    <ReportChromeProvider admin>
      <CategoryReportClient />
    </ReportChromeProvider>
  );
}
