import { useId } from "react";

import { cn } from "@/lib/utils";

/** Brand palette — matches marketing shell (#1b2118, #505b3b, #637a1c, #c4f542, #687064). */
const BRAND = {
  charcoal: "#1b2118",
  olive: "#505b3b",
  forest: "#637a1c",
  lime: "#c4f542",
  limeBright: "#d8f56a",
  muted: "#687064",
  white: "#ffffff",
} as const;

type AiAnalyzerLogoProps = {
  variant?: "full" | "mark";
  className?: string;
  title?: string;
};

/**
 * Scalable brand lockup — transparent background, olive/lime Shopify-analyzer identity.
 */
export function AiAnalyzerLogo({
  variant = "full",
  className,
  title = "AI-Analyzer — Store analysis and optimization",
}: AiAnalyzerLogoProps) {
  const uid = useId().replace(/:/g, "");

  if (variant === "mark") {
    return (
      <svg
        className={cn("block h-full w-full", className)}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={title}
      >
        <title>{title}</title>
        <defs>
          <linearGradient id={`${uid}-aabag`} x1="12" y1="18" x2="52" y2="58" gradientUnits="userSpaceOnUse">
            <stop stopColor="#3d4f14" />
            <stop offset="1" stopColor={BRAND.olive} />
          </linearGradient>
          <linearGradient id={`${uid}-aaswoosh`} x1="8" y1="56" x2="58" y2="44" gradientUnits="userSpaceOnUse">
            <stop stopColor={BRAND.forest} />
            <stop offset="1" stopColor={BRAND.lime} />
          </linearGradient>
        </defs>
        <path
          d="M18 22h28c1.1 0 2 .9 2 2v30c0 1.1-.9 2-2 2H18c-1.1 0-2-.9-2-2V24c0-1.1.9-2 2-2Z"
          fill={`url(#${uid}-aabag)`}
        />
        <path
          d="M22 22c0-6 4-11 10-11s10 5 10 11"
          stroke={BRAND.lime}
          strokeWidth="2.25"
          strokeLinecap="round"
        />
        <path
          d="M46 26.5l1.2 2.4 2.6 1.2-2.6 1.2-1.2 2.4-1.2-2.4-2.6-1.2 2.6-1.2Z"
          fill={BRAND.white}
        />
        <text
          x="32"
          y="39"
          textAnchor="middle"
          fill={BRAND.white}
          fontSize="13"
          fontWeight="700"
          fontFamily="var(--font-geist-sans), system-ui, sans-serif"
          transform="skewX(-8)"
        >
          AI
        </text>
        <rect x="40" y="44" width="3.5" height="7" rx="0.8" fill="#7d8f42" />
        <rect x="44.5" y="41" width="3.5" height="10" rx="0.8" fill="#9ab832" />
        <rect x="49" y="37" width="3.5" height="14" rx="0.8" fill={BRAND.lime} />
        <path
          d="M10 50c8 10 22 12 38 2"
          stroke={`url(#${uid}-aaswoosh)`}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      className={cn("block h-full w-auto", className)}
      viewBox="0 0 380 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
    >
      <title>{title}</title>
      <defs>
        <linearGradient id={`${uid}-bag`} x1="8" y1="12" x2="58" y2="62" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3d4f14" />
          <stop offset="1" stopColor={BRAND.olive} />
        </linearGradient>
        <linearGradient id={`${uid}-word`} x1="88" y1="8" x2="340" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor={BRAND.charcoal} />
          <stop offset="0.55" stopColor={BRAND.forest} />
          <stop offset="1" stopColor="#4a5e18" />
        </linearGradient>
        <linearGradient id={`${uid}-swoosh`} x1="4" y1="54" x2="62" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor={BRAND.forest} />
          <stop offset="1" stopColor={BRAND.limeBright} />
        </linearGradient>
      </defs>

      {/* Mark */}
      <path
        d="M14 20h30c1.1 0 2 .9 2 2v32c0 1.1-.9 2-2 2H14c-1.1 0-2-.9-2-2V22c0-1.1.9-2 2-2Z"
        fill={`url(#${uid}-bag)`}
      />
      <path
        d="M18 20c0-6.5 4.5-11.5 11-11.5s11 5 11 11.5"
        stroke={BRAND.lime}
        strokeWidth="2.25"
        strokeLinecap="round"
      />
      <path
        d="M41 24.5l1.3 2.6 2.7 1.3-2.7 1.3-1.3 2.6-1.3-2.6-2.7-1.3 2.7-1.3Z"
        fill={BRAND.white}
      />
      <text
        x="29"
        y="38"
        textAnchor="middle"
        fill={BRAND.white}
        fontSize="12.5"
        fontWeight="700"
        fontFamily="var(--font-geist-sans), system-ui, sans-serif"
        transform="skewX(-8)"
      >
        AI
      </text>
      <rect x="37.5" y="43" width="3.2" height="7.5" rx="0.7" fill="#7d8f42" />
      <rect x="41.5" y="40" width="3.2" height="10.5" rx="0.7" fill="#9ab832" />
      <rect x="45.5" y="36" width="3.2" height="14.5" rx="0.7" fill={BRAND.lime} />
      <path
        d="M6 48c9 11 24 13 42 2"
        stroke={`url(#${uid}-swoosh)`}
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Divider */}
      <line x1="72" y1="14" x2="72" y2="58" stroke={BRAND.muted} strokeOpacity="0.35" strokeWidth="1" />

      {/* Wordmark */}
      <text
        x="84"
        y="36"
        fill={`url(#${uid}-word)`}
        fontSize="26"
        fontWeight="700"
        letterSpacing="-0.02em"
        fontFamily="var(--font-geist-sans), system-ui, sans-serif"
      >
        AI-Analyzer
      </text>

      {/* Tagline */}
      <line x1="84" y1="48" x2="118" y2="48" stroke={BRAND.muted} strokeOpacity="0.4" strokeWidth="1" />
      <text
        x="126"
        y="51"
        fill={BRAND.muted}
        fontSize="7.5"
        fontWeight="600"
        letterSpacing="0.14em"
        fontFamily="var(--font-geist-sans), system-ui, sans-serif"
      >
        STORE ANALYSIS &amp; OPTIMIZATION
      </text>
      <line x1="318" y1="48" x2="352" y2="48" stroke={BRAND.muted} strokeOpacity="0.4" strokeWidth="1" />
    </svg>
  );
}