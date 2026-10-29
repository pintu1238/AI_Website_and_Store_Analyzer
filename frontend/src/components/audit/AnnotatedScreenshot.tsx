"use client";

import { useEffect, useState } from "react";

import {
  buildScreenshotAnnotations,
  TONE_CLASS,
  type AnnotationMarker,
} from "@/lib/screenshotAnnotations";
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
    <div className="absolute inset-0 bg-gradient-to-b from-[#e8eee0] via-[#f7f9f4] to-[#dfe6d4]">
      <div className="absolute inset-x-0 top-0 h-[8%] bg-[#1b2118]/90" />
      <div className="absolute left-[6%] top-[12%] h-[10%] w-[22%] rounded-lg bg-white/70" />
      <div className="absolute right-[6%] top-[12%] h-[56%] w-[36%] rounded-2xl border border-[#1b211814] bg-white/85 p-3 shadow-sm">
        <div className="h-3 w-2/3 rounded bg-[#1b2118]/15" />
        <div className="mt-2 h-2 w-1/3 rounded bg-[#1b2118]/10" />
        <div className="mt-6 h-10 rounded-full bg-[#505b3b]/85" />
        <div className="mt-3 flex gap-1">
          <span className="h-4 w-8 rounded bg-[#1b2118]/10" />
          <span className="h-4 w-8 rounded bg-[#1b2118]/10" />
          <span className="h-4 w-8 rounded bg-[#1b2118]/10" />
        </div>
      </div>
      <div className="absolute left-[6%] top-[26%] h-[38%] w-[48%] rounded-2xl bg-[#1b2118]/08" />
      <div className="absolute inset-x-[6%] bottom-[8%] h-[12%] rounded-xl bg-white/60" />
      <p className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] font-medium uppercase tracking-wide text-[#687064]">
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
          "absolute top-8 w-44 rounded-xl border border-[#1b211820] bg-white/95 px-2.5 py-2 text-left text-[11px] font-medium leading-snug text-[#1b2118] shadow-lg backdrop-blur sm:w-52",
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
        "overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--background)]",
        className,
      )}
    >
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[var(--border)] px-5 py-4">
        <div>
          <h3 className="text-sm font-semibold text-[var(--foreground)]">{title}</h3>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Sticky markers on missing conversion cues
            {showPhoto ? " · live capture" : " · teardown frame"}
            {markers.length === 0 ? " · nothing critical flagged" : null}
          </p>
        </div>
        {markers.length > 0 ? (
          <p className="text-xs font-medium text-[var(--muted)]">
            {markers.length} callout{markers.length === 1 ? "" : "s"}
          </p>
        ) : null}
      </div>

      <div className="relative mx-auto aspect-[16/10] w-full max-w-4xl bg-[var(--surface)]">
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

      {markers.length > 0 ? (
        <ol className="grid gap-2 border-t border-[var(--border)] px-5 py-4 sm:grid-cols-2">
          {markers.map((marker, index) => (
            <li
              key={marker.id}
              className="flex items-start gap-2 text-sm text-[var(--foreground)]"
            >
              <span
                className={cn(
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                  TONE_CLASS[marker.tone],
                )}
              >
                {index + 1}
              </span>
              <span>{marker.label}</span>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}
