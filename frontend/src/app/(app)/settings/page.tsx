import { redirect } from "next/navigation";

import { ROUTES } from "@/constants/routes";

// Settings UI paused until account preferences API is live — keep route for old bookmarks.
export default function SettingsPage() {
  redirect(ROUTES.profile);
}