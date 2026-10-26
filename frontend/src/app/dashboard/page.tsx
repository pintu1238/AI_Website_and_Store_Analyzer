"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { fetchMe, type User } from "@/api/auth";
import { clearAccessToken, getAccessToken } from "@/api/client";
import { APP_NAME } from "@/constants/app";
import { ROUTES } from "@/constants/routes";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getAccessToken();
    if (!token) {
      router.replace(ROUTES.login);
      return;
    }

    void fetchMe()
      .then((data) => {
        setUser(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        clearAccessToken();
        setError(err instanceof Error ? err.message : "Session expired");
        setLoading(false);
        router.replace(ROUTES.login);
      });
  }, [router]);

  function logout() {
    clearAccessToken();
    router.push(ROUTES.login);
  }

  if (loading) {
    return (
      <div className="flex min-h-full flex-1 items-center justify-center text-zinc-600">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-full w-full max-w-3xl flex-1 flex-col px-4 py-10">
      <header className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-zinc-500">{APP_NAME}</p>
          <h1 className="text-2xl font-semibold text-zinc-900">Dashboard</h1>
        </div>
        <div className="flex gap-2">
          <Link
            href={ROUTES.home}
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm"
          >
            Home
          </Link>
          <button
            type="button"
            onClick={logout}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm text-white"
          >
            Logout
          </button>
        </div>
      </header>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {user && (
        <section className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6">
          <h2 className="text-lg font-medium text-zinc-900">Signed in</h2>
          <dl className="mt-4 space-y-2 text-sm text-zinc-700">
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-500">Name</dt>
              <dd>{user.full_name}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-500">Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-zinc-500">Verified</dt>
              <dd>{user.is_verified ? "Yes" : "No"}</dd>
            </div>
          </dl>
          <p className="mt-6 text-sm text-zinc-500">
            Next: website scanner + audit job pipeline.
          </p>
        </section>
      )}
    </div>
  );
}
