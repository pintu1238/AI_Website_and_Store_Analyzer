import type { ExampleTemplate } from "./types";

import {
  CartLayoutApp,
  CartLayoutBold,
  CartLayoutLuxury,
  CartLayoutMinimal,
  CartLayoutMobile,
} from "@/components/templates/cart/cartLayout";
import {
  ExpressPayApp,
  ExpressPayBold,
  ExpressPayLuxury,
  ExpressPayMinimal,
  ExpressPayMobile,
} from "@/components/templates/cart/expressPay";
import {
  FooterFaqApp,
  FooterFaqBold,
  FooterFaqLuxury,
  FooterFaqMinimal,
  FooterFaqMobile,
} from "@/components/templates/cart/footerFaq";
import {
  RelatedProductsApp,
  RelatedProductsBold,
  RelatedProductsLuxury,
  RelatedProductsMinimal,
  RelatedProductsMobile,
} from "@/components/templates/cart/relatedProducts";
import {
  WishlistApp,
  WishlistBold,
  WishlistLuxury,
  WishlistMinimal,
  WishlistMobile,
} from "@/components/templates/cart/wishlist";

function five(
  code: string,
  styles: Record<
    "bold" | "minimal" | "luxury" | "mobile" | "app",
    ExampleTemplate["Preview"]
  >,
  titles: Record<string, string>,
  pitches: Record<string, string>,
): ExampleTemplate[] {
  return (["bold", "minimal", "luxury", "mobile", "app"] as const).map(
    (style) => ({
      id: `${code}_${style}`,
      style,
      title: titles[style],
      pitch: pitches[style],
      Preview: styles[style],
    }),
  );
}

export const CART_TEMPLATES: Record<string, ExampleTemplate[]> = {
  cart_layout: five(
    "cart_layout",
    {
      bold: CartLayoutBold,
      minimal: CartLayoutMinimal,
      luxury: CartLayoutLuxury,
      mobile: CartLayoutMobile,
      app: CartLayoutApp,
    },
    {
      bold: "Dark slide-over cart",
      minimal: "Airy page cart",
      luxury: "Thermal receipt bag",
      mobile: "Bottom sheet cart",
      app: "Native cart card",
    },
    {
      bold: "Drawer + lime footer rail.",
      minimal: "Light list + outline CTA.",
      luxury: "Receipt-style slip.",
      mobile: "Sheet + qty steppers.",
      app: "Card + pill qty.",
    },
  ),
  footer_faq: five(
    "footer_faq",
    {
      bold: FooterFaqBold,
      minimal: FooterFaqMinimal,
      luxury: FooterFaqLuxury,
      mobile: FooterFaqMobile,
      app: FooterFaqApp,
    },
    {
      bold: "Bold site FAQ band",
      minimal: "Minimal footer FAQ",
      luxury: "Luxury FAQ above footer",
      mobile: "Mobile FAQ before footer",
      app: "App FAQ sheet",
    },
    {
      bold: "Dark FAQ band above footer.",
      minimal: "Hairline accordion above footer.",
      luxury: "Serif help band.",
      mobile: "Tappable FAQ cards.",
      app: "Card stack above footer strip.",
    },
  ),
  related_products: five(
    "related_products",
    {
      bold: RelatedProductsBold,
      minimal: RelatedProductsMinimal,
      luxury: RelatedProductsLuxury,
      mobile: RelatedProductsMobile,
      app: RelatedProductsApp,
    },
    {
      bold: "Complete the stack",
      minimal: "Quiet also-like row",
      luxury: "Curated 3-look edit",
      mobile: "Snap related rail",
      app: "2-col Add chips",
    },
    {
      bold: "Dark carousel upsell.",
      minimal: "Divided quiet product row.",
      luxury: "Editorial 3-look mosaic.",
      mobile: "Horizontal snap rail.",
      app: "Grid + Add chips.",
    },
  ),
  wishlist: five(
    "wishlist",
    {
      bold: WishlistBold,
      minimal: WishlistMinimal,
      luxury: WishlistLuxury,
      mobile: WishlistMobile,
      app: WishlistApp,
    },
    {
      bold: "Dark buy box + toast",
      minimal: "Text Save link",
      luxury: "Gold bookmark ribbon",
      mobile: "Heart on image",
      app: "Save-to-list sheet",
    },
    {
      bold: "Heart + lime saved toast.",
      minimal: "Quiet text Save.",
      luxury: "Bookmark ribbon.",
      mobile: "Heart over hero.",
      app: "Bottom sheet lists.",
    },
  ),
  express_pay: five(
    "express_pay",
    {
      bold: ExpressPayBold,
      minimal: ExpressPayMinimal,
      luxury: ExpressPayLuxury,
      mobile: ExpressPayMobile,
      app: ExpressPayApp,
    },
    {
      bold: "Stacked wallet CTAs",
      minimal: "Tiny logos under CTA",
      luxury: "Gold Express band",
      mobile: "Sticky pay sheet",
      app: "Apple/Google hero",
    },
    {
      bold: "Full-width wallet stack.",
      minimal: "CTA first, logos below.",
      luxury: "Gold express band.",
      mobile: "Sticky pay sheet.",
      app: "Wallet hero + chips.",
    },
  ),
};
