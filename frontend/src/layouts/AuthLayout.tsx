import { BrandLogo } from "@/components/brand/BrandLogo";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { AuthMotion } from "@/components/motion/AuthMotion";
import { RevealHero } from "@/components/motion/Reveal";
import { toHeadingCase } from "@/lib/headingCase";

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-white">
      <Navbar variant="marketing" />
      <main className="hero-mesh hero-mesh-animated relative flex flex-1 items-center justify-center overflow-hidden px-4 py-16">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="hero-orb hero-orb-1" />
          <div className="hero-orb hero-orb-2" />
        </div>
        <AuthMotion>
          <RevealHero delay={60}>
            <div className="mb-6 flex justify-center">
              <BrandLogo href="/" />
            </div>
          </RevealHero>
          <RevealHero delay={120}>
            <h1 className="text-center text-2xl font-semibold tracking-tight text-[#111111]">
              {toHeadingCase(title)}
            </h1>
            <p className="mt-2 text-center text-sm text-[#6b7280]">{subtitle}</p>
          </RevealHero>
          <RevealHero delay={200}>
            <div className="mt-6">{children}</div>
          </RevealHero>
        </AuthMotion>
      </main>
      <Footer />
    </div>
  );
}
