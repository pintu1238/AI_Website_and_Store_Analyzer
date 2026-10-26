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
    <div className="flex min-h-full flex-1 items-center justify-center bg-zinc-100 px-4 py-16">
      <main className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <Link href={ROUTES.home} className="text-sm font-medium text-zinc-500">
          {APP_NAME}
        </Link>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-zinc-900">
          {title}
        </h1>
        <p className="mt-2 text-sm text-zinc-600">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </main>
    </div>
  );
}
