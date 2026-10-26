"use client";

import type { ReactNode } from "react";

import { GuestRoute } from "@/components/auth/GuestRoute";

export default function LoginLayout({ children }: { children: ReactNode }) {
  return <GuestRoute>{children}</GuestRoute>;
}