"use client";

import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { useTheme } from "@/context/ThemeContext";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

export type AppPageBannerProps = {
  badge: string;
  BadgeIcon: LucideIcon;
  title: ReactNode;
  description: string;
  imageSrc: string;
  /** Optional dark-mode artwork — used when theme is dark */
  darkImageSrc?: string;
  imageAlt: string;
  primaryCta?: { href: string; label: string };
  secondaryCta?: { href: string; label: string };
  /** Replaces the primary CTA button when set (e.g. analyze URL form). */
  primarySlot?: ReactNode;
  children?: ReactNode;
  className?: string;
};

export function AppPageBanner({
  badge,
  BadgeIcon,
  title,
  description,
  imageSrc,
  darkImageSrc,
  imageAlt,
  primaryCta,
  secondaryCta,
  primarySlot,
  children,
  className,
}: AppPageBannerProps) {
  const { theme } = useTheme();
  const resolvedSrc = theme === "dark" && darkImageSrc ? darkImageSrc : imageSrc;
  const hasDarkArt = Boolean(darkImageSrc);
  const showActions = Boolean(primarySlot || primaryCta || secondaryCta);

  return (
    <section
      className={cn(
        "app-page-banner dash-in",
        hasDarkArt && "app-page-banner--themed-art",
        className,
      )}
      data-motion-manual
    >
      <div className="app-page-banner__wash" aria-hidden />
      <div className="app-page-banner__glow app-page-banner__glow--a" aria-hidden />
      <div className="app-page-banner__glow app-page-banner__glow--b" aria-hidden />
      <div className="app-page-banner__glow app-page-banner__glow--c" aria-hidden />

      <div className="app-page-banner__inner">
        <div className="app-page-banner__copy">
          <p className="app-page-banner__badge">
            <BadgeIcon className="h-3.5 w-3.5 shrink-0" {...lucideDefaults} />
            {toHeadingCase(badge)}
          </p>

          <h1 className="app-page-banner__title">{title}</h1>

          <p className="app-page-banner__lede">{description}</p>

          {showActions ? (
            <div className="app-page-banner__actions">
              {primarySlot ? (
                <div className="app-page-banner__primary-slot min-w-0 flex-1">
                  {primarySlot}
                </div>
              ) : primaryCta ? (
                <Button href={primaryCta.href} size="lg" className="app-page-banner__cta gap-2 px-6">
                  {toHeadingCase(primaryCta.label)}
                  <ArrowRight className="h-4 w-4" {...lucideDefaults} />
                </Button>
              ) : null}
              {secondaryCta ? (
                <Button
                  href={secondaryCta.href}
                  variant="secondary"
                  size="lg"
                  className="app-page-banner__cta-secondary shrink-0 px-6"
                >
                  {toHeadingCase(secondaryCta.label)}
                </Button>
              ) : null}
            </div>
          ) : null}

          {children ? <div className="app-page-banner__extra">{children}</div> : null}
        </div>

        <div className="app-page-banner__visual" aria-hidden={false}>
          <div className="app-page-banner__visual-glow" aria-hidden />
          <Image
            key={resolvedSrc}
            src={resolvedSrc}
            alt={imageAlt}
            width={1100}
            height={720}
            className="app-page-banner__img"
            priority
            sizes="(max-width: 1024px) 100vw, 52vw"
          />
        </div>
      </div>
    </section>
  );
}

export function BannerAccent({ children }: { children: ReactNode }) {
  return <span className="app-page-banner__accent">{children}</span>;
}
