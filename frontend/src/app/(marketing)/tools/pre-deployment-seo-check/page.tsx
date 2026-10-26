import { ToolPage } from "@/components/marketing/ToolPage";

export default function PreDeploymentSeoPage() {
  return (
    <ToolPage
      kicker="Release gate"
      title="Pre-deployment SEO check tool"
      description="Catch staging leaks, metadata regressions, and indexability issues before a release goes live."
      points={[
        "Robots and noindex leaks",
        "Canonical and sitemap signals",
        "Title and description regressions",
        "Public URL readiness before DNS cutover",
      ]}
    />
  );
}
