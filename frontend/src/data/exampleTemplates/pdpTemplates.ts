import type { ExampleTemplate } from "./types";

import {
  BenefitBulletsApp,
  BenefitBulletsBold,
  BenefitBulletsLuxury,
  BenefitBulletsMinimal,
  BenefitBulletsMobile,
} from "@/components/templates/pdp/benefitBullets";
import {
  ColorSizeApp,
  ColorSizeBold,
  ColorSizeLuxury,
  ColorSizeMinimal,
  ColorSizeMobile,
} from "@/components/templates/pdp/colorSize";
import {
  ComparisonApp,
  ComparisonBold,
  ComparisonLuxury,
  ComparisonMinimal,
  ComparisonMobile,
} from "@/components/templates/pdp/comparison";
import {
  HowToUseApp,
  HowToUseBold,
  HowToUseLuxury,
  HowToUseMinimal,
  HowToUseMobile,
} from "@/components/templates/pdp/howToUse";
import {
  PdpBasicsApp,
  PdpBasicsBold,
  PdpBasicsLuxury,
  PdpBasicsMinimal,
  PdpBasicsMobile,
} from "@/components/templates/pdp/pdpBasics";
import {
  ProductFaqApp,
  ProductFaqBold,
  ProductFaqLuxury,
  ProductFaqMinimal,
  ProductFaqMobile,
} from "@/components/templates/pdp/productFaq";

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

export const PDP_TEMPLATES: Record<string, ExampleTemplate[]> = {
  pdp_basics: five(
    "pdp_basics",
    {
      bold: PdpBasicsBold,
      minimal: PdpBasicsMinimal,
      luxury: PdpBasicsLuxury,
      mobile: PdpBasicsMobile,
      app: PdpBasicsApp,
    },
    {
      bold: "Dark conversion buy box",
      minimal: "Quiet price-first box",
      luxury: "Editorial product story",
      mobile: "Phone dual sticky CTAs",
      app: "Native product sheet",
    },
    {
      bold: "Flash deal + stock pulse + lime ATC.",
      minimal: "Light hierarchy — underline bag.",
      luxury: "Serif story + RESERVE.",
      mobile: "Stacked hero + dual CTAs.",
      app: "Drag-handle sheet + stats.",
    },
  ),
  product_faq: five(
    "product_faq",
    {
      bold: ProductFaqBold,
      minimal: ProductFaqMinimal,
      luxury: ProductFaqLuxury,
      mobile: ProductFaqMobile,
      app: ProductFaqApp,
    },
    {
      bold: "Bold PDP FAQ accordion",
      minimal: "Minimal FAQ list",
      luxury: "Luxury FAQ",
      mobile: "Mobile FAQ chips",
      app: "App FAQ card",
    },
    {
      bold: "Dark accordion — product/ship/returns.",
      minimal: "Hairline open/close rows.",
      luxury: "Serif Q&A block.",
      mobile: "Tappable FAQ cards.",
      app: "Card stack with open state.",
    },
  ),
  benefit_bullets: five(
    "benefit_bullets",
    {
      bold: BenefitBulletsBold,
      minimal: BenefitBulletsMinimal,
      luxury: BenefitBulletsLuxury,
      mobile: BenefitBulletsMobile,
      app: BenefitBulletsApp,
    },
    {
      bold: "Icon benefit panel",
      minimal: "Em-dash text list",
      luxury: "Serif promise columns",
      mobile: "Stacked benefit cards",
      app: "Chip rail + bullets",
    },
    {
      bold: "Lime icon rows beside buy box.",
      minimal: "Plain text list — no icons.",
      luxury: "Three promise columns.",
      mobile: "Individual rounded cards.",
      app: "Feature chips + compact list.",
    },
  ),
  color_size: five(
    "color_size",
    {
      bold: ColorSizeBold,
      minimal: ColorSizeMinimal,
      luxury: ColorSizeLuxury,
      mobile: ColorSizeMobile,
      app: ColorSizeApp,
    },
    {
      bold: "Large swatch + size pills",
      minimal: "Dots + underline size",
      luxury: "Named gold finishes",
      mobile: "Bottom-sheet pickers",
      app: "Segmented size + chips",
    },
    {
      bold: "Big swatches + filled size pills.",
      minimal: "2px dots + underline size.",
      luxury: "Named finishes + SELECTED.",
      mobile: "Dimmed hero + sheet.",
      app: "iOS segment + lime chips.",
    },
  ),
  comparison: five(
    "comparison",
    {
      bold: ComparisonBold,
      minimal: ComparisonMinimal,
      luxury: ComparisonLuxury,
      mobile: ComparisonMobile,
      app: ComparisonApp,
    },
    {
      bold: "Bold comparison table",
      minimal: "Minimal compare list",
      luxury: "Luxury difference sheet",
      mobile: "Mobile stacked compare",
      app: "App vs cards",
    },
    {
      bold: "Ours vs typical table.",
      minimal: "Two-column text compare.",
      luxury: "Editorial difference sheet.",
      mobile: "One card per feature.",
      app: "Ours / Typical split cards.",
    },
  ),
  how_to_use: five(
    "how_to_use",
    {
      bold: HowToUseBold,
      minimal: HowToUseMinimal,
      luxury: HowToUseLuxury,
      mobile: HowToUseMobile,
      app: HowToUseApp,
    },
    {
      bold: "Bold how-to steps",
      minimal: "Minimal numbered steps",
      luxury: "Luxury ritual steps",
      mobile: "Mobile 2×2 steps",
      app: "App step timeline",
    },
    {
      bold: "Illustrated 4-step grid.",
      minimal: "Text-first numbered list.",
      luxury: "Ritual serif steps.",
      mobile: "Four steps in a phone grid.",
      app: "Vertical lime timeline.",
    },
  ),
};
