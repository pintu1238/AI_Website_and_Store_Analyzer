"use client";

import { EnhancedToolLandingPage } from "@/components/marketing/EnhancedToolLandingPage";
import { PERFORMANCE_TOOL_CONFIG } from "@/data/enhancedToolConfigs";

export function PerformanceToolPage() {
  return <EnhancedToolLandingPage config={PERFORMANCE_TOOL_CONFIG} />;
}