const PRESERVE = new Map<string, string>([
  ["signalcart", "SignalCart"],
  ["pagespeed", "PageSpeed"],
  ["webaim", "WebAIM"],
]);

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
  "SSR",
  "V1",
  "V2",
]);

function capitalizeWord(word: string): string {
  const preserved = PRESERVE.get(word.toLowerCase());
  if (preserved) return preserved;
  const upper = word.toUpperCase();
  if (ACRONYMS.has(upper) || ACRONYMS.has(word)) {
    return upper;
  }
  if (/^[A-Z0-9]{2,}$/.test(word)) {
    return word;
  }
  if (!word) return word;
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

function capitalizeSegment(segment: string): string {
  // Keep trailing punctuation: "cookies?" → "Cookies?"
  const match = segment.match(/^([A-Za-z0-9'’]+)([^A-Za-z0-9'’]*)$/);
  if (!match) return capitalizeWord(segment);
  return capitalizeWord(match[1]) + match[2];
}

function capitalizeToken(token: string): string {
  if (token === "&") return token;
  if (/^vs\.?$/i.test(token)) return "Vs.";
  return token
    .split(/([-/&])/)
    .map((part) => (part === "-" || part === "/" || part === "&" ? part : capitalizeSegment(part)))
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