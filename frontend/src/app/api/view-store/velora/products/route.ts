import { connection } from "next/server";
import { NextRequest, NextResponse } from "next/server";

import {
  filterVeloraProducts,
  type VeloraCollection,
  type VeloraSort,
} from "@/data/viewStores/veloraProducts";

function parseCollection(raw: string | null): VeloraCollection {
  if (raw === "best-sellers" || raw === "new" || raw === "all") return raw;
  return "all";
}

function parseSort(raw: string | null): VeloraSort {
  if (
    raw === "featured" ||
    raw === "best" ||
    raw === "price-asc" ||
    raw === "price-desc" ||
    raw === "newest"
  ) {
    return raw;
  }
  return "featured";
}

export async function GET(request: NextRequest) {
  await connection();
  const sp = request.nextUrl.searchParams;
  const categories = (sp.get("category") || sp.get("categories") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const minPriceRaw = sp.get("minPrice");
  const maxPriceRaw = sp.get("maxPrice");
  const minPrice = minPriceRaw ? Number(minPriceRaw) : undefined;
  const maxPrice = maxPriceRaw ? Number(maxPriceRaw) : undefined;

  const payload = filterVeloraProducts({
    collection: parseCollection(sp.get("collection")),
    categories,
    minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
    maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
    sort: parseSort(sp.get("sort")),
  });

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
