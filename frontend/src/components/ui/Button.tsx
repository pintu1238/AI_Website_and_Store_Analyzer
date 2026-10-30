import Link from "next/link";

import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

function buttonLabel(children: React.ReactNode): React.ReactNode {
  return typeof children === "string" ? toHeadingCase(children) : children;
}

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

const variantClass: Record<ButtonVariant, string> = {
  primary:
    "rounded-full bg-[var(--brand)] text-[var(--on-brand)] hover:bg-[var(--brand-hover)]",
  secondary:
    "rounded-full border border-[#e5e7eb] bg-white text-[#111111] hover:bg-[#f4f5f3]",
  ghost: "rounded-full text-[#111111] hover:bg-[#f4f5f3]",
};

const sizeClass: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
};

type ButtonBaseProps = {
  children: React.ReactNode;
  className?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
};

type ButtonAsButton = ButtonBaseProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

type ButtonAsLink = ButtonBaseProps & {
  href: string;
} & Omit<React.ComponentProps<typeof Link>, "href" | "className">;

export function Button(props: ButtonAsButton | ButtonAsLink) {
  const {
    children,
    className,
    variant = "primary",
    size = "md",
    disabled,
  } = props;

  const classes = cn(
    "inline-flex cursor-pointer items-center justify-center font-medium transition disabled:cursor-not-allowed disabled:opacity-60",
    variantClass[variant],
    sizeClass[size],
    className,
  );

  if ("href" in props && props.href) {
    const {
      href,
      children: _children,
      className: _className,
      variant: _variant,
      size: _size,
      disabled: _disabled,
      ...linkProps
    } = props;
    return (
      <Link href={href} className={classes} {...linkProps}>
        {buttonLabel(children)}
      </Link>
    );
  }

  const buttonProps = props as ButtonAsButton;
  return (
    <button
      type={buttonProps.type ?? "button"}
      className={classes}
      disabled={disabled}
      onClick={buttonProps.onClick}
    >
      {buttonLabel(children)}
    </button>
  );
}