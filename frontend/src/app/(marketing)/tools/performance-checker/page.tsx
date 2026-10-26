import type { Metadata } from "next";

import { ToolLandingPage } from "@/components/marketing/ToolLandingPage";
import { PERFORMANCE_CHECKER_LANDING } from "@/data/toolLandings";

export const metadata: Metadata = {
  title: "Website speed & Core Web Vitals checker | Analyzer",
  description: "Benchmark LCP, layout stability, and interaction readiness on a live URL.",
};

export default function PerformanceCheckerPage() {
  return <ToolLandingPage content={PERFORMANCE_CHECKER_LANDING} />;
}