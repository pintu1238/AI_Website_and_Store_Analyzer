import { ToolPage } from "@/components/marketing/ToolPage";

export default function SeoCheckerPage() {
  return (
    <ToolPage
      kicker="SEO checker"
      title="Free on-page SEO checker"
      description="Audit metadata, heading structure, canonical integrity, robots directives, and structured data — then get a ranked list of SEO fixes."
      points={[
        "Title and meta description length",
        "Canonical and robots signals",
        "Heading outline and keyword placement",
        "Schema / structured data presence",
      ]}
    />
  );
}
