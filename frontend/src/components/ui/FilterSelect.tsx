"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { cn } from "@/lib/utils";

export type FilterSelectOption<T extends string> = {
  value: T;
  label: string;
};

type FilterSelectProps<T extends string> = {
  value: T;
  onChange: (value: T) => void;
  options: readonly FilterSelectOption<T>[];
  ariaLabel: string;
  className?: string;
  align?: "left" | "right";
};

let activeFilterClose: (() => void) | null = null;

export function FilterSelect<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  className,
  align = "right",
}: FilterSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const selected = options.find((o) => o.value === value);
  const closeRef = useRef(() => {
    setOpen(false);
  });

  closeRef.current = () => {
    setOpen(false);
    if (activeFilterClose === closeRef.current) activeFilterClose = null;
  };

  function dismiss() {
    closeRef.current();
  }

  useEffect(() => {
    if (!open) return;

    const onDocPointer = (event: PointerEvent) => {
      const root = rootRef.current;
      if (root && !root.contains(event.target as Node)) {
        dismiss();
      }
    };

    const onEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };

    const timer = window.setTimeout(() => {
      document.addEventListener("pointerdown", onDocPointer);
    }, 0);

    document.addEventListener("keydown", onEsc);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("pointerdown", onDocPointer);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  function handleTriggerClick(event: React.MouseEvent) {
    event.stopPropagation();
    setOpen((wasOpen) => {
      if (wasOpen) {
        if (activeFilterClose === closeRef.current) activeFilterClose = null;
        return false;
      }
      if (activeFilterClose && activeFilterClose !== closeRef.current) {
        activeFilterClose();
      }
      activeFilterClose = closeRef.current;
      return true;
    });
  }

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? listId : undefined}
        onClick={handleTriggerClick}
        className={cn(
          "inline-flex h-11 w-full min-w-[10.5rem] cursor-pointer items-center justify-between gap-2 rounded-xl border border-[#e5e7eb] bg-white pl-3.5 pr-2.5 text-sm font-medium text-[#111111]",
          "transition-[border-color,box-shadow,background-color] duration-200 ease-out",
          "hover:border-[#111111]/12 hover:bg-[#fafaf9]",
          open &&
            "border-[#c4f542]/55 bg-white shadow-[0_0_0_3px_rgba(196,245,66,0.22)]",
        )}
      >
        <span className="truncate">{selected?.label ?? value}</span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-[#6b7280] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            open && "rotate-180 text-[#111111]",
          )}
          {...lucideDefaults}
        />
      </button>

      {open ? (
        <div
          className={cn(
            "filter-select-panel filter-select-panel--open absolute z-50 mt-2 min-w-[12.5rem] rounded-xl border border-[#e5e7eb] bg-white py-1.5 shadow-[0_22px_48px_rgba(17,17,17,0.12)]",
            align === "right" ? "right-0 origin-top-right" : "left-0 origin-top-left",
          )}
        >
          <ul id={listId} role="listbox" aria-label={ariaLabel} className="m-0 list-none p-0">
            {options.map((opt, index) => {
              const active = opt.value === value;
              return (
                <li
                  key={opt.value}
                  role="presentation"
                  className="filter-select-option"
                  style={{ animationDelay: `${index * 35}ms` }}
                >
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-sm transition-[background-color,color,padding] duration-150",
                      active
                        ? "bg-[#eef6c4] font-semibold text-[#111111]"
                        : "text-[#6b7280] hover:bg-[#f4f5f3] hover:pl-4 hover:text-[#111111]",
                    )}
                    onClick={() => {
                      onChange(opt.value);
                      dismiss();
                    }}
                  >
                    <span>{opt.label}</span>
                    {active && (
                      <Check className="h-4 w-4 shrink-0 text-[#111111]" {...lucideDefaults} />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}