import Link from "next/link";

import { APP_NAME } from "@/constants/app";
import { ROUTES } from "@/constants/routes";

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-full flex-1 bg-[var(--surface)]">
      <aside className="relative hidden w-[42%] overflow-hidden bg-gradient-to-br from-[var(--primary)] via-blue-700 to-[var(--accent)] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-100">
            {APP_NAME}
          </p>
          <h2 className="mt-6 text-3xl font-semibold leading-tight">
            Shopify store audits with a 21-point conversion checklist
          </h2>
          <p className="mt-4 max-w-md text-sm text-blue-100">
            Score urgency, trust, product-page, and cart signals — then fix what
            is missing.
          </p>
        </div>
        <ul className="space-y-3 text-sm text-blue-50">
          <li>• Store checklist score out of 100</li>
          <li>• ✅/❌ group reports for 21 Notes points</li>
          <li>• Home + product + cart crawl focus</li>
        </ul>
      </aside>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--background)] p-8 shadow-xl shadow-slate-500/5">
          <Link href={ROUTES.home} className="text-sm font-medium text-[var(--muted)]">
            ← Back to {APP_NAME}
          </Link>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-[var(--foreground)]">
            {title}
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </main>
    </div>
  );
}