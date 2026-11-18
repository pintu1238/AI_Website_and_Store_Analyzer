import type { Metadata } from "next";

import { UiUxToolPage } from "./UiUxToolPage";

export const metadata: Metadata = {
  title: "AI-powered UI/UX website review | SignalCart",
  description:
    "Score a live Shopify storefront across nine SignalCart checklist groups — urgency, social proof, product clarity, and checkout — with the same report layout as Dashboard and Audit.",
};

export default function UiUxReviewPage() {
  return <UiUxToolPage />;
}