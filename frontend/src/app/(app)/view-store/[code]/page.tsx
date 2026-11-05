import { ReportChromeProvider } from "@/components/audit/reportChrome";
import { ViewStoreClient } from "./ViewStoreClient";

type PageProps = {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ template?: string; store?: string }>;
};

export default async function ViewStorePage({ params, searchParams }: PageProps) {
  const { code } = await params;
  const sp = await searchParams;
  const initialTemplate = sp.template ?? sp.store;
  return (
    <ReportChromeProvider>
      <ViewStoreClient code={code} initialTemplate={initialTemplate} />
    </ReportChromeProvider>
  );
}
