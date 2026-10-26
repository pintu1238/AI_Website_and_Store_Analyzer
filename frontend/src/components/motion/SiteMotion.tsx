"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

type SiteMotionProps = {
  children: ReactNode;
  className?: string;
  variant?: "marketing" | "app";
};

const AUTO_ATTR = "data-motion-auto";

const CARD_SELECTOR =
  "article, .marketing-card, [data-motion-card], a.rounded-3xl, a.rounded-\\[1\\.75rem\\], a.rounded-\\[2rem\\], a.rounded-\\[1\\.6rem\\]";

const REVEAL_OBSERVER = {
  threshold: 0.12,
  rootMargin: "0px 0px -6% 0px",
} as const;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function clearAutoMotion(root: HTMLElement) {
  root.querySelectorAll(`[${AUTO_ATTR}]`).forEach((node) => {
    const el = node as HTMLElement;
    el.removeAttribute(AUTO_ATTR);
    el.classList.remove(
      "motion-reveal",
      "motion-reveal--up",
      "motion-reveal--fade",
      "motion-reveal--scale",
      "motion-reveal--right",
      "motion-reveal--in",
      "motion-hero",
    );
    el.style.removeProperty("--motion-delay");
    el.removeAttribute("data-motion-variant");
  });
}

function setGridStaggerDelay(el: HTMLElement) {
  const parent = el.parentElement;
  if (!parent) return;

  const siblings = Array.from(parent.children).filter(
    (child): child is HTMLElement =>
      child instanceof HTMLElement && child.hasAttribute(AUTO_ATTR),
  );
  const index = siblings.indexOf(el);
  if (index > 0) {
    el.style.setProperty("--motion-delay", `${index * 80}ms`);
  }
}

function collectMarketingTargets(root: HTMLElement): HTMLElement[] {
  const targets: HTMLElement[] = [];
  const seen = new Set<HTMLElement>();

  const add = (el: HTMLElement | null | undefined, motionVariant: "up" | "scale" = "up") => {
    if (!el || seen.has(el)) return;
    if (el.closest("[data-motion-manual]")) return;
    if (el.hasAttribute(AUTO_ATTR)) return;

    seen.add(el);
    el.setAttribute(AUTO_ATTR, "");
    el.setAttribute("data-motion-variant", motionVariant);
    targets.push(el);
  };

  const firstSection = root.querySelector("section");

  root.querySelectorAll("section").forEach((section) => {
    const heading = section.querySelector(":scope h1, :scope h2");
    if (heading && section !== firstSection) {
      const intro =
        heading.closest('div[class*="max-w"]') ??
        heading.closest("div.text-center") ??
        heading.parentElement;
      if (intro instanceof HTMLElement && section.contains(intro)) {
        add(intro, "up");
      }
    }

    section.querySelectorAll<HTMLElement>(CARD_SELECTOR).forEach((card) => add(card, "up"));

    section.querySelectorAll<HTMLElement>(
      ".overflow-x-auto.rounded-3xl, .divide-y.rounded-3xl, [data-motion-block]",
    ).forEach((block) => add(block, "up"));

    section.querySelectorAll<HTMLElement>(".cta-glow").forEach((cta) => add(cta, "scale"));
  });

  return targets;
}

function collectAppTargets(root: HTMLElement): HTMLElement[] {
  const targets: HTMLElement[] = [];

  Array.from(root.children).forEach((child) => {
    if (!(child instanceof HTMLElement)) return;
    if (child.classList.contains("dash-in")) return;
    if (child.closest("[data-motion-manual]")) return;

    child.setAttribute(AUTO_ATTR, "");
    child.setAttribute("data-motion-variant", "up");
    targets.push(child);
  });

  return targets;
}

function applyHeroEntrance(root: HTMLElement) {
  if (root.querySelector("[data-motion-manual]")) return;

  const firstSection = root.querySelector("section");
  if (!firstSection) return;

  const container = Array.from(firstSection.children).find(
    (node): node is HTMLElement =>
      node instanceof HTMLElement && !node.classList.contains("pointer-events-none"),
  );

  if (!container) return;

  Array.from(container.children)
    .slice(0, 8)
    .forEach((child, index) => {
      if (!(child instanceof HTMLElement)) return;
      if (child.hasAttribute(AUTO_ATTR)) return;
      if (child.closest("[data-motion-manual]")) return;

      child.setAttribute(AUTO_ATTR, "");
      child.classList.add("motion-hero", "motion-reveal--up");
      child.style.setProperty("--motion-delay", `${index * 90}ms`);
    });
}

function revealTarget(el: HTMLElement) {
  el.classList.add("motion-reveal--in");
}

function setupSiteMotion(root: HTMLElement, variant: SiteMotionProps["variant"]) {
  clearAutoMotion(root);

  if (root.querySelector("[data-motion-manual]")) {
    return;
  }

  if (prefersReducedMotion()) {
    return;
  }

  applyHeroEntrance(root);

  const targets =
    variant === "app" ? collectAppTargets(root) : collectMarketingTargets(root);

  if (targets.length === 0) return;

  targets.forEach((el) => {
    const motionVariant = (el.getAttribute("data-motion-variant") ?? "up") as
      | "up"
      | "scale";
    el.classList.add("motion-reveal", `motion-reveal--${motionVariant}`);
    setGridStaggerDelay(el);
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      revealTarget(entry.target as HTMLElement);
      observer.unobserve(entry.target);
    });
  }, REVEAL_OBSERVER);

  targets.forEach((el) => {
    const rect = el.getBoundingClientRect();
    const inView = rect.top < window.innerHeight * 0.92 && rect.bottom > 0;
    if (inView) {
      revealTarget(el);
      return;
    }
    observer.observe(el);
  });

  return () => observer.disconnect();
}

export function SiteMotion({ children, className, variant = "marketing" }: SiteMotionProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let disconnect: (() => void) | undefined;

    const run = () => {
      disconnect?.();
      disconnect = setupSiteMotion(root, variant);
    };

    run();
    const timeout = window.setTimeout(run, 80);

    return () => {
      window.clearTimeout(timeout);
      disconnect?.();
      clearAutoMotion(root);
    };
  }, [pathname, variant]);

  return (
    <div ref={rootRef} className={cn("site-motion-root", className)}>
      {children}
    </div>
  );
}