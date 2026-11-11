"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState, Suspense } from "react";

import { ContinueWithGoogleButton, OrContinueWithEmail } from "@/components/auth/ContinueWithGoogleButton";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { AuthLayout } from "@/layouts/AuthLayout";
import { toHeadingCase } from "@/lib/headingCase";

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register } = useAuth();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await register({
        full_name: fullName,
        email,
        password,
      });
      const next = searchParams.get("next");
      router.push(next ?? ROUTES.dashboard);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signup failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Start running website audits in a few seconds.">
      <div className="mb-5 space-y-5">
        <ContinueWithGoogleButton nextPath={searchParams.get("next")} />
        <OrContinueWithEmail />
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          label="Full name"
          required
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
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
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <p className="text-xs text-[#6b7280] dark:text-[#a1a1aa]">
          Password must include at least one letter and one number.
        </p>

        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? toHeadingCase("Creating account...") : toHeadingCase("Get started")}
        </Button>
      </form>

      <p className="mt-4 text-sm text-[#6b7280] dark:text-[#d4d4d8]">
        Already have an account?{" "}
        <Link href={ROUTES.login} className="font-medium text-[#111111] dark:text-[#fafafa]">
          {toHeadingCase("Sign in")}
        </Link>
      </p>
    </AuthLayout>
  );
}

export default function SignupPageClient() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[var(--muted)]">Loading…</div>}>
      <SignupForm />
    </Suspense>
  );
}