import { BrandLogo } from "@/components/brand/BrandLogo";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-white">
      <Navbar variant="marketing" />
      <main className="hero-mesh flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-[2rem] bg-[#f7f9f4] p-8 shadow-[0_24px_60px_rgba(27,33,24,0.08)]">
          <div className="mb-6 flex justify-center">
            <BrandLogo href="/" />
          </div>
          <h1 className="text-center text-2xl font-semibold tracking-tight text-[#1b2118]">
            {title}
          </h1>
          <p className="mt-2 text-center text-sm text-[#687064]">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
