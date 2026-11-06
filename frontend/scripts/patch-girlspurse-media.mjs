import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const GP = join(__dirname, "../public/view-templates/girlspurse");
const MEDIA = join(GP, "media");

const have = new Set(readdirSync(MEDIA));

const MAP = {
  "banner-1.jpg": "gp-hero-slide-01.jpg",
  "banner-2.jpg": "gp-hero-slide-02.jpg",
  "banner-3.jpg": "gp-hero-slide-03.jpg",
  "banner-4.jpg": "gp-hero-slide-04.jpg",
  "banner-5.jpg": "gp-hero-slide-05.jpg",
  "duo-new.jpg": "gp-hero-slide-04.jpg",
  "duo-best.jpg": "gp-hero-slide-02.jpg",
  "sale-banner.jpg": "gp-hero-slide-03.jpg",
  "flash-velvet.jpg": "gp-bs-01-studio.jpg",
  "flash-skirt.jpg": "gp-bs-02-studio.jpg",
  "flash-sweat.jpg": "gp-bs-03-studio.jpg",
  "hoodie.jpg": "gp-bs-01-studio.jpg",
  "hoodie-1.jpg": "gp-bs-01-studio.jpg",
  "hoodie-2.jpg": "gp-bs-02-studio.jpg",
  "hoodie-3.jpg": "gp-bs-03-studio.jpg",
  "hoodie-4.jpg": "gp-bs-04-studio.jpg",
  "hoodie-5.jpg": "gp-bs-05-studio.jpg",
  "blazer-1.jpg": "gp-bs-04-studio.jpg",
  "cat-tops.jpg": "gp-shopby-tote.jpg",
  "cat-denim.jpg": "gp-shopby-crossbody.jpg",
  "cat-dresses.jpg": "gp-shopby-clutch.jpg",
  "cat-skirts.jpg": "gp-shopby-satchel.jpg",
  "cat-trousers.jpg": "gp-shopby-sling.jpg",
  "cat-coords.jpg": "gp-bs-06-studio.jpg",
  "cat-jumpsuits.jpg": "gp-bs-07-studio.jpg",
  "cat-jackets.jpg": "gp-bs-08-studio.jpg",
  "cat-shorts.jpg": "gp-bs-09-studio.jpg",
  "cat-sweaters.jpg": "gp-bs-10-studio.jpg",
  "colour-neutral.jpg": "gp-bs-01-studio.jpg",
  "colour-blue.jpg": "gp-bs-02-studio.jpg",
  "colour-warm.jpg": "gp-bs-03-studio.jpg",
  "colour-soft.jpg": "gp-bs-04-studio.jpg",
  "colour-print.jpg": "gp-bs-05-studio.jpg",
  "style-crop.jpg": "gp-bs-01-studio.jpg",
  "style-jeans.jpg": "gp-bs-02-studio.jpg",
  "style-dress.jpg": "gp-bs-03-studio.jpg",
  "style-skirt.jpg": "gp-bs-04-studio.jpg",
  "style-trousers.jpg": "gp-bs-05-studio.jpg",
  "style-coord.jpg": "gp-bs-06-studio.jpg",
  "style-jumpsuit.jpg": "gp-bs-07-studio.jpg",
  "style-blazer.jpg": "gp-bs-08-studio.jpg",
  "style-shorts.jpg": "gp-bs-09-studio.jpg",
  "style-sweater.jpg": "gp-bs-10-studio.jpg",
  "love-1.jpg": "gp-bs-01-studio.jpg",
  "love-2.jpg": "gp-bs-02-studio.jpg",
  "love-3.jpg": "gp-bs-03-studio.jpg",
  "love-4.jpg": "gp-bs-04-studio.jpg",
  "love-5.jpg": "gp-bs-05-studio.jpg",
  "say-hoodie-1.jpg": "gp-bs-01-studio.jpg",
  "say-hoodie-2.jpg": "gp-bs-02-studio.jpg",
  "say-hoodie-3.jpg": "gp-bs-03-studio.jpg",
  "say-hoodie-4.jpg": "gp-bs-04-studio.jpg",
  "say-1.jpg": "gp-bs-05-studio.jpg",
  "say-2.jpg": "gp-bs-06-studio.jpg",
  "look-1.jpg": "gp-bs-07-studio.jpg",
  "look-2.jpg": "gp-bs-08-studio.jpg",
  "faq-left.jpg": "gp-bs-02-studio.jpg",
  "faq-right.jpg": "gp-bs-03-studio.jpg",
  "pdp-style-knits-3.jpg": "gp-bs-05-studio.jpg",
  "pdp-style-knits-4.jpg": "gp-bs-06-studio.jpg",
  "pdp-style-knits-5.jpg": "gp-bs-07-studio.jpg",
  "pdp-style-knits-6.jpg": "gp-bs-08-studio.jpg",
  "denim-jacket.jpg": "gp-bs-05-studio.jpg",
  "knit-set.jpg": "gp-bs-06-studio.jpg",
  "sequin.jpg": "gp-bs-07-studio.jpg",
  "bodycon.jpg": "gp-bs-08-studio.jpg",
  "midi.jpg": "gp-bs-09-studio.jpg",
  "flared.jpg": "gp-bs-10-studio.jpg",
  "mom.jpg": "gp-bs-02-studio.jpg",
  "wideleg.jpg": "gp-bs-03-studio.jpg",
  "sweat-rel.jpg": "gp-bs-04-studio.jpg",
  "cardigan-rel.jpg": "gp-bs-05-studio.jpg",
  "crew-rel.jpg": "gp-bs-06-studio.jpg",
  "pdp-look-1.mp4": "gp-lavie-carousel-01.mp4",
  "pdp-look-2.mp4": "gp-lavie-carousel-02.mp4",
  "pdp-look-3.mp4": "gp-lavie-carousel-03.mp4",
  "pdp-look-4.mp4": "gp-lavie-carousel-04.mp4",
  "pdp-look-5.mp4": "gp-lavie-carousel-05.mp4",
};

function remapMedia(html) {
  return html.replace(/\.\/media\/([a-zA-Z0-9_.-]+)/g, (full, file) => {
    if (have.has(file)) return full;
    const mapped = MAP[file] ?? "gp-bs-01-studio.jpg";
  return `./media/${mapped}`;
  });
}

const HERO = `  <section class="vl-hero" aria-label="Featured Girls Purse handbags" data-vl-hero-slider>
    <div class="vl-hero__slides">
      <article class="vl-hero__slide is-active" data-vl-hero-slide style="background-image:url('./media/gp-hero-slide-01.jpg')">
        <div class="vl-hero__shade" aria-hidden="true"></div>
        <div class="vl-hero__content">
          <p class="vl-hero__eyebrow">New Season</p>
          <h1 class="vl-hero__h1">Ella Leather<br />Tote</h1>
          <p class="vl-hero__copy">Structured pebbled leather and quiet gold hardware — your everyday icon, elevated.</p>
          <div class="vl-hero__cta"><a class="vl-btn vl-btn--gold" href="./shop.html#totes">SHOP TOTES</a></div>
        </div>
      </article>
      <article class="vl-hero__slide" data-vl-hero-slide style="background-image:url('./media/gp-hero-slide-02.jpg')">
        <div class="vl-hero__shade" aria-hidden="true"></div>
        <div class="vl-hero__content">
          <p class="vl-hero__eyebrow">Bestseller</p>
          <h1 class="vl-hero__h1">Rose<br />Crossbody</h1>
          <p class="vl-hero__copy">Quilted leather with a chain strap — hands-free polish from coffee runs to date night.</p>
          <div class="vl-hero__cta"><a class="vl-btn vl-btn--gold" href="./product.html">SHOP CROSSBODY</a></div>
        </div>
      </article>
      <article class="vl-hero__slide" data-vl-hero-slide style="background-image:url('./media/gp-hero-slide-03.jpg')">
        <div class="vl-hero__shade" aria-hidden="true"></div>
        <div class="vl-hero__content">
          <p class="vl-hero__eyebrow">Classic</p>
          <h1 class="vl-hero__h1">Camel<br />Satchel</h1>
          <p class="vl-hero__copy">Top-handle structure in warm camel — desk to dinner without switching bags.</p>
          <div class="vl-hero__cta"><a class="vl-btn vl-btn--gold" href="./shop.html#handbags">SHOP SATCHELS</a></div>
        </div>
      </article>
      <article class="vl-hero__slide" data-vl-hero-slide style="background-image:url('./media/gp-hero-slide-04.jpg')">
        <div class="vl-hero__shade" aria-hidden="true"></div>
        <div class="vl-hero__content">
          <p class="vl-hero__eyebrow">Evening</p>
          <h1 class="vl-hero__h1">Gold<br />Clutch</h1>
          <p class="vl-hero__copy">Fold-over metallic clutch with wristlet — light in your hand, unforgettable in the room.</p>
          <div class="vl-hero__cta"><a class="vl-btn vl-btn--gold" href="./shop.html#clutches">SHOP CLUTCHES</a></div>
        </div>
      </article>
      <article class="vl-hero__slide" data-vl-hero-slide style="background-image:url('./media/gp-hero-slide-05.jpg')">
        <div class="vl-hero__shade" aria-hidden="true"></div>
        <div class="vl-hero__content">
          <p class="vl-hero__eyebrow">Everyday</p>
          <h1 class="vl-hero__h1">Burgundy<br />Hobo</h1>
          <p class="vl-hero__copy">Soft slouch silhouette in deep burgundy — roomy, relaxed, and unmistakably luxe.</p>
          <div class="vl-hero__cta"><a class="vl-btn vl-btn--gold" href="./shop.html#hobos">SHOP HOBOS</a></div>
        </div>
      </article>
    </div>
    <button type="button" class="vl-hero__nav vl-hero__nav--prev" data-vl-hero-prev aria-label="Previous slide">‹</button>
    <button type="button" class="vl-hero__nav vl-hero__nav--next" data-vl-hero-next aria-label="Next slide">›</button>
    <div class="vl-hero__dots" role="tablist" aria-label="Hero slides">
      <button type="button" class="is-active" role="tab" aria-selected="true" data-vl-hero-dot="0" aria-label="Slide 1"></button>
      <button type="button" role="tab" aria-selected="false" data-vl-hero-dot="1" aria-label="Slide 2"></button>
      <button type="button" role="tab" aria-selected="false" data-vl-hero-dot="2" aria-label="Slide 3"></button>
      <button type="button" role="tab" aria-selected="false" data-vl-hero-dot="3" aria-label="Slide 4"></button>
      <button type="button" role="tab" aria-selected="false" data-vl-hero-dot="4" aria-label="Slide 5"></button>
    </div>
  </section>`;

const CATS = `      <header class="vl-section-head vl-section-head--center">
        <p class="vl-kicker">Browse the Shop</p>
        <h2 class="vl-title">Shop by Bag Type</h2>
      </header>
      <div class="vl-colour-rail">
        <button type="button" class="vl-colour-rail__btn vl-colour-rail__btn--prev" data-vl-carousel-prev aria-label="Previous categories">‹</button>
        <div class="vl-carousel__track" data-vl-carousel-track>
          <a class="vl-cat" href="./shop.html#slings"><div class="vl-cat__img vl-media-fill" style="background-image:url('./media/gp-shopby-sling.jpg')" aria-hidden="true"></div><span class="vl-cat__label">Sling Bags</span></a>
          <a class="vl-cat" href="./shop.html#totes"><div class="vl-cat__img vl-media-fill" style="background-image:url('./media/gp-shopby-tote.jpg')" aria-hidden="true"></div><span class="vl-cat__label">Tote Bags</span></a>
          <a class="vl-cat" href="./shop.html#clutches"><div class="vl-cat__img vl-media-fill" style="background-image:url('./media/gp-shopby-clutch.jpg')" aria-hidden="true"></div><span class="vl-cat__label">Clutches</span></a>
          <a class="vl-cat" href="./shop.html#handbags"><div class="vl-cat__img vl-media-fill" style="background-image:url('./media/gp-shopby-satchel.jpg')" aria-hidden="true"></div><span class="vl-cat__label">Satchels</span></a>
          <a class="vl-cat" href="./shop.html#crossbody"><div class="vl-cat__img vl-media-fill" style="background-image:url('./media/gp-shopby-crossbody.jpg')" aria-hidden="true"></div><span class="vl-cat__label">Crossbody</span></a>
        </div>
        <button type="button" class="vl-colour-rail__btn vl-colour-rail__btn--next" data-vl-carousel-next aria-label="Next categories">›</button>
      </div>`;

const MOTION_LABELS = [
  "Crossbody",
  "Totes",
  "Satchels",
  "Clutches",
  "Hobos",
  "Sling",
  "Evening",
  "Studio",
  "Street",
  "Details",
];

function motionVideos() {
  const cards = MOTION_LABELS.map((label, i) => {
    const n = String(i + 1).padStart(2, "0");
    return `          <article class="gp-motion__card vl-cat">
            <video class="gp-motion__video" src="./media/gp-lavie-carousel-${n}.mp4" muted playsinline loop autoplay preload="metadata"></video>
            <span class="gp-motion__label">${label}</span>
          </article>`;
  }).join("\n");
  return `  <section class="vs-section gp-motion" id="vs-review_videos" aria-label="Style in Motion">
    <div class="vs-wrap" data-vl-carousel data-vl-carousel-card=".gp-motion__card">
      <header class="vl-section-head vl-section-head--center">
        <p class="vl-kicker">Watch &amp; Shop</p>
        <h2 class="vl-title">Style in Motion</h2>
        <p class="vl-flash__sub" style="max-width:36rem;margin:.5rem auto 0">Girls Purse in motion — street style, studio details, and how we wear every outing.</p>
      </header>
      <div class="vl-colour-rail">
        <button type="button" class="vl-colour-rail__btn vl-colour-rail__btn--prev" data-vl-carousel-prev aria-label="Previous videos">‹</button>
        <div class="vl-carousel__track" data-vl-carousel-track>
${cards}
        </div>
        <button type="button" class="vl-colour-rail__btn vl-colour-rail__btn--next" data-vl-carousel-next aria-label="Next videos">›</button>
      </div>
    </div>
  </section>`;
}

for (const name of readdirSync(GP).filter((f) => f.endsWith(".html"))) {
  const path = join(GP, name);
  let html = readFileSync(path, "utf8");
  html = html.replaceAll("WOMEN'S HANDBAGS", "GIRLS PURSE");
  html = html.replaceAll("Women's Western Wear", "Girls Purse Handbags");
  html = html.replaceAll("Zip Hoodie", "Ella Leather Tote");
  html = html.replaceAll("zip hoodie", "leather tote");
  html = html.replaceAll("Hoodies", "Totes");
  html = html.replaceAll("Choose a set", "Choose colour");
  html = remapMedia(html);

  if (name === "index.html") {
    html = html.replace(
      /<section class="vl-hero"[\s\S]*?<\/section>/,
      HERO,
    );
    html = html.replace(
      /<section class="vs-section" aria-label="Shop by Category">[\s\S]*?<\/section>/,
      `  <section class="vs-section" aria-label="Shop by Category">\n    <div class="vs-wrap" data-vl-carousel data-vl-carousel-card=".vl-cat">\n${CATS}\n    </div>\n  </section>`,
    );
    html = html.replace(
      /<section class="vs-section" id="vs-review_videos"[\s\S]*?<\/section>/,
      motionVideos(),
    );
    html = html.replace(
      "Ready for a Fresh Look?",
      "Handbags on Limited Offer",
    );
    html = html.replace(
      "Shop by Colour",
      "Shop by Finish",
    );
    html = html.replace(
      "Shop by Style",
      "Icon Styles",
    );
  }

  writeFileSync(path, html);
  console.log("patched", name);
}