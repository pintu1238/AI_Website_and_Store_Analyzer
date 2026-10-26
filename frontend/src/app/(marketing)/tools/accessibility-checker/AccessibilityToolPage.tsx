"use client";

import { EnhancedToolLandingPage } from "@/components/marketing/EnhancedToolLandingPage";
import { ACCESSIBILITY_TOOL_CONFIG } from "@/data/enhancedToolConfigs";

export function AccessibilityToolPage() {
  return <EnhancedToolLandingPage config={ACCESSIBILITY_TOOL_CONFIG} />;
}