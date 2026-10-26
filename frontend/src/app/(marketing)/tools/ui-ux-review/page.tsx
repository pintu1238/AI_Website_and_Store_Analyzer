import type { Metadata } from "next";

import { ToolLandingPage } from "@/components/marketing/ToolLandingPage";
import { UI_UX_REVIEW_LANDING } from "@/data/toolLandings";

export const metadata: Metadata = {
  title: "AI-powered UI/UX website review | Analyzer",
  description: "Review hierarchy, mobile ergonomics, typography, and interaction patterns.",
};

export default function UiUxReviewPage() {
  return <ToolLandingPage content={UI_UX_REVIEW_LANDING} />;
}