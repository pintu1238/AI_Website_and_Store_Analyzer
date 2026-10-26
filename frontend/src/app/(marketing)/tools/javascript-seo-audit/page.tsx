import type { Metadata } from "next";

import { ToolLandingPage } from "@/components/marketing/ToolLandingPage";
import { JS_SEO_LANDING } from "@/data/toolLandings";

export const metadata: Metadata = {
  title: "JavaScript crawl audit tool | Analyzer",
  description: "Audit SSR content, hydration risk, and crawlable links on JS-heavy sites.",
};

export default function JavascriptSeoAuditPage() {
  return <ToolLandingPage content={JS_SEO_LANDING} />;
}