import type { ReactNode } from "react";

import SignupLayoutClient from "./SignupLayoutClient";

export const instant = false;

export default function SignupLayout({ children }: { children: ReactNode }) {
  return <SignupLayoutClient>{children}</SignupLayoutClient>;
}