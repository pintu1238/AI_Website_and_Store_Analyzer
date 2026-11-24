"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";

import { resetPassword } from "@/api/auth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ROUTES } from "@/constants/routes";
import { AuthLayout } from "@/layouts/AuthLayout";
import { toHeadingCase } from "@/lib/headingCase";

function isNetworkError(err: unknown): boolean {
  if (err instanceof TypeError) return true;
  if (!(err instanceof Error)) return false;
  const message = err.message.toLowerCase();
  return (
    message.includes("failed to fetch") ||
    message.includes("networkerror") ||
    message.includes("network request failed") ||
    message.includes("load failed") ||
    message.includes("did not respond")
  );
}

function isInvalidTokenError(message: string): boolean {
  return /invalid or expired/i.test(message);
}

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = (searchParams.get("token") ?? "").trim();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const tokenRejected = error !== null && isInvalidTokenError(error);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      await resetPassword({ token, new_password: password });
      router.push(`${ROUTES.login}?reset=1`);
    } catch (err) {
      if (isNetworkError(err)) {
        setError("Could not reach the server. Check your connection and try again.");
      } else if (err instanceof Error && err.message) {
        setError(err.message);
      } else {
        setError("Could not reset password");
      }
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <AuthLayout
        title="Reset password"
        subtitle="Open the reset link from your email to choose a new password."
      >
        <div className="space-y-4">
          <p className="rounded-xl border border-[#e5e7eb] bg-white px-4 py-3 text-sm text-[#111111] dark:border-[#3f3f46] dark:bg-[#141414] dark:text-[#f4f4f5]">
            This page needs the link from your reset email. Open that email, or request a new link.
          </p>
          <Link
            href={ROUTES.forgotPassword}
            className="inline-flex text-sm font-medium text-[#111111] hover:underline dark:text-[#f4f4f5]"
          >
            {toHeadingCase("Request a reset link")}
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Choose a new password"
      subtitle="Enter a new password for your account."
    >
      {tokenRejected ? (
        <div className="space-y-4">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          <Link
            href={ROUTES.forgotPassword}
            className="inline-flex text-sm font-medium text-[#111111] hover:underline dark:text-[#f4f4f5]"
          >
            {toHeadingCase("Request a new reset link")}
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <Input
            label="New password"
            type="password"
            minLength={8}
            required
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <p className="text-xs text-[#6b7280] dark:text-[#a1a1aa]">
            Password must include at least one letter and one number.
          </p>
          <Input
            label="Confirm password"
            type="password"
            minLength={8}
            required
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? toHeadingCase("Updating password...") : toHeadingCase("Update password")}
          </Button>

          <p className="text-sm text-[#6b7280] dark:text-[#d4d4d8]">
            Link expired?{" "}
            <Link
              href={ROUTES.forgotPassword}
              className="font-medium text-[#111111] dark:text-[#fafafa]"
            >
              {toHeadingCase("Request a new one")}
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}

export default function ResetPasswordPageClient() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-[var(--muted)]">Loading…</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
