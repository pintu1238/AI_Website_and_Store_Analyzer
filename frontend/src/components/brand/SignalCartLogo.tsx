import { APP_NAME, APP_TAGLINE } from "@/constants/app";
import { SignalCartLockup } from "@/components/brand/logoConcepts/LogoConceptLockups";
import { cn } from "@/lib/utils";

const LIME = "#c4f542";
const CHARCOAL = "#1b2118";

type SignalCartLogoProps = {
  variant?: "full" | "mark";
  className?: string;
  title?: string;
  tone?: "dark" | "light";
};

function MarkSignalCart() {
  return (
    <g>
      <path
        d="M32 8 L54 20 V44 L32 56 L10 44 V20 Z"
        fill={CHARCOAL}
        stroke={LIME}
        strokeWidth="2"
      />
      <circle cx="32" cy="32" r="7" fill={LIME} />
      <circle cx="32" cy="14" r="4" fill="#fff" />
      <circle cx="48" cy="24" r="3.5" fill={LIME} />
      <circle cx="16" cy="24" r="3.5" fill={LIME} />
    </g>
  );
}

export function SignalCartLogo({
  variant = "full",
  className,
  title,
  tone = "dark",
}: SignalCartLogoProps) {
  const label = title ?? `${APP_NAME} — ${APP_TAGLINE}`;

  if (variant === "mark") {
    return (
      <svg
        className={cn("block h-full w-full", className)}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={label}
      >
        <title>{label}</title>
        <MarkSignalCart />
      </svg>
    );
  }

  return <SignalCartLockup className={className} tone={tone} />;
}