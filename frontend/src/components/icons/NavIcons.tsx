import { cn } from "@/lib/utils";

type IconProps = { className?: string };

export function IconDashboard({ className }: IconProps) {
  return (
    <svg className={cn("h-4 w-4", className)} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 13h7V4H4v9Zm9 7h7v-9h-7v9ZM4 20h7v-5H4v5Zm9-11h7V4h-7v5Z" fill="currentColor" />
    </svg>
  );
}

export function IconScanner({ className }: IconProps) {
  return (
    <svg className={cn("h-4 w-4", className)} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path d="M9 12h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function IconWebsites({ className }: IconProps) {
  return (
    <svg className={cn("h-4 w-4", className)} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function IconHistory({ className }: IconProps) {
  return (
    <svg className={cn("h-4 w-4", className)} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 8v5l3 2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export function IconSettings({ className }: IconProps) {
  return (
    <svg className={cn("h-4 w-4", className)} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="m19.4 13.5 1.1.7a1 1 0 0 1 .4 1.3l-1 1.7a1 1 0 0 1-1.2.4l-1.3-.4a7.5 7.5 0 0 1-1.3.8l-.2 1.4a1 1 0 0 1-1 .85h-2a1 1 0 0 1-1-.85l-.2-1.4a7.5 7.5 0 0 1-1.3-.8l-1.3.4a1 1 0 0 1-1.2-.4l-1-1.7a1 1 0 0 1 .4-1.3l1.1-.7a7.6 7.6 0 0 1 0-1.6l-1.1-.7a1 1 0 0 1-.4-1.3l1-1.7a1 1 0 0 1 1.2-.4l1.3.4c.4-.3.9-.6 1.3-.8l.2-1.4A1 1 0 0 1 10.6 5h2a1 1 0 0 1 1 .85l.2 1.4c.5.2.9.5 1.3.8l1.3-.4a1 1 0 0 1 1.2.4l1 1.7a1 1 0 0 1-.4 1.3l-1.1.7c0 .5 0 1.1 0 1.6Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function IconProfile({ className }: IconProps) {
  return (
    <svg className={cn("h-4 w-4", className)} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M5 20a7 7 0 0 1 14 0"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}