import { redirect } from "next/navigation";

import { ROUTES } from "@/constants/routes";

/** Legacy URL — permanent move to search-visibility. */
export default function LegacySeoCheckerRedirect() {
  redirect(ROUTES.toolsSearchVisibility);
}