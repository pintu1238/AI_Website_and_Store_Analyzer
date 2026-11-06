/**
 * Assert every Shopify checklist code is mapped to ≥4 View Store HTML templates
 * (Pulse + Velora + Soundwave + Girls Purse + Girls FootWear).
 * Run: node scripts/assert-view-store-coverage.mjs
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

const checklistPath = join(
  root,
  "src/constants/shopifyChecklist.ts",
);
const catalogPath = join(root, "src/data/viewStores/catalog.ts");

const checklistSrc = readFileSync(checklistPath, "utf8");
const catalogSrc = readFileSync(catalogPath, "utf8");

const codes = [
  ...checklistSrc.matchAll(/code:\s*"([a-z_]+)"/g),
].map((m) => m[1]);

if (codes.length !== 23) {
  console.error(`Expected 23 checklist codes, found ${codes.length}`);
  process.exit(1);
}

const min = 5;
let failed = false;

for (const code of codes) {
  const block = catalogSrc.match(
    new RegExp(`${code}:\\s*\\[([\\s\\S]*?)\\],`, "m"),
  );
  if (!block) {
    console.error(`FAIL ${code}: missing from PLACEMENTS`);
    failed = true;
    continue;
  }
  const templates = [
    ...block[1].matchAll(/templateId:\s*"([a-z]+)"/g),
  ].map((m) => m[1]);
  const unique = new Set(templates);
  if (unique.size < min) {
    console.error(
      `FAIL ${code}: ${unique.size} templates (${[...unique].join(", ") || "none"}) — need ≥${min}`,
    );
    failed = true;
  } else {
    console.log(`OK   ${code} → ${[...unique].join(", ")} (${unique.size})`);
  }
}

if (failed) {
  console.error("\nCoverage assert FAILED");
  process.exit(1);
}

console.log(`\nCoverage assert PASSED — ${codes.length} codes, each ≥${min} templates`);
