const PRESERVE = new Map<string, string>([
  ["signalcart", "SignalCart"],
  ["pagespeed", "PageSpeed"],
  ["webaim", "WebAIM"],
]);

const ACRONYMS = new Set([
  "AI",
  "UI/UX",
  "FAQ",
  "ATC",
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

/** Sentence case: first word capitalized, rest lower (proper phrases like Shop Pay preserved). */
export function toSentenceCase(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return input;
  const lower = trimmed.toLowerCase();
  const sentence = lower.charAt(0).toUpperCase() + lower.slice(1);
  return applyProperPhrases(sentence);
}

const MINOR_TITLE_WORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "but",
  "or",
  "for",
  "nor",
  "on",
  "at",
  "to",
  "from",
  "by",
  "in",
  "of",
  "as",
  "with",
  "vs",
  "vs.",
]);

function minorWord(token: string): boolean {
  const core = token.toLowerCase().replace(/[^a-z'.]/g, "");
  return MINOR_TITLE_WORDS.has(core);
}

/** Title-case quoted spans with the same major/minor word rules as body prose. */
function titleCaseQuotedInner(inner: string): string {
  const tokens = inner.trim().split(/\s+/);
  if (tokens.length === 0) return inner;
  return applyProperPhrases(
    tokens
      .map((token, index) => {
        if (index > 0 && minorWord(token)) {
          return token.toLowerCase();
        }
        return capitalizeToken(token);
      })
      .join(" "),
  );
}

function fixQuotedPhrases(text: string): string {
  return text
    .replace(/'([^']*)'/g, (_, inner: string) => `'${titleCaseQuotedInner(inner)}'`)
    .replace(/"([^"]*)"/g, (_, inner: string) => `"${titleCaseQuotedInner(inner)}"`);
}

/** Canonical casing for ecommerce apps, wallets, themes, and checklist phrases (matched case-insensitively). */
const PROPER_PHRASES: readonly string[] = [
  "Apple Pay/Google Pay",
  "Money-Back Guarantee",
  "Product Customizer",
  "Secure Payments",
  "Secure Payment",
  "Express Pay",
  "Infinite Scroll",
  "Judge.me",
  "Shopify Functions",
  "Google Pay",
  "Apple Pay",
  "Shop Pay",
  "PayPal",
  "Shopify",
  "Trust Badges",
  "Free Shipping",
  "Add to Cart",
  "Show on PDP",
  "Shop Now",
  "You May Also Like",
  "Buy with Shop Pay",
  "24/7 Support",
  "24/7",
  "Dawn",
  "Sense",
  "How-To-Use",
  "Buy Box",
  "FAQ",
].sort((a, b) => b.length - a.length);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function applyProperPhrases(text: string): string {
  let out = text;
  for (const phrase of PROPER_PHRASES) {
    const pattern = escapeRegExp(phrase).replace(/\s+/g, "\\s+");
    const re = new RegExp(pattern, "gi");
    out = out.replace(re, phrase);
  }
  return out;
}

/**
 * Title case for audit narrative (Top findings, Recommendations, and matching API fields).
 * Always use via `formatAuditNarrative` / `auditNarrative` helpers so new scans stay consistent.
 */
export function toMainTitleCase(input: string): string {
  const prepared = fixQuotedPhrases(input.trim());
  const tokens = prepared.split(/\s+/);
  if (tokens.length === 0) return input;

  const titled = tokens
    .map((token, index) => {
      if (index > 0 && minorWord(token)) {
        return token.toLowerCase();
      }
      return capitalizeToken(token);
    })
    .join(" ");

  return applyProperPhrases(titled);
}

/** Canonical formatter for user-facing finding + recommendation sentences (idempotent). */
export function formatAuditNarrative(input: string): string;
export function formatAuditNarrative(input: string | null | undefined): string;
export function formatAuditNarrative(input: string | null | undefined): string {
  if (input == null) return "";
  const stripped = input.trim();
  if (!stripped) return input;
  return toMainTitleCase(stripped);
}

/** Checklist engine codes (`brand_marquee`) → display labels (`Brand Marquee`). */
export function checklistCodeToLabel(code: string): string {
  return formatAuditNarrative(code.trim().replace(/_/g, " "));
}

/** Comma-separated category blurbs — each segment gets main-word title case. */
export function formatCategoryPreviewList(description: string): string {
  return description
    .split(",")
    .map((part) => formatAuditNarrative(part.trim()))
    .join(", ");
}