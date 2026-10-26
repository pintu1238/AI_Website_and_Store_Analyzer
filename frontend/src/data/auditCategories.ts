export type AuditCategoryPreview = {
  key: string;
  label: string;
  weight: string;
  description: string;
};

export const AUDIT_CATEGORY_PREVIEWS: AuditCategoryPreview[] = [
  {
    key: "performance",
    label: "Performance",
    weight: "15%",
    description: "Core Web Vitals, page weight, and blocking resources",
  },
  {
    key: "seo",
    label: "SEO",
    weight: "15%",
    description: "Metadata, headings, indexability, and link health",
  },
  {
    key: "ux",
    label: "UX",
    weight: "12%",
    description: "Navigation, CTAs, content structure, and usability",
  },
  {
    key: "mobile",
    label: "Mobile",
    weight: "10%",
    description: "Viewport, readability, and responsive layout checks",
  },
  {
    key: "security",
    label: "Security",
    weight: "10%",
    description: "HTTPS, headers, and trust page availability",
  },
  {
    key: "accessibility",
    label: "Accessibility",
    weight: "10%",
    description: "Automated WCAG-oriented checks and contrast signals",
  },
];

export const MARKETING_AUDIT_MODULES = [
  "Performance & PageSpeed-style metrics",
  "SEO & on-page structure",
  "Mobile responsiveness",
  "Security & trust signals",
  "Accessibility automation",
  "Technical crawl health",
  "AI recommendations & action plans",
  "Competitor comparison reports",
];