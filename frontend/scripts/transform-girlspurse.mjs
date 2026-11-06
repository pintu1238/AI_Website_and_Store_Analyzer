/**
 * One-shot branding pass: velora copy → Girls Purse demo (handbags).
 */
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const GP = join(__dirname, "../public/view-templates/girlspurse");

const NAV = `      <nav class="vl-nav gp-nav" aria-label="Primary">
        <a href="./new-arrivals.html">New Arrivals</a>
        <a href="./best-sellers.html">Bestsellers</a>
        <details class="gp-nav__bags">
          <summary>Bags</summary>
          <div class="gp-nav__bags-menu" role="menu">
            <a href="./shop.html#totes">Tote Bags &amp; Office Bags</a>
            <a href="./shop.html#handbags">Handbags &amp; Satchel Bags</a>
            <a href="./shop.html#hobos">Hobo Bags &amp; Small Bags</a>
            <a href="./shop.html#slings">Sling Bags</a>
            <a href="./shop.html#clutches">Clutches &amp; Potlis</a>
            <a href="./shop.html#wallets">Wallets</a>
            <a href="./shop.html#backpacks">Backpacks</a>
            <a href="./shop.html">View All Bags</a>
          </div>
        </details>
        <a href="./shop.html">Shop All</a>
      </nav>`;

const NAV_OLD =
  /<nav class="vl-nav[^"]*" aria-label="Primary">[\s\S]*?<\/nav>/g;

const MARQUEE = `      <span>GIRLS PURSE — LEATHER HANDBAGS &amp; EVERYDAY ICONS</span><span>·</span><span>TOTES, CROSSBODY, SATCHELS, CLUTCHES &amp; SLINGS</span><span>·</span><span>BESTSELLERS UP TO 50% OFF</span><span>·</span><span>USD PRICES ON SELECT STYLES</span>
      <span>GIRLS PURSE — LEATHER HANDBAGS &amp; EVERYDAY ICONS</span><span>·</span><span>TOTES, CROSSBODY, SATCHELS, CLUTCHES &amp; SLINGS</span><span>·</span><span>BESTSELLERS UP TO 50% OFF</span><span>·</span><span>USD PRICES ON SELECT STYLES</span>`;

const ANNOUNCE = `        <p class="vl-announce__title">⚡ HANDBAG SALE — LIMITED STOCK</p>`;

const BRAND_SPAN = `<span>GIRLS PURSE</span>`;
const BRAND_OLD = /<span>WOMEN'S WESTERN WEAR<\/span>/g;

function patchFile(name, content) {
  let s = content;
  s = s.replaceAll("velora.css", "girlspurse.css");
  s = s.replaceAll("velora-pdp.css", "girlspurse-pdp.css");
  s = s.replaceAll('data-vs-template="velora"', 'data-vs-template="girlspurse"');
  s = s.replaceAll(" · Velora", " · Girls Purse");
  s = s.replaceAll("Velora ·", "Girls Purse ·");
  s = s.replaceAll("⚡ WESTERN WEAR SALE — LIMITED STOCK", "⚡ HANDBAG SALE — LIMITED STOCK");
  s = s.replaceAll("Western wear", "Handbags");
  s = s.replaceAll("western wear", "handbags");
  s = s.replaceAll("WESTERN WEAR", "HANDBAGS");
  s = s.replaceAll("Women's western wear", "Leather handbags for everyday");
  s = s.replaceAll("Bath Glow", "Girls Purse");
  s = s.replaceAll(BRAND_OLD, BRAND_SPAN);
  s = s.replace(NAV_OLD, NAV);
  s = s.replace(
    /<div class="vl-marquee__track" aria-hidden="true">[\s\S]*?<\/div>/,
    `<div class="vl-marquee__track" aria-hidden="true">\n      ${MARQUEE}\n    </div>`,
  );
  s = s.replaceAll("./media/logo.png", "./media/gp-brand-mark.svg");
  s = s.replaceAll('width="220" height="72"', 'width="48" height="48"');
  return s;
}

for (const name of readdirSync(GP)) {
  if (!/\.(html|css|js)$/.test(name)) continue;
  const path = join(GP, name);
  let src = readFileSync(path, "utf8");
  if (name.endsWith(".css")) {
    src = src.replaceAll('[data-vs-template="velora"]', '[data-vs-template="girlspurse"]');
    writeFileSync(path, src);
    continue;
  }
  if (name === "site.js") {
    src = src.replace("Velora multipage", "Girls Purse multipage");
    writeFileSync(path, src);
    continue;
  }
  writeFileSync(path, patchFile(name, src));
}

console.log("transform-girlspurse: done");