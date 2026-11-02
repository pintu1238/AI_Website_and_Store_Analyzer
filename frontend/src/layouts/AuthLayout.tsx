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
    <div className="theme-marketing flex min-h-full flex-1 flex-col bg-white dark:bg-[#0f0f0f]">
      <Navbar variant="marketing" />
      <main className="auth-stage relative flex flex-1 items-center justify-center overflow-hidden bg-[#f4f5f3] px-4 py-16 dark:bg-[#0f0f0f]">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="auth-glow auth-glow-a" />
          <div className="auth-glow auth-glow-b" />
        </div>
        <AuthMotion>
          <RevealHero delay={60}>
            <h1 className="text-center text-2xl font-semibold tracking-tight text-[#111111] dark:text-[#fafafa]">
              {toHeadingCase(title)}
            </h1>
            <p className="mt-2 text-center text-sm text-[#6b7280] dark:text-[#d4d4d8]">{subtitle}</p>
          </RevealHero>
          <RevealHero delay={140}>
            <div className="mt-6">{children}</div>
          </RevealHero>
        </AuthMotion>
      </main>
      <Footer />
    </div>
  );
}
