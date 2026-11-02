import { Container } from "@/components/layout/Container";
import { toHeadingCase } from "@/lib/headingCase";

type LegalPageProps = {
  title: string;
  updated: string;
  children: React.ReactNode;
};

export function LegalPage({ title, updated, children }: LegalPageProps) {
  return (
    <div className="section-y">
      <Container className="max-w-3xl">
        <h1 className="text-4xl font-semibold tracking-tight text-[#111111]">
          {toHeadingCase(title)}
        </h1>
        <p className="mt-2 text-sm text-[#6b7280]">Last updated {updated}</p>
        <div className="prose-legal mt-8 space-y-4 text-sm leading-7 text-[#6b7280]">{children}</div>
      </Container>
    </div>
  );
}
