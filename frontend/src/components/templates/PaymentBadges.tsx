"use client";

import { cn } from "@/lib/utils";

export type PaymentBadgeId =
  | "shop-pay"
  | "apple-pay"
  | "google-pay"
  | "paypal"
  | "visa"
  | "mastercard"
  | "amex"
  | "amazon-pay"
  | "diners"
  | "discover";

/** Extracted from https://y9yn6k-me.myshopify.com (theme payment icons). */
const BADGE_SRC: Record<PaymentBadgeId, string> = {
  "shop-pay": "/images/payments/shopify/shop-pay.svg",
  "apple-pay": "/images/payments/shopify/apple-pay.svg",
  "google-pay": "/images/payments/shopify/google-pay.svg",
  paypal: "/images/payments/shopify/paypal.svg",
  visa: "/images/payments/shopify/visa.svg",
  mastercard: "/images/payments/shopify/mastercard.svg",
  amex: "/images/payments/shopify/american-express.svg",
  "amazon-pay": "/images/payments/shopify/amazon.svg",
  diners: "/images/payments/shopify/diners-club.svg",
  discover: "/images/payments/shopify/discover.svg",
};

const BADGE_ALT: Record<PaymentBadgeId, string> = {
  "shop-pay": "Shop Pay",
  "apple-pay": "Apple Pay",
  "google-pay": "Google Pay",
  paypal: "PayPal",
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  "amazon-pay": "Amazon Pay",
  diners: "Diners Club",
  discover: "Discover",
};

export function PaymentBadge({
  id,
  className,
}: {
  id: PaymentBadgeId;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={BADGE_SRC[id]}
      alt={BADGE_ALT[id]}
      className={cn(
        "h-6 w-auto rounded-[3px] object-contain shadow-sm ring-1 ring-black/5",
        className,
      )}
      width={38}
      height={24}
      loading="lazy"
      decoding="async"
    />
  );
}

export function PaymentBadgeRow({
  ids,
  className,
  badgeClassName,
}: {
  ids: PaymentBadgeId[];
  className?: string;
  badgeClassName?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {ids.map((id) => (
        <PaymentBadge key={id} id={id} className={badgeClassName} />
      ))}
    </div>
  );
}
