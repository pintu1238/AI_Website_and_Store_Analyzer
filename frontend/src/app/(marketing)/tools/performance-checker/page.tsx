import type { Metadata } from "next";

import { PerformanceToolPage } from "./PerformanceToolPage";

export const metadata: Metadata = {
  title: "Shopify store speed check | SignalCart",
  description:
    "Check load, layout shift, and tap delay on a public Shopify URL, then save the brief next to your conversion checklist.",
};

export default function PerformanceCheckerPage() {
  return <PerformanceToolPage />;
}