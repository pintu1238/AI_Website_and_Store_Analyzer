import {
  CHECKLIST_GROUPS,
  CHECKLIST_TOTAL_POINTS,
} from "@/constants/shopifyChecklist";

import { EXAMPLE_CATALOG } from "./catalog";
import type { ExampleCatalogEntry, ExampleCatalogStats } from "./types";

export type {
  ExampleCatalogEntry,
  ExampleCatalogStats,
  ExampleTemplate,
  ExampleTemplateStyle,
  PlacementRule,
} from "./types";
export { EXAMPLE_STYLE_LABELS } from "./types";
export { EXAMPLE_CATALOG } from "./catalog";

export const EXPECTED_TEMPLATES_PER_CODE = 5;
export const EXPECTED_TEMPLATE_TOTAL =
  CHECKLIST_TOTAL_POINTS * EXPECTED_TEMPLATES_PER_CODE;

/** Normalize `missing_foo` / `FOO` → catalog code `foo`. */
export function normalizeExampleCode(raw?: string | null): string | null {
  if (!raw) return null;
  let code = raw.trim().toLowerCase();
  if (code.startsWith("missing_")) {
    code = code.slice("missing_".length);
  }
  return code || null;
}

export function getExampleEntry(
  rawCode?: string | null,
): ExampleCatalogEntry | null {
  const code = normalizeExampleCode(rawCode);
  if (!code) return null;
  return EXAMPLE_CATALOG[code] ?? null;
}

export function hasExampleTemplates(rawCode?: string | null): boolean {
  const entry = getExampleEntry(rawCode);
  return Boolean(entry && entry.templates.length > 0);
}

export function exampleButtonVisible(rawCode?: string | null): boolean {
  return getExampleEntry(rawCode) != null;
}

/** Day 11–12 smoke: every checklist code should ship 5 styles (115 total). */
export function getExampleCatalogStats(): ExampleCatalogStats {
  const entries = Object.values(EXAMPLE_CATALOG);
  const incomplete: string[] = [];
  let templateCount = 0;

  for (const entry of entries) {
    const n = entry.templates.length;
    templateCount += n;
    if (n !== EXPECTED_TEMPLATES_PER_CODE) {
      incomplete.push(`${entry.code}:${n}`);
    }
    const missingPreview = entry.templates.filter((t) => !t.Preview).map((t) => t.id);
    if (missingPreview.length) {
      incomplete.push(`${entry.code}:no-preview(${missingPreview.join(",")})`);
    }
  }

  return {
    codes: entries.length,
    expectedCodes: CHECKLIST_TOTAL_POINTS,
    templateCount,
    expectedTemplates: EXPECTED_TEMPLATE_TOTAL,
    incomplete,
    complete:
      entries.length === CHECKLIST_TOTAL_POINTS &&
      templateCount === EXPECTED_TEMPLATE_TOTAL &&
      incomplete.length === 0,
  };
}

export function listExampleCatalogByGroup(): Record<
  string,
  ExampleCatalogEntry[]
> {
  const out: Record<string, ExampleCatalogEntry[]> = Object.fromEntries(
    CHECKLIST_GROUPS.map((g) => [g, [] as ExampleCatalogEntry[]]),
  );
  for (const entry of Object.values(EXAMPLE_CATALOG)) {
    (out[entry.group] ??= []).push(entry);
  }
  for (const group of Object.keys(out)) {
    out[group].sort((a, b) => a.label.localeCompare(b.label));
  }
  return out;
}
