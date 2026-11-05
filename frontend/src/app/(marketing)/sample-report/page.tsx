import type { Metadata } from "next";

import { SampleReportView } from "@/components/marketing/SampleReportView";

export const metadata: Metadata = {
  title: "Sample Shopify teardown report",
  description:
    "Preview a Shopify conversion checklist report — no login required.",
};

export default function SampleReportPage() {
  return <SampleReportView />;
}
