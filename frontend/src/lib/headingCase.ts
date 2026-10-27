const ACRONYMS = new Set([
  "AI",
  "UI/UX",
  "FAQ",
  "WCAG",
  "OWASP",
  "LCP",
  "CLS",
  "INP",
  "PDP",
  "URL",
  "API",
  "HTML",
  "HTTP",
  "HTTPS",
  "V1",
  "V2",
]);

function capitalizeSegment(segment: string): string {
  const upper = segment.toUpperCase();
  if (ACRONYMS.has(upper) || ACRONYMS.has(segment)) {
    return upper;
  }
  if (/^[A-Z0-9]{2,}$/.test(segment)) {
    return segment;
  }
  if (!segment) return segment;
  return segment.charAt(0).toUpperCase() + segment.slice(1).toLowerCase();
}

function capitalizeToken(token: string): string {
  if (token === "&") return token;
  if (/^vs\.?$/i.test(token)) return "Vs.";
  return token
    .split(/([-/])/)
    .map((part) => (part === "-" || part === "/" ? part : capitalizeSegment(part)))
    .join("");
}

/** Title-style headings: capitalize the first letter of each word (keeps common acronyms). */
export function toHeadingCase(input: string): string {
  return input
    .trim()
    .split(/\s+/)
    .map(capitalizeToken)
    .join(" ");
}