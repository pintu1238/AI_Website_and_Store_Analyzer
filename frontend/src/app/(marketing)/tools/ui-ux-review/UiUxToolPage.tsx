"use client";

import { EnhancedToolLandingPage } from "@/components/marketing/EnhancedToolLandingPage";
import { UI_UX_TOOL_CONFIG } from "@/data/enhancedToolConfigs";

export function UiUxToolPage() {
  return <EnhancedToolLandingPage config={UI_UX_TOOL_CONFIG} />;
}