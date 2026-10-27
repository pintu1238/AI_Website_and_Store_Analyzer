import type { Metadata } from "next";

import { PreDeployToolPage } from "./PreDeployToolPage";

export const metadata: Metadata = {
  title: "Pre-deployment search check | Analyzer",
  description: "Catch robots, canonical, and metadata regressions before launch.",
};

export default function PreDeploymentSeoPage() {
  return <PreDeployToolPage />;
}