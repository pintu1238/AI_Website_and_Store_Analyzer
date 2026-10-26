import Link from "next/link";

import { ConnectionStatus } from "@/components/ConnectionStatus";
import { APP_NAME } from "@/constants/app";
import { ROUTES } from "@/constants/routes";

export default function Home() {
  return (
    <div className="flex min-h-full flex-1 items-center justify-center bg-zinc-100 px-4 py-16">
      <main className="w-full max-w-xl space-y-6 rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <div>
          <p className="text-sm font-medium tracking-wide text-zinc-500 uppercase">
            {APP_NAME}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900">
            SaaS foundation ready
          </h1>
          <p className="mt-2 text-zinc-600">
            Modular folder structure is in place. Auth v1 is live — register and
            login to open the dashboard.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href={ROUTES.signup}
            className="inline-flex h-11 items-center justify-center rounded-lg bg-zinc-900 px-5 text-sm font-medium text-white hover:bg-zinc-800"
          >
            Sign up
          </Link>
          <Link
            href={ROUTES.login}
            className="inline-flex h-11 items-center justify-center rounded-lg border border-zinc-300 px-5 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
          >
            Login
          </Link>
          <Link
            href={ROUTES.dashboard}
            className="inline-flex h-11 items-center justify-center rounded-lg border border-zinc-300 px-5 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
          >
            Dashboard
          </Link>
        </div>

        <ConnectionStatus />
      </main>
    </div>
  );
}
