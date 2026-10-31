import type { ExampleTemplate } from "./types";

import {
  AnnouncementCountdownApp,
  AnnouncementCountdownBold,
  AnnouncementCountdownLuxury,
  AnnouncementCountdownMinimal,
  AnnouncementCountdownMobile,
} from "@/components/templates/urgency/announcementCountdown";
import {
  LimitedTimeOfferApp,
  LimitedTimeOfferBold,
  LimitedTimeOfferLuxury,
  LimitedTimeOfferMinimal,
  LimitedTimeOfferMobile,
} from "@/components/templates/urgency/limitedTimeOffer";
import {
  LowStockApp,
  LowStockBold,
  LowStockLuxury,
  LowStockMinimal,
  LowStockMobile,
} from "@/components/templates/urgency/lowStock";
import {
  QtyDiscountApp,
  QtyDiscountBold,
  QtyDiscountLuxury,
  QtyDiscountMinimal,
  QtyDiscountMobile,
} from "@/components/templates/urgency/qtyDiscount";
import {
  StickyAtcApp,
  StickyAtcBold,
  StickyAtcLuxury,
  StickyAtcMinimal,
  StickyAtcMobile,
} from "@/components/templates/urgency/stickyAtc";

export const URGENCY_TEMPLATES: Record<string, ExampleTemplate[]> = {
  announcement_countdown: [
    {
      id: "announcement_countdown_bold",
      style: "bold",
      title: "Corepulse limited-stock bar",
      pitch: "Dark bar + lime timer + Shop now (COREPULSE).",
      Preview: AnnouncementCountdownBold,
    },
    {
      id: "announcement_countdown_minimal",
      style: "minimal",
      title: "Minimal offer ticker",
      pitch: "Light hairline strip — inline clock only.",
      Preview: AnnouncementCountdownMinimal,
    },
    {
      id: "announcement_countdown_luxury",
      style: "luxury",
      title: "Luxury private sale band",
      pitch: "Centered serif + gold timer blocks.",
      Preview: AnnouncementCountdownLuxury,
    },
    {
      id: "announcement_countdown_mobile",
      style: "mobile",
      title: "Auraflow mobile countdown",
      pitch: "Premium audio + white timer boxes (AURAFLOW).",
      Preview: AnnouncementCountdownMobile,
    },
    {
      id: "announcement_countdown_app",
      style: "app",
      title: "App sale toast",
      pitch: "Floating toast chip — not a full-width bar.",
      Preview: AnnouncementCountdownApp,
    },
  ],
  limited_time_offer: [
    {
      id: "limited_time_offer_bold",
      style: "bold",
      title: "Corepulse deals of the day",
      pitch: "Dark deals band + 4 SKUs + sale timer.",
      Preview: LimitedTimeOfferBold,
    },
    {
      id: "limited_time_offer_minimal",
      style: "minimal",
      title: "Minimal ends-tonight row",
      pitch: "Light quiet row — 3 tiles + underline CTA.",
      Preview: LimitedTimeOfferMinimal,
    },
    {
      id: "limited_time_offer_luxury",
      style: "luxury",
      title: "Luxury 48-hour edit",
      pitch: "Editorial gold capsule — 3 curated looks.",
      Preview: LimitedTimeOfferLuxury,
    },
    {
      id: "limited_time_offer_mobile",
      style: "mobile",
      title: "Auraflow flash mosaic",
      pitch: "Dark Hear every detail + 2×2 flash (AURAFLOW).",
      Preview: LimitedTimeOfferMobile,
    },
    {
      id: "limited_time_offer_app",
      style: "app",
      title: "Winter flash sale card",
      pitch: "Looks row + timer blocks + Shop the sale.",
      Preview: LimitedTimeOfferApp,
    },
  ],
  low_stock: [
    {
      id: "low_stock_bold",
      style: "bold",
      title: "Corepulse stock meter",
      pitch: "Dark inventory strip + meter above ATC.",
      Preview: LowStockBold,
    },
    {
      id: "low_stock_minimal",
      style: "minimal",
      title: "Minimal stock whisper",
      pitch: "One hairline note — no alarm chrome.",
      Preview: LowStockMinimal,
    },
    {
      id: "low_stock_luxury",
      style: "luxury",
      title: "Luxury allocation note",
      pitch: "Editorial scarcity with gold rule.",
      Preview: LowStockLuxury,
    },
    {
      id: "low_stock_mobile",
      style: "mobile",
      title: "Mobile pulse badge",
      pitch: "Floating pulse chip on phone PDP.",
      Preview: LowStockMobile,
    },
    {
      id: "low_stock_app",
      style: "app",
      title: "App inventory sheet",
      pitch: "Native sheet + ring meter.",
      Preview: LowStockApp,
    },
  ],
  qty_discount: [
    {
      id: "qty_discount_bold",
      style: "bold",
      title: "Bold volume radios",
      pitch: "Lime radio bundles + popular/best badges.",
      Preview: QtyDiscountBold,
    },
    {
      id: "qty_discount_minimal",
      style: "minimal",
      title: "Minimal save ladder",
      pitch: "Quiet % ladder — no radios.",
      Preview: QtyDiscountMinimal,
    },
    {
      id: "qty_discount_luxury",
      style: "luxury",
      title: "Luxury volume edit",
      pitch: "Three serif capsules — gold rules.",
      Preview: QtyDiscountLuxury,
    },
    {
      id: "qty_discount_mobile",
      style: "mobile",
      title: "Mobile snap tiers",
      pitch: "Phone horizontal snap tier cards.",
      Preview: QtyDiscountMobile,
    },
    {
      id: "qty_discount_app",
      style: "app",
      title: "App pack segments",
      pitch: "Segmented 1/2/3 + flavour chips.",
      Preview: QtyDiscountApp,
    },
  ],
  sticky_atc: [
    {
      id: "sticky_atc_bold",
      style: "bold",
      title: "Bold sticky buy bar",
      pitch: "Thumb + price + lime ATC.",
      Preview: StickyAtcBold,
    },
    {
      id: "sticky_atc_minimal",
      style: "minimal",
      title: "Minimal sticky line",
      pitch: "Hairline white — underline ATC.",
      Preview: StickyAtcMinimal,
    },
    {
      id: "sticky_atc_luxury",
      style: "luxury",
      title: "Luxury floating dock",
      pitch: "Inset gold dock — not full-bleed.",
      Preview: StickyAtcLuxury,
    },
    {
      id: "sticky_atc_mobile",
      style: "mobile",
      title: "Mobile full-bleed ATC",
      pitch: "Edge-to-edge lime CTA.",
      Preview: StickyAtcMobile,
    },
    {
      id: "sticky_atc_app",
      style: "app",
      title: "App dual-action bar",
      pitch: "Heart + primary ATC native bar.",
      Preview: StickyAtcApp,
    },
  ],
};
