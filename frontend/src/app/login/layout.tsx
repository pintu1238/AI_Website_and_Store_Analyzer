import type { ReactNode } from "react";

import LoginLayoutClient from "./LoginLayoutClient";

export const instant = false;

export default function LoginLayout({ children }: { children: ReactNode }) {
  return <LoginLayoutClient>{children}</LoginLayoutClient>;
}