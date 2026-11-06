export const ROUTES = {
  home: "/",
  login: "/login",
  signup: "/signup",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  dashboard: "/dashboard",
  profile: "/profile",
  scanner: "/scanner",
  websites: "/websites",
  history: "/history",
  settings: "/settings",
  audits: "/audits",
  viewStore: "/view-store",
  sampleReport: "/sample-report",
  tools: "/tools",
  compare: "/compare",
  compareLighthouse: "/compare/lighthouse",
  compareWave: "/compare/wave",
  comparePagespeed: "/compare/pagespeed",
  privacy: "/privacy",
  terms: "/terms",
  cookies: "/cookies",
  about: "/about",
  contact: "/contact",
  logoConcepts: "/logo-concepts",
  admin: "/admin",
  adminUsers: "/admin/users",
  adminAudits: "/admin/audits",
  adminViewStore: "/admin/view-store",
  adminSystem: "/admin/system",
  adminLogs: "/admin/logs",
} as const;

export const PROTECTED_ROUTE_PREFIXES = [
  "/dashboard",
  "/profile",
  "/scanner",
  "/websites",
  "/history",
  "/settings",
  "/audits",
  "/view-store",
  "/admin",
] as const;

export const HOME_LINKS = [
  { label: "How It Works", href: "/#how-it-works-heading", hint: "See the process" },
  { label: "Features", href: "/#features", hint: "Everything you need" },
  { label: "Comparison", href: "/#comparison-heading", hint: "Analyzer vs others" },
  { label: "Workflows", href: "/#workflows-heading", hint: "Built for web teams" },
  { label: "Pricing", href: "/#pricing", hint: "View access details" },
  { label: "FAQ", href: "/#faq-heading", hint: "Common questions" },
] as const;

/** Full tools directory — used by footer / tools page. Do not remove entries. */
export const TOOL_LINKS = [
  { label: "All Tools", href: "/tools", hint: "Full audit tools directory" },
  { label: "Search Visibility", href: "/tools/seo-checker", hint: "On-page metadata & crawl checks" },
  { label: "Performance Checker", href: "/tools/performance-checker", hint: "Speed & Core Web Vitals" },
  { label: "Accessibility Checker", href: "/tools/accessibility-checker", hint: "WCAG compliance scan" },
  { label: "UI/UX Review", href: "/tools/ui-ux-review", hint: "AI-powered design feedback" },
  { label: "Pre-Launch Search Check", href: "/tools/pre-deployment-seo-check", hint: "Pre-launch release gate" },
  { label: "JavaScript Crawl Audit", href: "/tools/javascript-seo-audit", hint: "SSR & hydration crawlability" },
] as const;

/** Marketing header Tools dropdown — short list only. */
export const NAV_TOOL_LINKS = [
  { label: "All Tools", href: "/tools", hint: "Full audit tools directory" },
  { label: "UI/UX Review", href: "/tools/ui-ux-review", hint: "AI-powered design feedback" },
  { label: "Performance Checker", href: "/tools/performance-checker", hint: "Speed & Core Web Vitals" },
  { label: "Search Visibility", href: "/tools/seo-checker", hint: "On-page metadata & crawl checks" },
] as const;