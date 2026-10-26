import { ToolPage } from "@/components/marketing/ToolPage";

export default function UiUxReviewPage() {
  return (
    <ToolPage
      kicker="UI/UX review"
      title="AI-powered UI/UX website review"
      description="Get design feedback on layout, typography, mobile viewport, and tap targets so the page is easier to scan and use."
      points={[
        "Visual hierarchy and spacing",
        "Typography scale and readability",
        "Mobile viewport and tap targets",
        "Content structure for scanning",
      ]}
    />
  );
}
