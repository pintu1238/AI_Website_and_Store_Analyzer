import type { Metadata } from "next";

import { ToolLandingPage } from "@/components/marketing/ToolLandingPage";
import { ACCESSIBILITY_CHECKER_LANDING } from "@/data/toolLandings";

export const metadata: Metadata = {
  title: "Web accessibility checker | Analyzer",
  description: "Find contrast, alt text, label, and landmark issues on public pages.",
};

export default function AccessibilityCheckerPage() {
  return <ToolLandingPage content={ACCESSIBILITY_CHECKER_LANDING} />;
}