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
    "rounded-[2px] bg-[var(--brand)] text-[var(--on-brand)] shadow-[0_8px_18px_rgba(196,245,66,0.32)] hover:-translate-y-0.5 hover:bg-[var(--brand-hover)] hover:shadow-[0_14px_28px_rgba(196,245,66,0.5)] active:translate-y-0 dark:shadow-[0_4px_14px_rgba(0,0,0,0.45)] dark:hover:shadow-[0_6px_18px_rgba(0,0,0,0.5)]",
  secondary:
    "rounded-[2px] border border-[#e5e7eb] bg-white text-[#111111] hover:-translate-y-0.5 hover:border-[#c4f542] hover:bg-[#f7fcec] hover:shadow-[0_10px_24px_rgba(17,17,17,0.06)] active:translate-y-0 dark:border-[#2a2a2a] dark:bg-[#171717] dark:text-[#f4f4f5] dark:hover:border-[#c4f542]/50 dark:hover:bg-[#1f1f1f] dark:hover:shadow-[0_6px_18px_rgba(0,0,0,0.4)]",
  ghost:
    "rounded-[2px] text-[#111111] hover:-translate-y-0.5 hover:bg-[#f4f5f3] active:translate-y-0 dark:text-[#f4f4f5] dark:hover:bg-[#1f1f1f]",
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
    "inline-flex cursor-pointer items-center justify-center font-medium transition-[transform,box-shadow,background-color,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0",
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