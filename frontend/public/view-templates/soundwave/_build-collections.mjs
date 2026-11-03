import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function inr(n) {
  return "Rs. " + Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function compareFromOff(price, off) {
  const pct = Number(String(off).replace(/[^0-9]/g, ""));
  if (!pct || pct >= 100) return Math.round(price * 1.6);
  return Math.round(price / (1 - pct / 100));
}

function starSvg() {
  return `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z"/></svg>`;
}

function card(p) {
  const compare = p.compare || compareFromOff(p.price, p.off);
  const tags = (p.tags || []).map((t) => `<span class="sw-pcard2__tag">${t}</span>`).join("");
  const stars = Array(5).fill(starSvg()).join("");
  return `<article class="sw-pcard2 vs-pcard">
  <div class="sw-pcard2__media">
    ${p.badge ? `<span class="sw-pcard2__badge">${p.badge}</span>` : ""}
    <a href="./product.html" tabindex="-1" aria-hidden="true">
      <img src="./assets/${p.asset}" alt="${p.title.replace(/"/g, "&quot;")}" width="800" height="800" loading="lazy" />
    </a>
  </div>
  <div class="sw-pcard2__body">
    <div class="sw-pcard2__rating">
      <span class="sw-pcard2__rating-left">
        <span class="sw-pcard2__stars">${stars}</span>
        <span>${p.rating}</span>
      </span>
      ${p.off ? `<span class="sw-pcard2__off">${p.off}</span>` : ""}
    </div>
    <h3 class="sw-pcard2__name"><a href="./product.html">${p.title}</a></h3>
    <div class="sw-pcard2__meta-row">
      <p class="sw-pcard2__meta">${p.subtitle || "Black · White · Blue"}</p>
      <span class="sw-pcard2__price">${inr(p.price)}</span>
    </div>
    <div class="sw-pcard2__tags-row">
      <div class="sw-pcard2__tags">${tags}</div>
      <span class="sw-pcard2__compare">${inr(compare)}</span>
    </div>
    <a class="sw-pcard2__btn" href="./cart.html">ADD TO CART</a>
  </div>
</article>`;
}

function collectionMain({ id, title, sentence, cta, hero, products, page }) {
  const cards = products.map(card).join("\n");
  return `
  <section class="vs-section sw-col-hero" id="vs-collection_hero" aria-label="${title}">
    <img class="sw-col-hero__img" src="./assets/${hero}" alt="" width="1920" height="1080" loading="eager" />
    <div class="sw-col-hero__rail">
      <div class="sw-col-hero__copy">
        <h1 class="sw-col-hero__title">${title}</h1>
        <p class="sw-col-hero__sentence">${sentence}</p>
        <a class="sw-col-hero__cta" href="#${id}">${cta}</a>
      </div>
    </div>
  </section>

  <section class="vs-section sw-collection" id="${id}" aria-label="${title} catalog">
    <div class="vs-wrap">
      <div class="sw-collection__toolbar">
        <button type="button" class="sw-collection__filter" aria-label="Filter">
          <svg width="18" height="14" viewBox="0 0 18 14" fill="none" aria-hidden="true"><path d="M1 1h16M4 7h10M7 13h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
          Filter
        </button>
        <button type="button" class="sw-collection__sort" aria-haspopup="listbox">
          <span>Alphabetically, A-Z</span>
          <svg width="10" height="6" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.2" fill="none"/></svg>
        </button>
      </div>
      <div class="sw-collection__grid vs-grid vs-grid--products" data-vs-page="${page}">
${cards}
      </div>
    </div>
  </section>
`;
}

const allProducts = [
  { title: "boAt Airdopes 219", price: 999, off: "54% OFF", badge: "WIRELESS", asset: "eb-mp-grid-001.jpg", rating: "4.0 | 247 Reviews", tags: ["Wireless", "boAt"] },
  { title: "boAt Rockerz 411", price: 2848, off: "38% OFF", badge: "HEADPHONES", asset: "eb-mp-grid-015.jpg", rating: "4.4 | 1,605 Reviews", tags: ["Headphones", "realme"] },
  { title: "boAt BassHeads 210 Wired Earphones with 10mm Drivers", price: 4790, off: "30% OFF", badge: "WIRED", asset: "eb-mp-grid-028.jpg", rating: "4.7 | 2,866 Reviews", tags: ["Wired", "JBL"] },
  { title: "Noise Alt Clip Wireless Open-Earbuds (2026)", price: 6243, off: "30% OFF", badge: "OPEN-EAR", asset: "eb-mp-grid-040.jpg", rating: "3.9 | 4,030 Reviews", tags: ["Open-Ear", "Apple"] },
  { title: "boAt 2026 Launch Nirvana Ion TWS Earbuds (Lunar Black) | Massive 120 Hou", price: 1266, off: "46% OFF", badge: "WIRELESS", asset: "eb-mp-grid-002.jpg", rating: "4.1 | 344 Reviews", tags: ["Wireless", "NOISE"] },
  { title: "Sony WH-CH520 Wireless Bluetooth Headphones On Ear with Mic", price: 3336, off: "30% OFF", badge: "HEADPHONES", asset: "eb-mp-grid-016.jpg", rating: "4.5 | 1,702 Reviews", tags: ["Headphones", "Apple"] },
  { title: "ZEBRONICS Bro 3.5Mm Wired in Ear Earphones", price: 5472, off: "22% OFF", badge: "WIRED", asset: "eb-mp-grid-029.jpg", rating: "4.8 | 2,963 Reviews", tags: ["Wired", "Samsung"] },
  { title: "boAt 2026 Launch Airdopes ProClip", price: 7091, off: "22% OFF", badge: "OPEN-EAR", asset: "eb-mp-grid-041.jpg", rating: "4.0 | 4,127 Reviews", tags: ["Open-Ear", "boAt"] },
  { title: "OnePlus Nord Buds 3r TWS Earbuds up to 54 Hours Playback", price: 1561, off: "38% OFF", badge: "WIRELESS", asset: "eb-mp-grid-003.jpg", rating: "4.2 | 441 Reviews", tags: ["Wireless", "SONY"] },
  { title: "boAt New Launch Rockerz Plus 435 Bluetooth Headphones | Massive 100 Hour", price: 3853, off: "22% OFF", badge: "HEADPHONES", asset: "eb-mp-grid-017.jpg", rating: "4.6 | 1,799 Reviews", tags: ["Headphones", "boAt"] },
  { title: "Zebronics Zeb-Storm On Ear Wired Headphone with 3.5mm Jack", price: 2731, off: "62% OFF", badge: "WIRED", asset: "eb-mp-grid-030.jpg", rating: "3.9 | 3,060 Reviews", tags: ["Wired", "OnePlus"] },
  { title: "Noise Pure Pods Wireless Open Ear Earbuds with AirWave Technology", price: 3520, off: "62% OFF", badge: "OPEN-EAR", asset: "eb-mp-grid-042.jpg", rating: "4.1 | 4,224 Reviews", tags: ["Open-Ear", "NOISE"] },
  { title: "boAt 2026 Launch Airdopes ProClip", price: 1883, off: "30% OFF", badge: "WIRELESS", asset: "eb-mp-grid-004.jpg", rating: "4.3 | 538 Reviews", tags: ["Wireless", "JBL"] },
  { title: "Noise Airwave Max 5 Wireless Over-Ear Headphones with Adaptive Hybrid AN", price: 1942, off: "62% OFF", badge: "HEADPHONES", asset: "eb-mp-grid-018.jpg", rating: "4.7 | 1,896 Reviews", tags: ["Headphones", "NOISE"] },
  { title: "GOBOULT WiredX 200 Earphones with 3.5 mm Jack", price: 3386, off: "54% OFF", badge: "WIRED", asset: "eb-mp-grid-031.jpg", rating: "4.0 | 3,157 Reviews", tags: ["Wired", "realme"] },
  { title: "FUTOPIA Loop Wireless Bluetooth Earbuds 5.4", price: 4341, off: "54% OFF", badge: "OPEN-EAR", asset: "eb-mp-grid-043.jpg", rating: "4.2 | 4,321 Reviews", tags: ["Open-Ear", "SONY"] },
];

const bestSellers = [
  { title: "boAt Airdopes 219", price: 999, off: "54% OFF", badge: "WIRELESS", asset: "eb-mp-grid-001.jpg", rating: "4.0 | 247 Reviews", tags: ["Wireless", "boAt"] },
  { title: "OnePlus Nord Buds 3r TWS Earbuds up to 54 Hours Playback", price: 1561, off: "38% OFF", badge: "WIRELESS", asset: "eb-mp-grid-003.jpg", rating: "4.2 | 441 Reviews", tags: ["Wireless", "SONY"] },
  { title: "boAt 2026 Launch Nirvana Crown", price: 2233, off: "22% OFF", badge: "WIRELESS", asset: "eb-mp-grid-005.jpg", rating: "4.4 | 635 Reviews", tags: ["Wireless", "Samsung"] },
  { title: "boAt Rockerz 411", price: 2848, off: "38% OFF", badge: "HEADPHONES", asset: "eb-mp-grid-015.jpg", rating: "4.4 | 1,605 Reviews", tags: ["Headphones", "realme"] },
  { title: "Noise Airwave Max 5 Wireless Over-Ear Headphones with Adaptive Hybrid AN", price: 1942, off: "62% OFF", badge: "HEADPHONES", asset: "eb-mp-grid-018.jpg", rating: "4.7 | 1,896 Reviews", tags: ["Headphones", "NOISE"] },
  { title: "Samsung Level On Wireless Bluetooth Headphones with Microphone", price: 3491, off: "38% OFF", badge: "HEADPHONES", asset: "eb-mp-grid-021.jpg", rating: "4.0 | 2,187 Reviews", tags: ["Headphones", "Samsung"] },
  { title: "ZEBRONICS Bro 3.5Mm Wired in Ear Earphones", price: 5472, off: "22% OFF", badge: "WIRED", asset: "eb-mp-grid-029.jpg", rating: "4.8 | 2,963 Reviews", tags: ["Wired", "Samsung"] },
  { title: "boAt Bassheads 211 Wired Earphones with 10mm Drivers", price: 4778, off: "38% OFF", badge: "WIRED", asset: "eb-mp-grid-033.jpg", rating: "4.2 | 3,351 Reviews", tags: ["Wired", "boAt"] },
  { title: "Noise Alt Clip Wireless Open-Earbuds (2026)", price: 6243, off: "30% OFF", badge: "OPEN-EAR", asset: "eb-mp-grid-040.jpg", rating: "3.9 | 4,030 Reviews", tags: ["Open-Ear", "Apple"] },
  { title: "FUTOPIA Loop Wireless Bluetooth Earbuds 5.4", price: 4341, off: "54% OFF", badge: "OPEN-EAR", asset: "eb-mp-grid-043.jpg", rating: "4.2 | 4,321 Reviews", tags: ["Open-Ear", "SONY"] },
];

const newArrivals = [
  allProducts[0],
  allProducts[4],
  allProducts[8],
  allProducts[12],
  allProducts[2],
  allProducts[6],
  allProducts[10],
  allProducts[14],
  allProducts[1],
  allProducts[5],
  allProducts[9],
  allProducts[13],
  allProducts[3],
  allProducts[7],
  allProducts[11],
  allProducts[15],
];

const pages = [
  {
    file: "shop.html",
    page: "shop",
    current: "All Products",
    main: collectionMain({
      id: "vs-product_grid",
      title: "All Products",
      sentence: "Open-ear, headphones, wireless, and wired — find the pair that fits how you listen.",
      cta: "Explore all products",
      hero: "eb-mp-hero-all-products-cool.jpg",
      products: allProducts,
      page: "shop",
    }),
  },
  {
    file: "best-sellers.html",
    page: "best-sellers",
    current: "Best Seller",
    main: collectionMain({
      id: "vs-product_grid",
      title: "Best Sellers",
      sentence: "Customer favourites across wireless, wired, headphones, and open-ear — top-rated audio for every style.",
      cta: "Explore best sellers",
      hero: "eb-mp-hero-best-sellers.jpg",
      products: bestSellers,
      page: "best-sellers",
    }),
  },
  {
    file: "new-arrivals.html",
    page: "new-arrivals",
    current: "New Arrivals",
    main: collectionMain({
      id: "vs-product_grid",
      title: "New Arrivals",
      sentence: "Fresh drops across every category — discover the latest wireless, wired, headphones, and open-ear picks.",
      cta: "Explore new arrivals",
      hero: "eb-mp-hero-new-arrivals.jpg",
      products: newArrivals,
      page: "new-arrivals",
    }),
  },
];

function patchNav(html, current) {
  return html
    .replace(/aria-current="page"/g, "")
    .replace(new RegExp(`(>${current}<)`, "i"), ' aria-current="page"$1'.replace(" aria-current=\"page\">", " aria-current=\"page\">"))
    .replace(
      new RegExp(`(<a href="\\./(?:shop|best-sellers|new-arrivals|index|contact)\\.html")([^>]*>\\s*${current}\\s*<)`, "i"),
      '$1 aria-current="page"$2'
    );
}

for (const p of pages) {
  const file = path.join(__dirname, p.file);
  let html = fs.readFileSync(file, "utf8");
  // keep announce+header+footer; replace between header end and footer
  const headerEnd = html.indexOf("</header>");
  const footerStart = html.indexOf('<footer class="vs-footer');
  if (headerEnd < 0 || footerStart < 0) throw new Error("markers missing in " + p.file);
  const before = html.slice(0, headerEnd + "</header>".length);
  const after = html.slice(footerStart);
  let out = before + "\n" + p.main + "\n" + after;
  // fix aria-current on nav
  out = out.replace(/\saria-current="page"/g, "");
  const navMap = {
    "All Products": "./shop.html",
    "Best Seller": "./best-sellers.html",
    "New Arrivals": "./new-arrivals.html",
  };
  const href = navMap[p.current];
  out = out.replace(
    new RegExp(`(<a href="${href.replace(".", "\\.")}")([^>]*>\\s*${p.current}\\s*</a>)`),
    `$1 aria-current="page"$2`
  );
  out = out.replace(/data-vs-page="[^"]+"/, `data-vs-page="${p.page}"`);
  fs.writeFileSync(file, out);
  console.log("wrote", p.file);
}
