"use client";

import { useRef, useState, type MouseEvent } from "react";

import { getApiBaseUrl } from "@/api/client";
import { googleAuthorizeUrl, rememberAuthNext } from "@/lib/googleContinue";

type ContinueWithGoogleButtonProps = {
  nextPath?: string | null;
};

function GoogleMark() {
  return (
    <svg aria-hidden viewBox="0 0 18 18" className="h-[18px] w-[18px] shrink-0">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.962L3.964 7.294C4.672 5.167 6.656 3.58 9 3.58z"
      />
    </svg>
  );
}

const googleButtonClass =
  "inline-flex h-12 w-full items-center justify-center gap-3 rounded-full border border-[#111111] bg-white px-5 text-sm font-medium text-[#111111] shadow-[0_8px_18px_rgba(17,17,17,0.06)] transition-[transform,box-shadow,background-color,border-color,color,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-[#9bcf1a] hover:bg-[#c4f542] hover:shadow-[0_14px_28px_rgba(196,245,66,0.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c4f542] active:translate-y-0 dark:border-[#c4f542] dark:bg-[#111111] dark:text-[#fafafa] dark:hover:bg-[#c4f542] dark:hover:text-[#111111]";

export function ContinueWithGoogleButton({ nextPath }: ContinueWithGoogleButtonProps) {
  const href = googleAuthorizeUrl(getApiBaseUrl());
  const pendingRef = useRef(false);
  const [pending, setPending] = useState(false);

  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (pendingRef.current) {
      event.preventDefault();
      return;
    }
    try {
      rememberAuthNext(window.sessionStorage, nextPath);
    } catch {
      // Private mode can block session storage. Google sign-in still starts.
    }
    const opensElsewhere =
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
    if (opensElsewhere) return;
    pendingRef.current = true;
    setPending(true);
  }

  return (
    <a
      href={href}
      aria-disabled={pending || undefined}
      aria-busy={pending || undefined}
      tabIndex={pending ? -1 : undefined}
      className={pending ? `${googleButtonClass} pointer-events-none opacity-60` : googleButtonClass}
      onClick={onClick}
    >
      <GoogleMark />
      {pending ? "Continuing…" : "Continue with Google"}
    </a>
  );
}

export function OrContinueWithEmail() {
  return (
    <div className="flex items-center gap-3">
      <span className="h-px flex-1 bg-[#e5e7eb] dark:bg-[#3f3f46]" />
      <span className="text-xs font-medium text-[#6b7280] dark:text-[#a1a1aa]">or continue with email</span>
      <span className="h-px flex-1 bg-[#e5e7eb] dark:bg-[#3f3f46]" />
    </div>
  );
}
