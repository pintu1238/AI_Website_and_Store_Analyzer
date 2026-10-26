import type { Metadata } from "next";

import { ToolLandingPage } from "@/components/marketing/ToolLandingPage";
import { PRE_DEPLOY_SEO_LANDING } from "@/data/toolLandings";

export const metadata: Metadata = {
  title: "Pre-deployment search check | Analyzer",
  description: "Catch robots, canonical, and metadata regressions before launch.",
};

export default function PreDeploymentSeoPage() {
  return <ToolLandingPage content={PRE_DEPLOY_SEO_LANDING} />;
}