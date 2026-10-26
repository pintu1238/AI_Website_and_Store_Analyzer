import Image from "next/image";
import Link from "next/link";

import { APP_NAME } from "@/constants/app";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

export const BRAND_LOGO_PATH = "/images/ai-analyzer-logo.png";

/** Intrinsic size after trim (see `public/images/ai-analyzer-logo.png`). */
const LOGO_WIDTH = 946;
const LOGO_HEIGHT = 265;

type BrandLogoProps = {
  href?: string;
  /** @deprecated Use `size` instead. */
  compact?: boolean;
  inverted?: boolean;
  tagline?: boolean;
  size?: "header" | "footer" | "compact";
};

export function BrandLogo({
  href = ROUTES.home,
  compact = false,
  size,
}: BrandLogoProps) {
  const resolved = size ?? (compact ? "compact" : "header");

  const heightClass = {
    header: "h-[36px] w-auto sm:h-[42px]",
    footer: "h-[46px] w-auto sm:h-[52px]",
    compact: "h-[30px] w-auto sm:h-[34px]",
  }[resolved];

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex shrink-0 items-center transition-opacity hover:opacity-90",
        resolved === "footer" ? "max-w-[min(100%,22rem)]" : "max-w-[min(100%,18rem)]",
      )}
    >
      <Image
        src={BRAND_LOGO_PATH}
        alt={APP_NAME}
        width={LOGO_WIDTH}
        height={LOGO_HEIGHT}
        priority={resolved !== "footer"}
        className={cn(heightClass, "object-contain object-left")}
      />
      <span className="sr-only">{APP_NAME}</span>
    </Link>
  );
}