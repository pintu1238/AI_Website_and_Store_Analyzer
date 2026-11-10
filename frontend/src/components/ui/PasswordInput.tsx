"use client";

import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

type PasswordInputProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type"
> & {
  label?: string;
};

export function PasswordInput({
  label = "Password",
  className,
  id,
  ...props
}: PasswordInputProps) {
  const generatedId = useId();
  const inputId = id ?? props.name ?? generatedId;
  const [visible, setVisible] = useState(false);

  return (
    <div className="block space-y-1.5">
      {label ? (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[#111111] dark:text-[#f4f4f5]"
        >
          {toHeadingCase(label)}
        </label>
      ) : null}
      <div className="relative">
        <input
          id={inputId}
          type={visible ? "text" : "password"}
          className={cn(
            "h-12 w-full rounded-[2px] border border-[#e5e7eb] bg-white py-0 pl-4 pr-11 text-sm text-[#111111] outline-none transition",
            "placeholder:text-[#6b7280] focus:border-[#c4f542] focus:ring-4 focus:ring-[rgba(196,245,66,0.28)]",
            "dark:border-[#3f3f46] dark:bg-[#141414] dark:text-[#fafafa] dark:placeholder:text-[#a1a1aa]",
            "dark:focus:border-[#c4f542] dark:focus:ring-[rgba(196,245,66,0.2)]",
            className,
          )}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className={cn(
            "absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center text-[#6b7280] transition-colors",
            "hover:text-[#111111] focus-visible:outline-none focus-visible:text-[#111111]",
            "dark:text-[#a1a1aa] dark:hover:text-[#fafafa] dark:focus-visible:text-[#fafafa]",
          )}
        >
          {visible ? (
            <EyeOff className="h-4 w-4" {...lucideDefaults} />
          ) : (
            <Eye className="h-4 w-4" {...lucideDefaults} />
          )}
        </button>
      </div>
    </div>
  );
}
