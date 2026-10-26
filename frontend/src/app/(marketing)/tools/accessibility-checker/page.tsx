import type { Metadata } from "next";

import { AccessibilityToolPage } from "./AccessibilityToolPage";

export const metadata: Metadata = {
  title: "Web accessibility checker | Analyzer",
  description: "Find contrast, alt text, label, and landmark issues on public pages.",
};

export default function AccessibilityCheckerPage() {
  return <AccessibilityToolPage />;
}