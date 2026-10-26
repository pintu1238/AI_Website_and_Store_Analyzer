import { ToolPage } from "@/components/marketing/ToolPage";

export default function AccessibilityCheckerPage() {
  return (
    <ToolPage
      kicker="Accessibility checker"
      title="Web accessibility (WCAG 2.1) checker"
      description="Run automated accessibility checks for contrast, missing labels, landmarks, and ARIA issues before they become user blockers."
      points={[
        "Contrast and text readability",
        "Image alternative text",
        "Form labels and button names",
        "Landmark and heading structure",
      ]}
    />
  );
}
