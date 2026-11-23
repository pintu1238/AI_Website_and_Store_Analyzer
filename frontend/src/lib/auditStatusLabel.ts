import { toSentenceCase } from "@/lib/headingCase";

/** User-facing audit status — API values stay unchanged (`queued`, `running`, …). */
export function auditStatusLabel(status: string): string {
  switch (status.toLowerCase()) {
    case "pending":
      return toSentenceCase("Preparing scan");
    case "queued":
      return toSentenceCase("Waiting to start");
    case "running":
      return toSentenceCase("Scanning store");
    case "completed":
      return toSentenceCase("Completed");
    case "failed":
      return toSentenceCase("Failed");
    case "cancelled":
      return toSentenceCase("Cancelled");
    default:
      return toSentenceCase(status.replace(/_/g, " "));
  }
}