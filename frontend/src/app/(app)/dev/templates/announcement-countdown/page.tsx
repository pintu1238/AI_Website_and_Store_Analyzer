import { redirect } from "next/navigation";

/** Legacy preview → full Example gallery. */
export default function AnnouncementCountdownTemplatePage() {
  redirect("/dev/templates");
}
