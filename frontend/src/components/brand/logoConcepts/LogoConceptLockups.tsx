import type { JSX } from "react";

import { cn } from "@/lib/utils";

const LIME = "#c4f542";
const CHARCOAL = "#1b2118";
const OLIVE = "#505b3b";
const FOREST = "#637a1c";
const MUTED = "#6b7280";

type LockupProps = {
  className?: string;
  /** Dark wordmark for light backgrounds */
  tone?: "dark" | "light";
};

function LockupFrame({
  className,
  tone = "dark",
  name,
  tagline,
  mark,
}: LockupProps & {
  name: string;
  tagline: string;
  mark: React.ReactNode;
}) {
  const word = tone === "dark" ? CHARCOAL : "#f4f5f3";
  const sub = tone === "dark" ? MUTED : "rgba(244,245,243,0.72)";

  return (
    <svg
      className={cn("block h-14 w-auto max-w-full sm:h-16", className)}
      viewBox="0 0 380 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`${name} logo`}
    >
      <g transform="translate(4 4)">{mark}</g>
      <line x1="78" y1="12" x2="78" y2="60" stroke={sub} strokeOpacity="0.35" strokeWidth="1" />
      <text
        x="90"
        y="36"
        fill={word}
        fontSize="24"
        fontWeight="700"
        letterSpacing="-0.03em"
        fontFamily="var(--font-geist-sans), system-ui, sans-serif"
      >
        {name}
      </text>
      <text
        x="90"
        y="54"
        fill={sub}
        fontSize="8.5"
        fontWeight="600"
        letterSpacing="0.16em"
        fontFamily="var(--font-geist-sans), system-ui, sans-serif"
      >
        {tagline.toUpperCase()}
      </text>
    </svg>
  );
}

function MarkOrbit() {
  return (
    <g>
      <circle cx="32" cy="32" r="28" stroke="#e5e7eb" strokeWidth="3" />
      <circle
        cx="32"
        cy="32"
        r="28"
        stroke={LIME}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="120 56"
        transform="rotate(-90 32 32)"
      />
      <circle cx="32" cy="32" r="18" fill={CHARCOAL} />
      <circle cx="32" cy="32" r="6" fill={LIME} />
    </g>
  );
}

function MarkLens() {
  return (
    <g>
      <rect x="6" y="10" width="52" height="44" rx="14" fill={OLIVE} />
      <rect x="14" y="22" width="6" height="22" rx="2" fill="#7d8f42" />
      <rect x="24" y="18" width="6" height="26" rx="2" fill="#9ab832" />
      <rect x="34" y="14" width="6" height="30" rx="2" fill={LIME} />
      <circle cx="48" cy="18" r="5" fill="#fff" fillOpacity="0.9" />
    </g>
  );
}

function MarkRadar() {
  return (
    <g>
      <circle cx="32" cy="32" r="28" fill={CHARCOAL} />
      <circle cx="32" cy="32" r="20" stroke={FOREST} strokeWidth="1.5" />
      <circle cx="32" cy="32" r="12" stroke={FOREST} strokeWidth="1.5" />
      <path d="M32 32 L32 6 A26 26 0 0 1 54 20 Z" fill={LIME} fillOpacity="0.85" />
      <circle cx="32" cy="32" r="4" fill={LIME} />
    </g>
  );
}

function MarkChevron() {
  return (
    <g>
      <rect x="4" y="4" width="56" height="56" rx="16" fill="#f4f5f3" />
      <path d="M18 40 L32 18 L46 40 Z" fill={CHARCOAL} />
      <path d="M22 40 L32 26 L42 40 Z" fill={LIME} />
      <rect x="24" y="42" width="16" height="4" rx="2" fill={FOREST} />
    </g>
  );
}

function MarkNodes() {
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

function MarkStorewave() {
  return (
    <g>
      <rect x="14" y="22" width="36" height="28" rx="4" fill={OLIVE} stroke={LIME} strokeWidth="2" />
      <path d="M18 22 C18 14 26 8 32 8 C38 8 46 14 46 22" stroke={LIME} strokeWidth="2" fill="none" />
      <rect x="22" y="30" width="20" height="3" rx="1" fill={LIME} />
      <path
        d="M8 52 C16 44 24 56 32 48 C40 40 48 52 56 46"
        stroke={LIME}
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

export function StorePulseLockup(props: LockupProps) {
  return (
    <LockupFrame {...props} name="StorePulse" tagline="Conversion intelligence" mark={<MarkOrbit />} />
  );
}

export function ChecklistProLockup(props: LockupProps) {
  return (
    <LockupFrame {...props} name="ChecklistPro" tagline="Shopify store audits" mark={<MarkLens />} />
  );
}

export function ConvertLaneLockup(props: LockupProps) {
  return (
    <LockupFrame {...props} name="ConvertLane" tagline="Merch & theme QA" mark={<MarkRadar />} />
  );
}

export function MerchMeterLockup(props: LockupProps) {
  return (
    <LockupFrame {...props} name="MerchMeter" tagline="21-point store score" mark={<MarkChevron />} />
  );
}

export function SignalCartLockup(props: LockupProps) {
  return (
    <LockupFrame {...props} name="SignalCart" tagline="Trust · urgency · PDP" mark={<MarkNodes />} />
  );
}

export function VantageStoreLockup(props: LockupProps) {
  return (
    <LockupFrame {...props} name="VantageStore" tagline="Analyze · fix · rescan" mark={<MarkStorewave />} />
  );
}

export type LogoConceptMeta = {
  id: string;
  title: string;
  description: string;
  markHref: string;
  lockupHref: string;
  Lockup: (props: LockupProps) => JSX.Element;
};

export const LOGO_CONCEPTS: LogoConceptMeta[] = [
  {
    id: "01",
    title: "StorePulse",
    description: "Orbital scan ring — health score & live audit energy.",
    markHref: "/images/logo-concepts/01-orbit-scan.svg",
    lockupHref: "/images/logo-concepts/lockups/01-storepulse-lockup.svg",
    Lockup: StorePulseLockup,
  },
  {
    id: "02",
    title: "ChecklistPro",
    description: "Lens + metrics — checklist bars & storefront clarity.",
    markHref: "/images/logo-concepts/02-lens-metrics.svg",
    lockupHref: "/images/logo-concepts/lockups/02-checklistpro-lockup.svg",
    Lockup: ChecklistProLockup,
  },
  {
    id: "03",
    title: "ConvertLane",
    description: "Radar pulse — sweep across PDP, cart, and home.",
    markHref: "/images/logo-concepts/03-radar-pulse.svg",
    lockupHref: "/images/logo-concepts/lockups/03-convertlane-lockup.svg",
    Lockup: ConvertLaneLockup,
  },
  {
    id: "04",
    title: "MerchMeter",
    description: "Apex chevron — upward score lift after fixes.",
    markHref: "/images/logo-concepts/04-chevron-apex.svg",
    lockupHref: "/images/logo-concepts/lockups/04-merchmeter-lockup.svg",
    Lockup: MerchMeterLockup,
  },
  {
    id: "05",
    title: "SignalCart",
    description: "Hex hub — four checklist groups connected.",
    markHref: "/images/logo-concepts/05-node-constellation.svg",
    lockupHref: "/images/logo-concepts/lockups/05-signalcart-lockup.svg",
    Lockup: SignalCartLockup,
  },
  {
    id: "06",
    title: "VantageStore",
    description: "Storefront wave — Shopify bag + growth curve.",
    markHref: "/images/logo-concepts/06-storewave.svg",
    lockupHref: "/images/logo-concepts/lockups/06-vantagestore-lockup.svg",
    Lockup: VantageStoreLockup,
  },
];