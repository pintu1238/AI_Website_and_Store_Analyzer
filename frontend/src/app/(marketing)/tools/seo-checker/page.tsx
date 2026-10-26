import type { Metadata } from "next";

import { ToolLandingPage } from "@/components/marketing/ToolLandingPage";
import { SEO_CHECKER_LANDING } from "@/data/toolLandings";

export const metadata: Metadata = {
  title: "Free on-page SEO checker | Analyzer",
  description:
    "Audit titles, meta descriptions, canonicals, headings, and crawlability on any public URL.",
};

export default function SeoCheckerPage() {
  return <ToolLandingPage content={SEO_CHECKER_LANDING} />;
}