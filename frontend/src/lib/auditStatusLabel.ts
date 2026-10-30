import { toHeadingCase } from "@/lib/headingCase";

/** User-facing audit status — API values stay unchanged (`queued`, `running`, …). */
export function auditStatusLabel(status: string): string {
  switch (status.toLowerCase()) {
    case "pending":
      return toHeadingCase("Preparing scan");
    case "queued":
      return toHeadingCase("Waiting to start");
    case "running":
      return toHeadingCase("Scanning store");
    case "completed":
      return toHeadingCase("Completed");
    case "failed":
      return toHeadingCase("Failed");
    case "cancelled":
      return toHeadingCase("Cancelled");
    default:
      return toHeadingCase(status.replace(/_/g, " "));
  }
}