import type { ExampleTemplate } from "./types";

import {
  BrandMarqueeApp,
  BrandMarqueeBold,
  BrandMarqueeLuxury,
  BrandMarqueeMinimal,
  BrandMarqueeMobile,
} from "@/components/templates/trust/brandMarquee";
import {
  PaymentLogosApp,
  PaymentLogosBold,
  PaymentLogosLuxury,
  PaymentLogosMinimal,
  PaymentLogosMobile,
} from "@/components/templates/trust/paymentLogos";
import {
  PhotoReviewsApp,
  PhotoReviewsBold,
  PhotoReviewsLuxury,
  PhotoReviewsMinimal,
  PhotoReviewsMobile,
} from "@/components/templates/trust/photoReviews";
import {
  RatingAboveTitleApp,
  RatingAboveTitleBold,
  RatingAboveTitleLuxury,
  RatingAboveTitleMinimal,
  RatingAboveTitleMobile,
} from "@/components/templates/trust/ratingAboveTitle";
import {
  ReviewVideosApp,
  ReviewVideosBold,
  ReviewVideosLuxury,
  ReviewVideosMinimal,
  ReviewVideosMobile,
} from "@/components/templates/trust/reviewVideos";
import {
  ReviewsSectionApp,
  ReviewsSectionBold,
  ReviewsSectionLuxury,
  ReviewsSectionMinimal,
  ReviewsSectionMobile,
} from "@/components/templates/trust/reviewsSection";
import {
  TrustBenefitsApp,
  TrustBenefitsBold,
  TrustBenefitsLuxury,
  TrustBenefitsMinimal,
  TrustBenefitsMobile,
} from "@/components/templates/trust/trustBenefits";

function five(
  code: string,
  styles: {
    bold: ExampleTemplate["Preview"];
    minimal: ExampleTemplate["Preview"];
    luxury: ExampleTemplate["Preview"];
    mobile: ExampleTemplate["Preview"];
    app: ExampleTemplate["Preview"];
  },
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

export const TRUST_TEMPLATES: Record<string, ExampleTemplate[]> = {
  review_videos: five(
    "review_videos",
    {
      bold: ReviewVideosBold,
      minimal: ReviewVideosMinimal,
      luxury: ReviewVideosLuxury,
      mobile: ReviewVideosMobile,
      app: ReviewVideosApp,
    },
    {
      bold: "Watch & shop block",
      minimal: "Minimal UGC strip",
      luxury: "Luxury film stills",
      mobile: "Mobile story trio",
      app: "App story reels",
    },
    {
      bold: "Watch & Shop hero + CTA under reels.",
      minimal: "Buy-box side strip — 3 quiet clips.",
      luxury: "Dark editorial film stills.",
      mobile: "Edge-to-edge story trio.",
      app: "Rounded reels + lime play chips.",
    },
  ),
  payment_logos: five(
    "payment_logos",
    {
      bold: PaymentLogosBold,
      minimal: PaymentLogosMinimal,
      luxury: PaymentLogosLuxury,
      mobile: PaymentLogosMobile,
      app: PaymentLogosApp,
    },
    {
      bold: "Safe checkout card",
      minimal: "Hairline logo row",
      luxury: "Gold payment plaque",
      mobile: "Phone ATC trust strip",
      app: "Express wallet chips",
    },
    {
      bold: "Guaranteed Safe Checkout + logo grid.",
      minimal: "Quiet logos between hairlines.",
      luxury: "Gold-framed trusted payments.",
      mobile: "Sticky ATC + compact trust.",
      app: "Shop Pay + stacked wallets.",
    },
  ),
  reviews_section: five(
    "reviews_section",
    {
      bold: ReviewsSectionBold,
      minimal: ReviewsSectionMinimal,
      luxury: ReviewsSectionLuxury,
      mobile: ReviewsSectionMobile,
      app: ReviewsSectionApp,
    },
    {
      bold: "Bold reviews block",
      minimal: "Minimal reviews list",
      luxury: "Luxury testimonials",
      mobile: "Mobile reviews sheet",
      app: "App rating card",
    },
    {
      bold: "Score + breakdown + verified quote.",
      minimal: "Light list with two quotes.",
      luxury: "Sparse serif testimonial.",
      mobile: "Score bar + two stacked quotes.",
      app: "Card with verified chips.",
    },
  ),
  photo_reviews: five(
    "photo_reviews",
    {
      bold: PhotoReviewsBold,
      minimal: PhotoReviewsMinimal,
      luxury: PhotoReviewsLuxury,
      mobile: PhotoReviewsMobile,
      app: PhotoReviewsApp,
    },
    {
      bold: "Masonry UGC wall",
      minimal: "Text + thumb list",
      luxury: "Editorial filmstrip",
      mobile: "Swipe photo cards",
      app: "Photo sheet grid",
    },
    {
      bold: "Dark 2×2 photo wall + lime pins.",
      minimal: "Quote list + photo thumbs.",
      luxury: "Gold filmstrip portraits.",
      mobile: "Snap swipe cards + dots.",
      app: "Filter chips + 2×2 grid.",
    },
  ),
  rating_above_title: five(
    "rating_above_title",
    {
      bold: RatingAboveTitleBold,
      minimal: RatingAboveTitleMinimal,
      luxury: RatingAboveTitleLuxury,
      mobile: RatingAboveTitleMobile,
      app: RatingAboveTitleApp,
    },
    {
      bold: "Lime rating band",
      minimal: "Micro stars above title",
      luxury: "Serif rating masthead",
      mobile: "Phone stacked buy box",
      app: "Native rating pill",
    },
    {
      bold: "Dark column — lime band then title.",
      minimal: "Tiny stars above name.",
      luxury: "Centered editorial rating.",
      mobile: "Full phone buy box + sticky.",
      app: "Nav + rating pill + chips.",
    },
  ),
  brand_marquee: five(
    "brand_marquee",
    {
      bold: BrandMarqueeBold,
      minimal: BrandMarqueeMinimal,
      luxury: BrandMarqueeLuxury,
      mobile: BrandMarqueeMobile,
      app: BrandMarqueeApp,
    },
    {
      bold: "Shop by brand (deep)",
      minimal: "Minimal logo row",
      luxury: "Luxury as-seen-in",
      mobile: "Mobile brand rail",
      app: "App partner chips",
    },
    {
      bold: "Deep page + moving brand cards.",
      minimal: "Grayscale logos only — no header.",
      luxury: "Press names — not shop-by-brand.",
      mobile: "Swipeable phone brand rail.",
      app: "Dark partner name chips.",
    },
  ),
  trust_benefits: five(
    "trust_benefits",
    {
      bold: TrustBenefitsBold,
      minimal: TrustBenefitsMinimal,
      luxury: TrustBenefitsLuxury,
      mobile: TrustBenefitsMobile,
      app: TrustBenefitsApp,
    },
    {
      bold: "Bold trust row",
      minimal: "Minimal icon row",
      luxury: "Luxury promise line",
      mobile: "Mobile 2×2 trust",
      app: "App trust chips",
    },
    {
      bold: "Four benefit cards under hero.",
      minimal: "Short label strip.",
      luxury: "Serif promises with gold rules.",
      mobile: "2×2 grid under ATC.",
      app: "Lime trust chips.",
    },
  ),
};
