import { Container } from "@/components/layout/Container";

type LegalPageProps = {
  title: string;
  updated: string;
  children: React.ReactNode;
};

export function LegalPage({ title, updated, children }: LegalPageProps) {
  return (
    <div className="py-16 sm:py-20">
      <Container className="max-w-3xl">
        <h1 className="text-4xl font-semibold tracking-tight text-[#111111]">{title}</h1>
        <p className="mt-2 text-sm text-[#6b7280]">Last updated {updated}</p>
        <div className="prose-legal mt-8 space-y-4 text-sm leading-7 text-[#6b7280]">{children}</div>
      </Container>
    </div>
  );
}
