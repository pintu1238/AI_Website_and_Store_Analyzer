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
        <h1 className="text-4xl font-semibold tracking-tight text-[#1b2118]">{title}</h1>
        <p className="mt-2 text-sm text-[#687064]">Last updated {updated}</p>
        <div className="prose-legal mt-8 space-y-4 text-sm leading-7 text-[#687064]">{children}</div>
      </Container>
    </div>
  );
}
