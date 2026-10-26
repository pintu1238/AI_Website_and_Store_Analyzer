import type { ReactElement } from "react";

import { cn } from "@/lib/utils";

type IconProps = { className?: string };

const strokeProps = {
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** On-page SEO: document + ranking bars + search */
export function IconSeoAnalysis({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6 shrink-0", className)} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M7 4h7l5 5v11a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"
        {...strokeProps}
      />
      <path d="M14 4v5h5" {...strokeProps} />
      <path d="M8 13h6M8 16h4" {...strokeProps} strokeWidth={1.5} />
      <circle cx="17.5" cy="16.5" r="3.5" {...strokeProps} />
      <path d="M20 19.5 22 21.5" {...strokeProps} strokeWidth={2} />
    </svg>
  );
}

/** Core Web Vitals: speedometer */
export function IconPerformance({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6 shrink-0", className)} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M5 14.5a7 7 0 1 1 14 0" {...strokeProps} />
      <path d="M12 14.5V9.5" {...strokeProps} />
      <circle cx="12" cy="14.5" r="1.25" fill="currentColor" />
      <path
        d="M8.5 17h7"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        opacity={0.45}
      />
      <path d="M7 14.5h2M15 14.5h2" {...strokeProps} strokeWidth={1.5} />
    </svg>
  );
}

/** WCAG / inclusive access */
export function IconAccessibility({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6 shrink-0", className)} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="5" r="1.75" {...strokeProps} />
      <path d="M12 7.5v4.5M8.5 9.5h7" {...strokeProps} />
      <path d="M7.5 20 10 13l2 4 2-4 2.5 7" {...strokeProps} />
      <circle cx="12" cy="12" r="9" {...strokeProps} opacity={0.35} strokeWidth={1.25} />
    </svg>
  );
}

/** Layout / design system */
export function IconUiUx({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6 shrink-0", className)} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="3" width="8" height="8" rx="2" {...strokeProps} />
      <rect x="13" y="3" width="8" height="5" rx="1.5" {...strokeProps} />
      <rect x="13" y="10" width="8" height="11" rx="1.5" {...strokeProps} />
      <rect x="3" y="13" width="8" height="8" rx="2" {...strokeProps} />
      <path
        d="M6.5 6.5h1v1h-1zM14.5 5.5h4M14.5 14h4M14.5 17h3"
        fill="currentColor"
        opacity={0.5}
      />
    </svg>
  );
}

/** Markup / source quality */
export function IconCodeQuality({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6 shrink-0", className)} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="4" y="5" width="16" height="14" rx="2.5" {...strokeProps} />
      <path d="M8 10 5.5 12 8 14M16 10l2.5 2-2.5 2" {...strokeProps} />
      <path d="M13.25 9.5 10.75 14.5" {...strokeProps} />
      <circle cx="7" cy="7.5" r="0.75" fill="currentColor" />
      <circle cx="9.25" cy="7.5" r="0.75" fill="currentColor" opacity={0.5} />
      <circle cx="11.5" cy="7.5" r="0.75" fill="currentColor" opacity={0.35} />
    </svg>
  );
}

/** HTTPS / trust */
export function IconSecurity({ className }: IconProps) {
  return (
    <svg className={cn("h-6 w-6 shrink-0", className)} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 2.5 6 5.25v5.9c0 3.45 2.55 6.65 6 7.35 3.45-.7 6-3.9 6-7.35v-5.9L12 2.5Z"
        {...strokeProps}
      />
      <rect x="9.5" y="10" width="5" height="6" rx="1" {...strokeProps} />
      <path d="M10.5 10V8.75a1.5 1.5 0 0 1 3 0V10" {...strokeProps} />
      <circle cx="12" cy="13" r="0.85" fill="currentColor" />
    </svg>
  );
}

export type AuditModuleIconKey =
  | "seo"
  | "performance"
  | "accessibility"
  | "ui-ux"
  | "code"
  | "security";

const moduleIconMap: Record<AuditModuleIconKey, (props: IconProps) => ReactElement> = {
  seo: IconSeoAnalysis,
  performance: IconPerformance,
  accessibility: IconAccessibility,
  "ui-ux": IconUiUx,
  code: IconCodeQuality,
  security: IconSecurity,
};

export function AuditModuleIcon({
  name,
  className,
}: {
  name: AuditModuleIconKey;
  className?: string;
}) {
  const Icon = moduleIconMap[name];
  return <Icon className={className} />;
}