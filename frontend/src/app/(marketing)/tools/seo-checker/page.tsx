import type { Metadata } from "next";

import { SearchVisibilityToolPage } from "./SearchVisibilityToolPage";

export const metadata: Metadata = {
  title: "Free on-page search visibility checker | Analyzer",
  description:
    "Audit titles, meta descriptions, canonicals, headings, and crawlability on any public URL.",
};

export default function SeoCheckerPage() {
  return <SearchVisibilityToolPage />;
}