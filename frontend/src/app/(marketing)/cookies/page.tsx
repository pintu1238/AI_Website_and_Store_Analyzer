import type { Metadata } from "next";

import { CookiesPolicyPage } from "./CookiesPolicyPage";

export const metadata: Metadata = {
  title: "Cookie Policy | Analyzer",
  description:
    "How AI Website Analyzer uses cookies and browser storage — essential auth only, no ad trackers.",
};

export default function CookiesPage() {
  return <CookiesPolicyPage />;
}