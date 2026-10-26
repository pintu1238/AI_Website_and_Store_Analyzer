import SettingsPageClient from "./SettingsPageClient";

// Client shell; opt out of instant-nav segment validation (see Next.js cacheComponents).
export const instant = false;

export default function SettingsPage() {
  return <SettingsPageClient />;
}