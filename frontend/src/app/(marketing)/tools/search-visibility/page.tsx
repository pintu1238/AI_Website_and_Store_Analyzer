import type { Metadata } from "next";

import { SearchVisibilityToolPage } from "./SearchVisibilityToolPage";

export const metadata: Metadata = {
  title: "Search visibility for Shopify storefronts | SignalCart",
  description:
    "Check titles, descriptions, canonicals, and headings on a public homepage, collection, or product page. Ranked findings, free to start.",
};

export default function SearchVisibilityRoutePage() {
  return <SearchVisibilityToolPage />;
}