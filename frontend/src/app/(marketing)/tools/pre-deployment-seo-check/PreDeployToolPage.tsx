"use client";

import { EnhancedToolLandingPage } from "@/components/marketing/EnhancedToolLandingPage";
import { PRE_DEPLOY_TOOL_CONFIG } from "@/data/enhancedToolConfigs";

export function PreDeployToolPage() {
  return <EnhancedToolLandingPage config={PRE_DEPLOY_TOOL_CONFIG} />;
}