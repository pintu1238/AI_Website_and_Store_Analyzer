import { HeroScanForm } from "@/components/marketing/HeroScanForm";
import { Container } from "@/components/layout/Container";
import { toHeadingCase } from "@/lib/headingCase";

type ToolPageProps = {
  title: string;
  kicker: string;
  description: string;
  points: string[];
};

export function ToolPage({ title, kicker, description, points }: ToolPageProps) {
  return (
    <div className="hero-mesh section-y">
      <Container className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#111111]">
          {toHeadingCase(kicker)}
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#111111]">
          {toHeadingCase(title)}
        </h1>
        <p className="mt-4 text-base leading-7 text-[#6b7280]">{description}</p>
        <ul className="mt-6 space-y-2 text-sm text-[#111111]">
          {points.map((point) => (
            <li key={point} className="flex gap-2">
              <span className="text-[#111111]">✓</span>
              {point}
            </li>
          ))}
        </ul>
        <div className="mt-10 rounded-[2rem] border border-[#e5e7eb] bg-white p-6">
          <HeroScanForm />
        </div>
      </Container>
    </div>
  );
}
