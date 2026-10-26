"use client";

import {
  type CSSProperties,
  type ElementType,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";

type RevealVariant = "up" | "fade" | "scale" | "right";

type MotionBaseProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: ElementType;
  variant?: RevealVariant;
};

function motionStyle(delay: number): CSSProperties {
  return { "--motion-delay": `${delay}ms` } as CSSProperties;
}

function variantClass(variant: RevealVariant) {
  switch (variant) {
    case "fade":
      return "motion-reveal--fade";
    case "scale":
      return "motion-reveal--scale";
    case "right":
      return "motion-reveal--right";
    default:
      return "motion-reveal--up";
  }
}

/** Plays once when the block enters the viewport. */
export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = "div",
  variant = "up",
}: MotionBaseProps) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as never}
      className={cn(
        "motion-reveal",
        variantClass(variant),
        visible && "motion-reveal--in",
        className,
      )}
      style={motionStyle(delay)}
    >
      {children}
    </Tag>
  );
}

/** Hero entrance on first paint (no scroll). */
export function RevealHero({
  children,
  className,
  delay = 0,
  as: Tag = "div",
  variant = "up",
}: MotionBaseProps) {
  return (
    <Tag
      className={cn("motion-hero", variantClass(variant), className)}
      style={motionStyle(delay)}
    >
      {children}
    </Tag>
  );
}

export function useRevealOnScroll() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2, rootMargin: "0px 0px -8% 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}