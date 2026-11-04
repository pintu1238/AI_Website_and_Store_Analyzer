export type VeloraProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  compareAt: number;
  rating: number;
  reviews: number;
  featured: number;
  isNew: boolean;
  bestSeller: boolean;
  image: string;
  href: string;
  badge?: string;
};

export const VELORA_PRICE_MIN = 799;
export const VELORA_PRICE_MAX = 3499;

export const VELORA_CATEGORIES = [
  { id: "tops", label: "Women's Tops" },
  { id: "denim", label: "Jeans & Denim" },
  { id: "dresses", label: "Dresses" },
  { id: "skirts", label: "Skirts" },
  { id: "trousers", label: "Trousers & Pants" },
  { id: "coords", label: "Co-ord Sets" },
  { id: "jumpsuits", label: "Jumpsuits & Rompers" },
  { id: "jackets", label: "Jackets & Blazers" },
  { id: "shorts", label: "Shorts" },
  { id: "sweaters", label: "Sweaters & Sweatshirts" },
] as const;

export const VELORA_PRODUCTS: VeloraProduct[] = [
  {
    id: "zip-hoodie",
    name: "Zip Hoodie",
    category: "sweaters",
    price: 2099,
    compareAt: 3399,
    rating: 4.1,
    reviews: 22,
    featured: 1,
    isNew: false,
    bestSeller: true,
    image: "./media/hoodie.jpg",
    href: "./product.html",
    badge: "Sale",
  },
  {
    id: "oversized-sweatshirt",
    name: "Oversized Sweatshirt",
    category: "sweaters",
    price: 1799,
    compareAt: 4699,
    rating: 4.1,
    reviews: 22,
    featured: 2,
    isNew: true,
    bestSeller: false,
    image: "./media/flash-sweat.jpg",
    href: "./shop.html",
    badge: "Sale",
  },
  {
    id: "velvet-crop-top",
    name: "Velvet Crop Top",
    category: "tops",
    price: 1299,
    compareAt: 3899,
    rating: 4.0,
    reviews: 22,
    featured: 3,
    isNew: true,
    bestSeller: false,
    image: "./media/flash-velvet.jpg",
    href: "./shop.html",
    badge: "Sale",
  },
  {
    id: "tailored-blazer",
    name: "Tailored Blazer",
    category: "jackets",
    price: 3299,
    compareAt: 5299,
    rating: 4.2,
    reviews: 22,
    featured: 0,
    isNew: true,
    bestSeller: true,
    image: "./media/blazer-1.jpg",
    href: "./product.html",
    badge: "Sale",
  },
  {
    id: "classic-denim-jacket",
    name: "Classic Denim Jacket",
    category: "jackets",
    price: 2799,
    compareAt: 4499,
    rating: 4.1,
    reviews: 22,
    featured: 4,
    isNew: false,
    bestSeller: true,
    image: "./media/denim-jacket.jpg",
    href: "./shop.html",
    badge: "Sale",
  },
  {
    id: "matching-knit-set",
    name: "Matching Knit Set",
    category: "coords",
    price: 2699,
    compareAt: 4299,
    rating: 4.0,
    reviews: 22,
    featured: 5,
    isNew: true,
    bestSeller: true,
    image: "./media/knit-set.jpg",
    href: "./shop.html",
    badge: "Sale",
  },
  {
    id: "sequin-party-dress",
    name: "Sequin Party Dress",
    category: "dresses",
    price: 3499,
    compareAt: 5599,
    rating: 4.1,
    reviews: 22,
    featured: 6,
    isNew: false,
    bestSeller: true,
    image: "./media/sequin.jpg",
    href: "./shop.html",
    badge: "Sale",
  },
  {
    id: "bodycon-party-dress",
    name: "Bodycon Party Dress",
    category: "dresses",
    price: 2099,
    compareAt: 3399,
    rating: 4.2,
    reviews: 22,
    featured: 7,
    isNew: false,
    bestSeller: true,
    image: "./media/bodycon.jpg",
    href: "./shop.html",
    badge: "Sale",
  },
  {
    id: "midi-wrap-dress",
    name: "Midi Wrap Dress",
    category: "dresses",
    price: 2199,
    compareAt: 3499,
    rating: 4.0,
    reviews: 22,
    featured: 8,
    isNew: true,
    bestSeller: true,
    image: "./media/midi.jpg",
    href: "./shop.html",
    badge: "Sale",
  },
  {
    id: "mini-a-line-skirt",
    name: "Mini A-Line Skirt",
    category: "skirts",
    price: 1299,
    compareAt: 3699,
    rating: 4.0,
    reviews: 22,
    featured: 9,
    isNew: true,
    bestSeller: false,
    image: "./media/flash-skirt.jpg",
    href: "./shop.html",
    badge: "Sale",
  },
  {
    id: "flared-denim-jeans",
    name: "Flared Denim Jeans",
    category: "denim",
    price: 2599,
    compareAt: 4199,
    rating: 4.2,
    reviews: 22,
    featured: 10,
    isNew: false,
    bestSeller: true,
    image: "./media/flared.jpg",
    href: "./shop.html",
    badge: "Sale",
  },
  {
    id: "mom-fit-jeans",
    name: "Mom Fit Jeans",
    category: "denim",
    price: 2399,
    compareAt: 3899,
    rating: 4.0,
    reviews: 22,
    featured: 11,
    isNew: false,
    bestSeller: true,
    image: "./media/mom.jpg",
    href: "./shop.html",
    badge: "Sale",
  },
  {
    id: "wide-leg-dark-jeans",
    name: "Wide-Leg Dark Jeans",
    category: "denim",
    price: 2799,
    compareAt: 4499,
    rating: 4.1,
    reviews: 22,
    featured: 12,
    isNew: true,
    bestSeller: true,
    image: "./media/wideleg.jpg",
    href: "./shop.html",
    badge: "Sale",
  },
  {
    id: "wide-leg-trousers",
    name: "Wide-Leg Trousers",
    category: "trousers",
    price: 2499,
    compareAt: 3999,
    rating: 4.0,
    reviews: 18,
    featured: 13,
    isNew: true,
    bestSeller: false,
    image: "./media/style-trousers.jpg",
    href: "./shop.html",
    badge: "Sale",
  },
  {
    id: "high-waist-soft-shorts",
    name: "High-Waist Soft Shorts",
    category: "shorts",
    price: 1499,
    compareAt: 2499,
    rating: 4.0,
    reviews: 16,
    featured: 14,
    isNew: true,
    bestSeller: false,
    image: "./media/style-shorts.jpg",
    href: "./shop.html",
    badge: "Sale",
  },
  {
    id: "party-wide-leg-jumpsuit",
    name: "Party Wide-Leg Jumpsuit",
    category: "jumpsuits",
    price: 2999,
    compareAt: 4799,
    rating: 4.1,
    reviews: 20,
    featured: 15,
    isNew: false,
    bestSeller: false,
    image: "./media/style-jumpsuit.jpg",
    href: "./shop.html",
    badge: "Sale",
  },
];

export type VeloraCollection = "all" | "best-sellers" | "new";
export type VeloraSort =
  | "featured"
  | "best"
  | "price-asc"
  | "price-desc"
  | "newest";

export type VeloraProductQuery = {
  collection?: VeloraCollection;
  categories?: string[];
  minPrice?: number;
  maxPrice?: number;
  sort?: VeloraSort;
};

export type VeloraProductResponse = {
  items: VeloraProduct[];
  total: number;
  filtered: number;
  priceMin: number;
  priceMax: number;
  categoryCounts: Record<string, number>;
  filters: {
    collection: VeloraCollection;
    categories: string[];
    minPrice: number;
    maxPrice: number;
    sort: VeloraSort;
  };
};

function savePercent(price: number, compareAt: number): number {
  if (!compareAt || compareAt <= price) return 0;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export function veloraSaveLabel(product: VeloraProduct): string {
  const pct = savePercent(product.price, product.compareAt);
  return pct > 0 ? `Save ${pct}%` : "";
}

export function filterVeloraProducts(
  query: VeloraProductQuery = {},
): VeloraProductResponse {
  const collection = query.collection || "all";
  const categories = (query.categories || []).filter(Boolean);
  const minPrice = query.minPrice ?? VELORA_PRICE_MIN;
  const maxPrice = query.maxPrice ?? VELORA_PRICE_MAX;
  const sort = query.sort || "featured";

  let pool = VELORA_PRODUCTS.slice();
  if (collection === "best-sellers") {
    pool = pool.filter((p) => p.bestSeller);
  } else if (collection === "new") {
    pool = pool.filter((p) => p.isNew);
  }

  const categoryCounts: Record<string, number> = {};
  for (const p of pool) {
    categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
  }

  let items = pool.filter((p) => {
    const okPrice = p.price >= minPrice && p.price <= maxPrice;
    const okCat =
      categories.length === 0 || categories.includes(p.category);
    return okPrice && okCat;
  });

  items.sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "best") return b.rating - a.rating || a.featured - b.featured;
    if (sort === "newest") {
      return Number(b.isNew) - Number(a.isNew) || a.featured - b.featured;
    }
    return a.featured - b.featured;
  });

  return {
    items,
    total: pool.length,
    filtered: items.length,
    priceMin: VELORA_PRICE_MIN,
    priceMax: VELORA_PRICE_MAX,
    categoryCounts,
    filters: {
      collection,
      categories,
      minPrice,
      maxPrice,
      sort,
    },
  };
}
