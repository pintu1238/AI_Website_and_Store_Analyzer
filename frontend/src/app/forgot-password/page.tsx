"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

import { ROUTES } from "@/constants/routes";
import { AuthLayout } from "@/layouts/AuthLayout";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);

    // API not implemented yet — UI-only stub for Day 2.
    await new Promise((resolve) => setTimeout(resolve, 600));
    setSubmitted(true);
    setLoading(false);
  }

  return (
    <AuthLayout
      title="Reset password"
      subtitle="Enter your email and we will send reset instructions when email service is enabled."
    >
      {submitted ? (
        <div className="space-y-4">
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            If an account exists for <strong>{email}</strong>, reset instructions
            will be sent once the backend email flow is live.
          </p>
          <Link
            href={ROUTES.login}
            className="inline-flex text-sm font-medium text-zinc-900"
          >
            Back to login
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-zinc-700">Email</span>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 w-full rounded-lg border border-zinc-300 px-3 text-sm outline-none focus:border-zinc-500"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#505b3b] text-sm font-medium text-[#f7f9f4] hover:bg-[#434d32] disabled:opacity-60"
          >
            {loading ? "Sending..." : "Send reset link"}
          </button>

          <p className="text-sm text-zinc-600">
            Remembered password?{" "}
            <Link href={ROUTES.login} className="font-medium text-zinc-900">
              Login
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}