import { ToolPage } from "@/components/marketing/ToolPage";

export default function JavascriptSeoAuditPage() {
  return (
    <ToolPage
      kicker="JavaScript SEO"
      title="JavaScript SEO audit tool"
      description="Check modern JavaScript sites for crawlable content, metadata, and hydration gaps that search engines may miss."
      points={[
        "Indexable text in the rendered document",
        "Metadata available without extra client work",
        "Heading and link structure after render",
        "Framework-friendly crawlability checks",
      ]}
    />
  );
}
