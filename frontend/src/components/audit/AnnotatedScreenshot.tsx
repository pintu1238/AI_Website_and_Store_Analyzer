"use client";

import { useEffect, useState } from "react";
import { ScanSearch } from "lucide-react";

import { lucideDefaults } from "@/components/icons/lucideDefaults";

import {
  buildScreenshotAnnotations,
  TONE_CLASS,
  type AnnotationMarker,
} from "@/lib/screenshotAnnotations";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

type AnnotatedScreenshotProps = {
  title?: string;
  missingCodes: readonly string[];
  /** Optional live homepage capture (object URL or absolute URL). */
  imageUrl?: string | null;
  storeLabel?: string;
  className?: string;
};

function StorefrontMock({ storeLabel }: { storeLabel?: string }) {
  return (
    <div className="absolute inset-0 bg-gradient-to-b from-[#e8eee0] via-[#f7f9f4] to-[#dfe6d4] dark:from-[#1c1e1a] dark:via-[#141614] dark:to-[#101210]">
      <div className="absolute inset-x-0 top-0 h-[8%] bg-[#1b2118]/90 dark:bg-[#0a0a0a]" />
      <div className="absolute left-[6%] top-[12%] h-[10%] w-[22%] rounded-lg bg-white/70 dark:bg-white/10" />
      <div className="absolute right-[6%] top-[12%] h-[56%] w-[36%] rounded-2xl border border-[#1b211814] bg-white/85 p-3 shadow-sm dark:border-white/10 dark:bg-[#1c1c1c] dark:shadow-none">
        <div className="h-3 w-2/3 rounded bg-[#1b2118]/15 dark:bg-white/15" />
        <div className="mt-2 h-2 w-1/3 rounded bg-[#1b2118]/10 dark:bg-white/10" />
        <div className="mt-6 h-10 rounded-full bg-[#505b3b]/85 dark:bg-[#c4f542]/80" />
        <div className="mt-3 flex gap-1">
          <span className="h-4 w-8 rounded bg-[#1b2118]/10 dark:bg-white/10" />
          <span className="h-4 w-8 rounded bg-[#1b2118]/10 dark:bg-white/10" />
          <span className="h-4 w-8 rounded bg-[#1b2118]/10 dark:bg-white/10" />
        </div>
      </div>
      <div className="absolute left-[6%] top-[26%] h-[38%] w-[48%] rounded-2xl bg-[#1b2118]/08 dark:bg-white/5" />
      <div className="absolute inset-x-[6%] bottom-[8%] h-[12%] rounded-xl bg-white/60 dark:bg-white/10" />
      <p className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] font-medium uppercase tracking-wide text-[#687064] dark:text-[#a1a1aa]">
        {storeLabel ?? "Homepage frame"}
      </p>
    </div>
  );
}

function MarkerPin({ marker, index }: { marker: AnnotationMarker; index: number }) {
  const alignLeft = marker.x > 55;
  return (
    <div
      className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
    >
      <span
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold shadow-md",
          TONE_CLASS[marker.tone],
        )}
      >
        {index + 1}
      </span>
      <div
        className={cn(
          "absolute top-8 w-44 rounded-xl border border-[#e5e7eb] bg-[#ffffff] px-2.5 py-2 text-left text-[11px] font-medium leading-snug text-[#1c1c1c] shadow-lg sm:w-52 dark:border-[#3f3f46] dark:bg-[#1c1c1c] dark:text-[#f4f4f5]",
          alignLeft ? "right-0" : "left-0",
        )}
      >
        {marker.label}
      </div>
    </div>
  );
}

export function AnnotatedScreenshot({
  title = "Annotated Homepage",
  missingCodes,
  imageUrl,
  storeLabel,
  className,
}: AnnotatedScreenshotProps) {
  const markers = buildScreenshotAnnotations(missingCodes);
  const [imgFailed, setImgFailed] = useState(false);
  const showPhoto = Boolean(imageUrl) && !imgFailed;

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  return (
    <section
      className={cn(
        "audit-annotation-panel group/annot app-lower-surface dash-in overflow-hidden rounded-[1.5rem]",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8ebe4] px-5 py-4 dark:border-[#333338] sm:px-6">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#111111] text-[#c4f542]">
            <ScanSearch className="h-4 w-4" {...lucideDefaults} />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-[#111111]">{title}</h3>
            <p className="mt-0.5 text-xs text-[#6b7280]">
              {toHeadingCase(
                `Sticky markers on missing conversion cues${
                  showPhoto ? " · live capture" : " · teardown frame"
                }`,
              )}
            </p>
          </div>
        </div>
        {markers.length > 0 ? (
          <p className="rounded-full bg-[#f4f5f3] px-3 py-1 text-xs font-semibold tabular-nums text-[#1c1c1c] dark:bg-[#27272a] dark:text-[#f4f4f5]">
            {markers.length}{" "}
            {toHeadingCase(markers.length === 1 ? "callout" : "callouts")}
          </p>
        ) : null}
      </div>

      <div className="hidden px-3 py-3 sm:px-4 md:block">
        <div className="relative aspect-[21/9] w-full overflow-hidden rounded-2xl border border-[#e8ebe4] bg-[#f4f5f3] shadow-[inset_0_0_0_1px_rgba(17,17,17,0.03)] dark:border-[#333338] dark:bg-[#101210] dark:shadow-none">
        {showPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl!}
            alt="Homepage screenshot"
            className="absolute inset-0 h-full w-full object-cover object-top"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <StorefrontMock storeLabel={storeLabel} />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-black/5" />
        {markers.map((marker, index) => (
          <MarkerPin key={marker.id} marker={marker} index={index} />
        ))}
        {markers.length === 0 ? (
          <p className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white shadow">
            No major above-the-fold gaps flagged
          </p>
        ) : null}
        </div>
      </div>

      {markers.length > 0 ? (
        <ol className="audit-annotation-legend grid gap-2 border-t border-[#e8ebe4] px-4 py-4 dark:border-[#333338] sm:grid-cols-2 sm:px-6">
          {markers.map((marker, index) => (
            <li
              key={marker.id}
              className="audit-annotation-chip group/chip relative flex items-center gap-2.5 overflow-hidden rounded-xl border border-[#e8ebe4] bg-[#fafaf8] px-3 py-2.5 text-sm text-[#1c1c1c] dark:border-[#333338] dark:bg-[#141416] dark:text-[#f4f4f5]"
            >
              <span
                className={cn(
                  "audit-annotation-chip__badge flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-bold",
                  TONE_CLASS[marker.tone],
                )}
              >
                {index + 1}
              </span>
              <span className="audit-annotation-chip__label min-w-0 flex-1 leading-snug">
                {marker.label}
              </span>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}
