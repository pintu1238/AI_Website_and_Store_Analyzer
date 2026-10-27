import type { Metadata } from "next";

import { JsSeoToolPage } from "./JsSeoToolPage";

export const metadata: Metadata = {
  title: "JavaScript crawl audit tool | Analyzer",
  description: "Audit SSR content, hydration risk, and crawlable links on JS-heavy sites.",
};

export default function JavascriptSeoAuditPage() {
  return <JsSeoToolPage />;
}