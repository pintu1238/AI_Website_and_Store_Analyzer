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
  /** How much of the block must be on screen before it animates. */
  amount?: number;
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
function visibleRatio(rect: DOMRect) {
  const visible = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
  return Math.max(0, visible) / Math.max(rect.height, 1);
}

export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = "div",
  variant = "up",
  amount = 0.16,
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

    let frame = 0;
    const reveal = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setVisible(true));
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry && entry.intersectionRatio >= amount) {
          reveal();
          observer.disconnect();
        }
      },
      { threshold: [amount], rootMargin: "0px 0px -6% 0px" },
    );

    if (visibleRatio(node.getBoundingClientRect()) >= amount) {
      reveal();
      return () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
      };
    }

    observer.observe(node);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [amount]);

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

/** Hero entrance on first paint (no scroll, no scroll-reveal blur). */
export function RevealHero({
  children,
  className,
  delay = 0,
  as: Tag = "div",
}: Omit<MotionBaseProps, "variant">) {
  return (
    <Tag className={cn("motion-hero", className)} style={motionStyle(delay)}>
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

    const reveal = () => {
      setVisible(true);
      observer.disconnect();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) reveal();
      },
      { threshold: 0.08, rootMargin: "0px 0px -4% 0px" },
    );

    const rect = node.getBoundingClientRect();
    const inView =
      rect.top < window.innerHeight * 0.94 && rect.bottom > window.innerHeight * 0.04;
    if (inView) {
      reveal();
      return;
    }

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}