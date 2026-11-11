"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";

import { ContinueWithGoogleButton, OrContinueWithEmail } from "@/components/auth/ContinueWithGoogleButton";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { AuthLayout } from "@/layouts/AuthLayout";
import { toHeadingCase } from "@/lib/headingCase";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const passwordUpdated = searchParams.get("reset") === "1";
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const user = await login({ email, password });
      router.push(user.role === "admin" ? ROUTES.admin : ROUTES.dashboard);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Enter your details to access your account.">
      {passwordUpdated && (
        <p className="mb-4 rounded-xl border border-[#c4f542]/40 bg-[#eef6c4] px-4 py-3 text-sm text-[#111111] dark:border-[rgba(196,245,66,0.28)] dark:bg-[rgba(196,245,66,0.12)] dark:text-[#d9f99d]">
          Password updated. Sign in with your new password.
        </p>
      )}

      <div className="mb-5 space-y-5">
        <ContinueWithGoogleButton nextPath={searchParams.get("next")} />
        <OrContinueWithEmail />
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <PasswordInput
          label="Password"
          minLength={8}
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <div className="text-right">
          <Link
            href={ROUTES.forgotPassword}
            className="text-sm font-medium text-[#111111] hover:underline dark:text-[#f4f4f5]"
          >
            {toHeadingCase("Forgot password?")}
          </Link>
        </div>

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? toHeadingCase("Signing in...") : toHeadingCase("Sign in")}
        </Button>
      </form>

      <p className="mt-4 text-sm text-[#6b7280] dark:text-[#d4d4d8]">
        New here?{" "}
        <Link href={ROUTES.signup} className="font-medium text-[#111111] dark:text-[#fafafa]">
          {toHeadingCase("Create account")}
        </Link>
      </p>
    </AuthLayout>
  );
}

export default function LoginPageClient() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[var(--muted)]">Loading…</div>}>
      <LoginForm />
    </Suspense>
  );
}
