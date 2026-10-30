"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

import { ROUTES } from "@/constants/routes";
import { AuthLayout } from "@/layouts/AuthLayout";
import { toHeadingCase } from "@/lib/headingCase";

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
          <p className="rounded-xl border border-[#c4f542]/40 bg-[#eef6c4] px-4 py-3 text-sm text-[#111111]">
            If an account exists for <strong>{email}</strong>, reset instructions
            will be sent once the backend email flow is live.
          </p>
          <Link
            href={ROUTES.login}
            className="inline-flex text-sm font-medium text-[#111111]"
          >
            {toHeadingCase("Back to login")}
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-[#111111]">Email</span>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#e5e7eb] bg-white px-3 text-sm outline-none focus:border-[#c4f542] focus:ring-4 focus:ring-[#c4f542]/25"
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[#c4f542] text-sm font-medium text-[#111111] hover:bg-[#b0e030] disabled:opacity-60"
          >
            {loading ? toHeadingCase("Sending...") : toHeadingCase("Send reset link")}
          </button>

          <p className="text-sm text-[#6b7280]">
            Remembered password?{" "}
            <Link href={ROUTES.login} className="font-medium text-[#111111]">
              Login
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
