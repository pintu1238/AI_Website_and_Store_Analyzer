/**
 * Premium "scan theater" copy for the progress screen.
 * Checklist-flavored lines rotate for the whole active scan — not only mid %.
 */

export type TheaterCopy = {
  headline: string;
  detail: string;
};

/** The lines users expect to see — rotate these during any live run. */
const LIVE_CHECK_LINES = [
  "Checking announcement-bar countdowns…",
  "Looking for limited-time offer blocks…",
  "Scanning for low-stock cues near Add to Cart…",
  "Checking quantity-discount packages…",
  "Looking for sticky Add to Cart…",
  "Looking for payment method logos…",
  "Checking review videos and UGC…",
  "Looking for customer photo reviews…",
  "Scanning star ratings above the title…",
  "Looking for brand / media marquees…",
  "Checking shipping & money-back trust benefits…",
  "Reading product gallery & variant options…",
  "Checking size charts and fit guidance…",
  "Looking for bundles and complete-the-look…",
  "Checking cart trust badges…",
  "Looking for free-shipping progress cues…",
  "Scoring urgency checklist points…",
  "Scoring trust & social proof…",
  "Scoring product-page conversion cues…",
  "Building your store teardown…",
] as const;

const DETAIL_BY_BAND: { max: number; detail: string }[] = [
  { max: 5, detail: "Your store is next — checklist pass starting." },
  { max: 15, detail: "Opening the storefront before the 23-point run." },
  { max: 55, detail: "Crawling home · cart · product for conversion cues." },
  { max: 65, detail: "Optional snapshot so the report feels grounded." },
  { max: 90, detail: "Reading product & cart structure for scoring." },
  { max: 100, detail: "Equal-weight scoring across all 23 checklist points." },
];

function pick(lines: readonly string[], tick: number, progress: number): string {
  const idx = Math.abs(tick + Math.floor(progress / 2)) % lines.length;
  return lines[idx] ?? lines[0];
}

function detailForProgress(progress: number): string {
  for (const band of DETAIL_BY_BAND) {
    if (progress < band.max) return band.detail;
  }
  return DETAIL_BY_BAND[DETAIL_BY_BAND.length - 1].detail;
}

export function getScanTheaterCopy(
  status: string,
  progress: number,
  tick = 0,
): TheaterCopy {
  const p = Math.min(100, Math.max(0, Math.round(progress)));

  if (status === "failed") {
    return {
      headline: "Scan stopped",
      detail: "Something blocked the teardown — you can retry anytime.",
    };
  }
  if (status === "cancelled") {
    return {
      headline: "Scan cancelled",
      detail: "No partial report was finalized for this run.",
    };
  }
  if (status === "completed" || p >= 100) {
    return {
      headline: "Teardown ready",
      detail: "Opening your 23-point conversion report…",
    };
  }

  // Queued briefly, then immediately start checklist theater.
  if (status === "queued" || status === "pending" || p <= 0) {
    return {
      headline: pick(LIVE_CHECK_LINES, tick, 0),
      detail: "Warming up — your conversion checklist is next.",
    };
  }

  return {
    headline: pick(LIVE_CHECK_LINES, tick, p),
    detail: detailForProgress(p),
  };
}

/** Stepper labels — honest pipeline stages. */
export const THEATER_STAGES = [
  { id: "queued", label: "Waiting to start", minProgress: 0 },
  { id: "sitemap", label: "Open storefront", minProgress: 5 },
  { id: "crawling", label: "Checklist crawl", minProgress: 15 },
  { id: "screenshots", label: "Snapshot", minProgress: 55 },
  { id: "extracting", label: "Read Product & Cart", minProgress: 80 },
  { id: "analyzing", label: "Score Checklist", minProgress: 90 },
  { id: "recommending", label: "Write Tips", minProgress: 95 },
  { id: "done", label: "Report Ready", minProgress: 100 },
] as const;
