import type { Metadata } from "next";

import { PerformanceToolPage } from "./PerformanceToolPage";

export const metadata: Metadata = {
  title: "Website speed & Core Web Vitals checker | Analyzer",
  description: "Benchmark LCP, layout stability, and interaction readiness on a live URL.",
};

export default function PerformanceCheckerPage() {
  return <PerformanceToolPage />;
}