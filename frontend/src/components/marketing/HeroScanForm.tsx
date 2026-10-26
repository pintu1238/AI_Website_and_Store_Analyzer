"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";

export function HeroScanForm() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [url, setUrl] = useState("https://");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = url.trim();
    const destination = `${ROUTES.scanner}?url=${encodeURIComponent(trimmed)}`;

    if (isAuthenticated) {
      router.push(destination);
      return;
    }

    router.push(
      `${ROUTES.signup}?next=${encodeURIComponent(destination)}&url=${encodeURIComponent(trimmed)}`,
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="glass-card mx-auto mt-10 max-w-2xl rounded-2xl p-2 shadow-xl shadow-blue-500/10"
    >
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          required
          type="url"
          inputMode="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://your-store.myshopify.com"
          className={cn(
            "h-12 flex-1 rounded-xl border border-transparent bg-[var(--background)] px-4 text-sm text-[var(--foreground)] outline-none",
            "placeholder:text-[var(--muted)] focus:border-[var(--primary)] focus:ring-4 focus:ring-[var(--primary-soft)]",
          )}
          aria-label="Shopify store URL"
        />
        <Button type="submit" size="lg" className="sm:min-w-[10.5rem]" disabled={isLoading}>
          Analyze store
        </Button>
      </div>
      <p className="px-2 pb-1 pt-2 text-left text-xs text-[var(--muted)]">
        Public Shopify store URL. Crawl prioritizes homepage, product, and cart.
      </p>
    </form>
  );
}