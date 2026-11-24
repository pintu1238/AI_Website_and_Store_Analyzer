import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const catalogPath = join(
  dirname(fileURLToPath(import.meta.url)),
  "../src/data/viewStores/catalog.ts",
);

const WHERE = {
  announcement_countdown: "Home — handbag sale countdown",
  limited_time_offer: "Home — limited handbag offers",
  low_stock: "PDP — low-stock on bestseller bag",
  qty_discount: "PDP — bundle / multi-bag pricing",
  sticky_atc: "Sticky add-to-bag on scroll",
  review_videos: "Home — Style in Motion video carousel",
  payment_logos: "Footer — payment logos",
  reviews_section: "PDP — customer reviews",
  photo_reviews: "PDP — photo review gallery",
  rating_above_title: "Rating above bag title",
  brand_marquee: "Home — brand highlights marquee",
  trust_benefits: "Home — Shop with Confidence",
  pdp_basics: "Product page — buy box",
  product_faq: "PDP — FAQ accordion",
  benefit_bullets: "PDP — Why you'll love this bag",
  color_size: "PDP — colour + strap options",
  comparison: "PDP — how she wears the bag",
  how_to_use: "PDP — care & styling details",
  cart_layout: "Cart — lines / subtotal",
  footer_faq: "Home FAQ above footer",
  related_products: "PDP — related bags",
  wishlist: "PDP — wishlist / ATC row",
  express_pay: "Cart — express pay wallets",
};

const PAGE = {
  announcement_countdown: "home",
  limited_time_offer: "home",
  low_stock: "product",
  qty_discount: "product",
  sticky_atc: "product",
  review_videos: "home",
  payment_logos: "home",
  reviews_section: "product",
  photo_reviews: "product",
  rating_above_title: "product",
  brand_marquee: "home",
  trust_benefits: "home",
  pdp_basics: "product",
  product_faq: "product",
  benefit_bullets: "product",
  color_size: "product",
  comparison: "product",
  how_to_use: "product",
  cart_layout: "cart",
  footer_faq: "home",
  related_products: "product",
  wishlist: "product",
  express_pay: "cart",
};

let src = readFileSync(catalogPath, "utf8");

if (!src.includes("const GIRLSPURSE")) {
  src = src.replace(
    `} as const;

/**
 * Live View Store matrix`,
    `} as const;

const GIRLSPURSE = {
  home: "/view-templates/girlspurse/index.html",
  product: "/view-templates/girlspurse/product.html",
  cart: "/view-templates/girlspurse/cart.html",
} as const;

/**
 * Live View Store matrix`,
  );
}

const codes = [...src.matchAll(/^  ([a-z_]+): \[/gm)].map((m) => m[1]);

for (const code of codes) {
  if (!WHERE[code]) continue;
  if (src.includes(`${code}_girlspurse`) || src.match(new RegExp(`${code}:[\\s\\S]*?templateId: "girlspurse"`))) {
    continue;
  }
  const re = new RegExp(
    `(${code}: \\[[\\s\\S]*?templateId: "soundwave",[^\\n]+\\n)(  \\],)`,
  );
  const page = PAGE[code];
  const where = WHERE[code];
  const line = `    { templateId: "girlspurse", where: "${where}", path: GIRLSPURSE.${page} },\n`;
  if (!re.test(src)) {
    console.warn("no match", code);
    continue;
  }
  src = src.replace(re, `$1${line}$2`);
}

writeFileSync(catalogPath, src);
console.log("catalog.ts: injected girlspurse for", codes.length, "codes");