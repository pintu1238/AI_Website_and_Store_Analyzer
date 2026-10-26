import type { Metadata } from "next";

import { UiUxToolPage } from "./UiUxToolPage";

export const metadata: Metadata = {
  title: "AI-powered UI/UX website review | Analyzer",
  description: "Review hierarchy, mobile ergonomics, typography, and interaction patterns.",
};

export default function UiUxReviewPage() {
  return <UiUxToolPage />;
}