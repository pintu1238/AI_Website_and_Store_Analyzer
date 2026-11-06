"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

import { forgotPassword } from "@/api/auth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ROUTES } from "@/constants/routes";
import { AuthLayout } from "@/layouts/AuthLayout";
import { toHeadingCase } from "@/lib/headingCase";

const GENERIC_SUCCESS =
  "If an account exists for that email, reset instructions have been sent.";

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

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await forgotPassword(email);
      setSubmitted(true);
    } catch (err) {
      setError(
        isNetworkError(err)
          ? "Could not reach the server. Check your connection and try again."
          : err instanceof Error && err.message
            ? err.message
            : "Could not send reset instructions",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Reset password"
      subtitle="Enter your email and we will send reset instructions."
    >
      {submitted ? (
        <div className="space-y-4">
          <p className="rounded-xl border border-[#c4f542]/40 bg-[#eef6c4] px-4 py-3 text-sm text-[#111111] dark:border-[rgba(196,245,66,0.28)] dark:bg-[rgba(196,245,66,0.12)] dark:text-[#d9f99d]">
            {GENERIC_SUCCESS}
          </p>
          <Link
            href={ROUTES.login}
            className="inline-flex text-sm font-medium text-[#111111] hover:underline dark:text-[#f4f4f5]"
          >
            {toHeadingCase("Back to login")}
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <Input
            label="Email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? toHeadingCase("Sending...") : toHeadingCase("Send reset link")}
          </Button>

          <p className="text-sm text-[#6b7280] dark:text-[#d4d4d8]">
            Remembered password?{" "}
            <Link href={ROUTES.login} className="font-medium text-[#111111] dark:text-[#fafafa]">
              {toHeadingCase("Login")}
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
