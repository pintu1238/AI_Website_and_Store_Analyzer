import { FileBarChart, Link2, Loader } from "lucide-react";

import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { scannerTheme } from "@/components/scanner/scannerTheme";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const steps = [
  {
    step: "01",
    title: "Paste store URL",
    body: "Public Shopify storefront — custom domain or .myshopify.com.",
    Icon: Link2,
  },
  {
    step: "02",
    title: "Watch live progress",
    body: "21 checklist detectors run across home, product, and cart templates.",
    Icon: Loader,
  },
  {
    step: "03",
    title: "Open the report",
    body: "Overall score, missing features, and fix hints saved to your workspace.",
    Icon: FileBarChart,
  },
] as const;

export function ScannerHowItWorks({
  className,
  embedded,
}: {
  className?: string;
  embedded?: boolean;
}) {
  return (
    <section
      className={cn(
        embedded
          ? "border-b border-[#e5e7eb] bg-[#fafaf9] px-5 py-6 sm:px-8 sm:py-8"
          : cn(scannerTheme.outlineSection, "overflow-hidden px-5 py-6 sm:px-8 sm:py-8"),
        className,
      )}
      aria-labelledby="scanner-how-heading"
    >
      <p className={scannerTheme.eyebrow}>{toHeadingCase("How it works")}</p>
      <h2 id="scanner-how-heading" className={cn("mt-1 text-lg", scannerTheme.title)}>
        {toHeadingCase("From URL to checklist report")}
      </h2>
      <ol className="mt-6 grid list-none gap-4 p-0 sm:grid-cols-3">
        {steps.map(({ step, title, body, Icon }, index) => (
          <li
            key={step}
            className={cn(
              "group relative p-4 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-0.5",
              scannerTheme.outlineInset,
              "hover:border-[#c4f542]/65 hover:shadow-[0_16px_32px_rgba(17,17,17,0.06)]",
            )}
          >
            {index < steps.length - 1 && (
              <span
                className="pointer-events-none absolute -right-2 top-1/2 hidden h-px w-4 translate-x-full bg-gradient-to-r from-[#c4f542] to-transparent sm:block"
                aria-hidden
              />
            )}
            <div className="flex items-center justify-between gap-2">
              <span
                className={cn(
                  "h-10 w-10 transition-transform duration-300 group-hover:scale-105",
                  scannerTheme.iconBadge,
                )}
              >
                <Icon className="h-5 w-5" {...lucideDefaults} />
              </span>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6b7280]">
                Step {step}
              </span>
            </div>
            <h3 className="mt-4 text-sm font-semibold text-[#111111]">{toHeadingCase(title)}</h3>
            <p className="mt-1.5 text-sm leading-6 text-[#6b7280]">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}