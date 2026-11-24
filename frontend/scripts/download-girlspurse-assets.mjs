/**
 * Download Girls Purse theme assets from the live Shopify storefront CDN.
 * Usage: node frontend/scripts/download-girlspurse-assets.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, "../public/view-templates/girlspurse/media");
const ORIGIN = "https://y9yn6k-me.myshopify.com";

const ASSETS = [
  ...Array.from({ length: 5 }, (_, i) => `gp-hero-slide-0${i + 1}.jpg`),
  ...Array.from({ length: 10 }, (_, i) => {
    const n = String(i + 1).padStart(2, "0");
    return `gp-bs-${n}-studio.jpg`;
  }),
  "gp-shopby-sling.jpg",
  "gp-shopby-tote.jpg",
  "gp-shopby-clutch.jpg",
  "gp-shopby-satchel.jpg",
  "gp-shopby-crossbody.jpg",
  ...Array.from({ length: 10 }, (_, i) => {
    const n = String(i + 1).padStart(2, "0");
    return `gp-lavie-carousel-${n}.mp4`;
  }),
];

async function download(name) {
  const url = `${ORIGIN}/cdn/shop/t/25/assets/${name}`;
  const res = await fetch(url);
  if (!res.ok) {
    console.warn("SKIP", name, res.status);
    return;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(path.join(OUT, name), buf);
  console.log("OK", name, buf.length);
}

await mkdir(OUT, { recursive: true });
for (const name of ASSETS) {
  await download(name);
}