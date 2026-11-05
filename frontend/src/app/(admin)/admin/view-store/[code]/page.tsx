import { ReportChromeProvider } from "@/components/audit/reportChrome";
import { ViewStoreClient } from "@/app/(app)/view-store/[code]/ViewStoreClient";

export const instant = false;

type PageProps = {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ template?: string; store?: string }>;
};

export default async function AdminViewStorePage({
  params,
  searchParams,
}: PageProps) {
  const { code } = await params;
  const sp = await searchParams;
  const initialTemplate = sp.template ?? sp.store;

  return (
    <ReportChromeProvider admin>
      <ViewStoreClient
        code={code}
        initialTemplate={initialTemplate}
        admin
      />
    </ReportChromeProvider>
  );
}
