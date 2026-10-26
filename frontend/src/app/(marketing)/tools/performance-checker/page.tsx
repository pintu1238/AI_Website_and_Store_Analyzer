import { ToolPage } from "@/components/marketing/ToolPage";

export default function PerformanceCheckerPage() {
  return (
    <ToolPage
      kicker="Performance checker"
      title="Website speed & Core Web Vitals checker"
      description="Measure loading, visual stability, and interactivity signals so you know why a page feels slow — and what to optimize first."
      points={[
        "Largest Contentful Paint style loading signals",
        "Layout shift and visual stability",
        "Blocking resources and page weight",
        "Mobile-friendly performance snapshot",
      ]}
    />
  );
}
