export type UrlValidationResult =
  | { valid: true; normalized: string }
  | { valid: false; message: string };

const BLOCKED_HOSTS = new Set([
  "localhost",
  "localhost.localdomain",
  "ip6-localhost",
  "ip6-loopback",
  "0.0.0.0",
  "127.0.0.1",
  "::1",
  "metadata",
  "metadata.google.internal",
]);

const BLOCKED_SUFFIXES = [
  ".localhost",
  ".local",
  ".internal",
  ".intranet",
  ".corp",
  ".home",
  ".lan",
];

function isPrivateOrReservedIpv4(host: string): boolean {
  const parts = host.split(".").map((part) => Number(part));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return false;
  }
  const [a, b] = parts;
  if (a === 10) return true;
  if (a === 127) return true;
  if (a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 192 && b === 0) return true;
  if (a === 198 && (b === 51 || b === 18)) return true;
  if (a === 203 && b === 0) return true;
  return false;
}

function isBlockedHost(host: string): boolean {
  const lowered = host.toLowerCase().replace(/^\[|\]$/g, "");
  if (BLOCKED_HOSTS.has(lowered)) return true;
  if (BLOCKED_SUFFIXES.some((suffix) => lowered.endsWith(suffix))) return true;
  if (lowered === "::1" || lowered.startsWith("fe80:") || lowered.startsWith("fc") || lowered.startsWith("fd")) {
    return true;
  }
  if (isPrivateOrReservedIpv4(lowered)) return true;
  return false;
}

/** Fix pasted URLs like `https://https://example.com`. */
export function stripRedundantUrlSchemes(raw: string): string {
  let value = raw.trim().replace(/\s+/g, "");
  for (;;) {
    const lower = value.toLowerCase();
    if (lower.startsWith("https://https://")) {
      value = value.slice("https://".length);
      continue;
    }
    if (lower.startsWith("http://https://")) {
      value = value.slice("http://".length);
      continue;
    }
    if (lower.startsWith("https://http://")) {
      value = value.slice("https://".length);
      continue;
    }
    if (lower.startsWith("http://http://")) {
      value = value.slice("http://".length);
      continue;
    }
    // Collapse accidental repeats anywhere at the start of the host segment
    // e.g. https://https://https://shop.example.com
    const collapsed = value.replace(/^(https?:\/\/)+(https:\/\/)/i, "https://");
    const collapsedHttp = collapsed.replace(/^(https?:\/\/)+(http:\/\/)/i, "http://");
    if (collapsedHttp !== value) {
      value = collapsedHttp;
      continue;
    }
    break;
  }
  return value;
}

export function validateWebsiteUrlInput(raw: string): UrlValidationResult {
  const trimmed = stripRedundantUrlSchemes(raw);
  if (!trimmed) {
    return { valid: false, message: "Website URL is required" };
  }

  const candidate = trimmed.includes("://") ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return { valid: false, message: "Enter a valid website URL" };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { valid: false, message: "Only http and https URLs are allowed" };
  }

  if (parsed.username || parsed.password) {
    return { valid: false, message: "URLs with embedded credentials are not allowed" };
  }

  const host = parsed.hostname.toLowerCase();
  if (!host) {
    return { valid: false, message: "URL must include a valid host" };
  }
  if (isBlockedHost(host)) {
    return { valid: false, message: "Local, private, or metadata hosts are not allowed" };
  }

  return { valid: true, normalized: parsed.toString() };
}
