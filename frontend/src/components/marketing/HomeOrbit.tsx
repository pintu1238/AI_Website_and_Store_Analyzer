"use client";

import { useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Accessibility,
  ArrowUpRight,
  ClipboardList,
  Code2,
  FileSearch,
  Gauge,
  LayoutGrid,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

import { Reveal } from "@/components/motion/Reveal";

const styles = {
  section: "sc-orbit",
  grid: "sc-orbit__grid",
  fade: "sc-orbit__fade",
  sizer: "sc-orbit__sizer",
  radial: "sc-orbit__radial",
  halo: "sc-orbit__halo",
  orbit: "sc-orbit__circle",
  outer: "sc-orbit__circle--outer",
  mid: "sc-orbit__circle--mid",
  inner: "sc-orbit__circle--inner",
  wires: "sc-orbit__wires",
  wire: "sc-orbit__wire",
  live: "sc-orbit__live",
  on: "is-on",
  core: "sc-orbit__core",
  pulse: "sc-orbit__pulse",
  ring: "sc-orbit__core-ring",
  brand: "sc-orbit__brand",
  label: "sc-orbit__label",
  preview: "sc-orbit__preview",
  kicker: "sc-orbit__kicker",
  ptitle: "sc-orbit__ptitle",
  rows: "sc-orbit__rows",
  mods: "sc-orbit__mods",
  mod: "sc-orbit__mod",
  card: "sc-orbit__card",
  active: "is-active",
  open: "is-open",
  ic: "sc-orbit__ic",
  name: "sc-orbit__name",
  sub: "sc-orbit__sub",
  info: "sc-orbit__info",
  go: "sc-orbit__go",
} as const;

type Row = [string, string];

type Module = {
  title: string;
  subtitle: string;
  blurb: string;
  href: string;
  head: string;
  accent: string;
  accent2: string;
  Icon: LucideIcon;
  rows: Row[];
};

const MODULES: Module[] = [
  {
    title: "Search",
    subtitle: "Visibility",
    blurb: "Metadata, headings, canonicals, and crawl issues ranked in one pass.",
    href: "/tools/seo-checker",
    head: "On page",
    accent: "#c4f542",
    accent2: "#9ad428",
    Icon: FileSearch,
    rows: [
      ["Missing titles", "4 pages"],
      ["Canonicals", "Checked"],
      ["Schema", "Partial"],
    ],
  },
  {
    title: "Performance",
    subtitle: "Core Web Vitals",
    blurb: "LCP, CLS, and blocking resources that slow the first view.",
    href: "/tools/performance-checker",
    head: "Vitals",
    accent: "#111111",
    accent2: "#3f3f46",
    Icon: Gauge,
    rows: [
      ["LCP", "2.4s"],
      ["CLS", "0.08"],
      ["INP", "180ms"],
    ],
  },
  {
    title: "Accessibility",
    subtitle: "WCAG checks",
    blurb: "Contrast, alt text, landmarks, and ARIA that fail a screen reader.",
    href: "/tools/accessibility-checker",
    head: "WCAG",
    accent: "#c4f542",
    accent2: "#d4f56b",
    Icon: Accessibility,
    rows: [
      ["Contrast", "3 fails"],
      ["Alt text", "6 images"],
      ["Landmarks", "Missing"],
    ],
  },
  {
    title: "UI / UX",
    subtitle: "Layout review",
    blurb: "Viewport, type, and hierarchy issues a shopper hits on mobile.",
    href: "/tools/ui-ux-review",
    head: "Mobile",
    accent: "#111111",
    accent2: "#27272a",
    Icon: LayoutGrid,
    rows: [
      ["Viewport", "Set"],
      ["Tap targets", "2 tight"],
      ["Type scale", "Inconsistent"],
    ],
  },
  {
    title: "Security",
    subtitle: "Trust signals",
    blurb: "HTTPS, mixed content, and headers that decide if a browser trusts the page.",
    href: "#features",
    head: "Headers",
    accent: "#c4f542",
    accent2: "#b0e030",
    Icon: ShieldCheck,
    rows: [
      ["HTTPS", "On"],
      ["Mixed content", "Clear"],
      ["HSTS", "Missing"],
    ],
  },
  {
    title: "Code",
    subtitle: "Markup health",
    blurb: "Broken markup and technical issues that quietly hurt speed and search.",
    href: "/tools/javascript-seo-audit",
    head: "Markup",
    accent: "#111111",
    accent2: "#52525b",
    Icon: Code2,
    rows: [
      ["Doctype", "Present"],
      ["Broken tags", "2"],
      ["JS render", "Delayed"],
    ],
  },
  {
    title: "Reports",
    subtitle: "Shareable audit",
    blurb: "One health mark, then the findings ranked for the people who will fix them.",
    href: "/sample-report",
    head: "Sample",
    accent: "#c4f542",
    accent2: "#9ad428",
    Icon: ClipboardList,
    rows: [
      ["Score", "76 / 100"],
      ["High issues", "4"],
      ["Status", "On track"],
    ],
  },
  {
    title: "AI fixes",
    subtitle: "What to ship",
    blurb: "The highest-impact fixes first, with a next step you can copy.",
    href: "#analyze",
    head: "Priority",
    accent: "#111111",
    accent2: "#3f3f46",
    Icon: Sparkles,
    rows: [
      ["Fix first", "Meta descriptions"],
      ["Then", "Image sizes"],
      ["Then", "Contrast"],
    ],
  },
];

function point(angle: number, radius: number) {
  const n = (angle * Math.PI) / 180;
  return {
    x: 50 + Math.sin(n) * radius,
    y: 50 - Math.cos(n) * radius,
  };
}

function wirePath(angle: number) {
  const a = point(angle, 17);
  const b = point(angle, 28);
  const c = point(angle, 38);
  return `M ${a.x} ${a.y} Q ${b.x} ${b.y} ${c.x} ${c.y}`;
}

export function HomeOrbit() {
  const radialRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [tick, setTick] = useState(0);
  const active = hover ?? tick % MODULES.length;
  const open = hover !== null ? MODULES[hover] : null;

  useEffect(() => {
    const id = window.setInterval(() => setTick((value) => value + 1), 2600);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const el = radialRef.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;

    function move(event: PointerEvent) {
      const box = el!.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const tx = ((event.clientX - box.left) / box.width) * 2 - 1;
      const ty = ((event.clientY - box.top) / box.height) * 2 - 1;
      el!.style.setProperty("--tx", tx.toFixed(3));
      el!.style.setProperty("--ty", ty.toFixed(3));
    }

    function leave() {
      el!.style.setProperty("--tx", "0");
      el!.style.setProperty("--ty", "0");
    }

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <section className={styles.section} aria-label="SignalCart scan modules">
      <div className={styles.grid} aria-hidden />
      <div className={styles.fade} aria-hidden />
      <Reveal variant="scale" className={styles.sizer}>
        <div className={styles.radial} ref={radialRef}>
          <div className={styles.halo} aria-hidden />
          <div className={`${styles.orbit} ${styles.outer}`} aria-hidden />
          <div className={`${styles.orbit} ${styles.mid}`} aria-hidden />
          <div className={`${styles.orbit} ${styles.inner}`} aria-hidden />
          <svg className={styles.wires} viewBox="0 0 100 100" aria-hidden>
            <defs>
              <linearGradient id="sc-orbit-wire" x1="20%" y1="10%" x2="82%" y2="90%">
                <stop offset="0%" stopColor="#111111" />
                <stop offset="46%" stopColor="#c4f542" />
                <stop offset="100%" stopColor="#9ad428" />
              </linearGradient>
            </defs>
            {MODULES.map((item, index) => {
              const d = wirePath(index * 45);
              return (
                <g key={item.title} style={{ ["--i" as string]: index }}>
                  <path className={styles.wire} pathLength={1} d={d} />
                  <path
                    className={index === active ? `${styles.live} ${styles.on}` : styles.live}
                    pathLength={100}
                    d={d}
                  />
                </g>
              );
            })}
          </svg>

          <div className={styles.core} data-open={open ? "true" : "false"}>
            <span className={styles.pulse} aria-hidden />
            <span className={styles.pulse} aria-hidden />
            <span className={styles.pulse} aria-hidden />
            <span className={styles.ring} aria-hidden />
            <span className={styles.brand}>SCAN</span>
            <span className={styles.label}>CART</span>
            <div className={styles.preview}>
              <p className={styles.kicker}>{open?.head}</p>
              <p className={styles.ptitle}>{open?.title}</p>
              <div className={styles.rows}>
                {open?.rows.map(([left, right]) => (
                  <span key={left}>
                    <b>{left}</b>
                    <em>{right}</em>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.mods}>
            {MODULES.map((item, index) => {
              const spot = point(index * 45, 43);
              const isActive = index === active;
              const isOpen = hover === index;
              return (
                <div
                  key={item.title}
                  className={styles.mod}
                  style={{ ["--x" as string]: `${spot.x}%`, ["--y" as string]: `${spot.y}%`, ["--i" as string]: index }}
                >
                  <Link
                    href={item.href}
                    className={[styles.card, isActive ? styles.active : "", isOpen ? styles.open : ""].filter(Boolean).join(" ")}
                    style={{
                      ["--accent" as string]: item.accent,
                      ["--accent-2" as string]: item.accent2,
                      ["--ink" as string]: item.accent.toLowerCase() === "#c4f542" ? "#111111" : "#c4f542",
                    }}
                    onMouseEnter={() => setHover(index)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(index)}
                    onBlur={() => setHover(null)}
                  >
                    <span className={styles.ic} aria-hidden>
                      <item.Icon size={22} strokeWidth={2} />
                    </span>
                    <span className={styles.name}>{item.title}</span>
                    <span className={styles.sub}>{item.subtitle}</span>
                    <span className={styles.info}>{item.blurb}</span>
                    <span className={styles.go}>
                      Explore <ArrowUpRight size={13} aria-hidden />
                    </span>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
