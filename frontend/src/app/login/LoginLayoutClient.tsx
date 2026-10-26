"use client";

import type { ReactNode } from "react";

import { GuestRoute } from "@/components/auth/GuestRoute";

export default function LoginLayoutClient({ children }: { children: ReactNode }) {
  return <GuestRoute>{children}</GuestRoute>;
}