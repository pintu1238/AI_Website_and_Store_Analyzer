import type { Metadata } from "next";

import { AboutStorySections } from "./AboutStorySections";

export const metadata: Metadata = {
  title: "About Us | SignalCart",
  description:
    "SignalCart scores public Shopify storefronts on a conversion checklist so teams know which trust, urgency, and product-page fixes to ship first.",
};

export default function AboutPage() {
  return <AboutStorySections />;
}
