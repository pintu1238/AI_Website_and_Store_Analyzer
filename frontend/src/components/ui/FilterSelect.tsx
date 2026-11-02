"use client";

import { Check, ChevronDown } from "lucide-react";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { lucideDefaults } from "@/components/icons/lucideDefaults";
import { toHeadingCase } from "@/lib/headingCase";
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

let openFilterId: string | null = null;
let openFilterDismiss: (() => void) | null = null;

export function FilterSelect<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  className,
  align = "right",
}: FilterSelectProps<T>) {
  const instanceId = useId();
  const [open, setOpen] = useState(false);
  const [menuReady, setMenuReady] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const justOpenedRef = useRef(false);
  const listId = useId();
  const [panelStyle, setPanelStyle] = useState<{
    top: number;
    left: number;
    minWidth: number;
    transformOrigin: string;
  } | null>(null);
  const selected = options.find((o) => o.value === value);

  const dismiss = useCallback(() => {
    setOpen(false);
    setMenuReady(false);
    setPanelStyle(null);
    if (openFilterId === instanceId) {
      openFilterId = null;
      openFilterDismiss = null;
    }
  }, [instanceId]);

  const updatePanelPosition = useCallback(() => {
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const gap = 8;
    const minWidth = Math.max(200, rect.width);
    const panelHeight = panel?.offsetHeight ?? options.length * 44 + 16;
    const spaceBelow = window.innerHeight - rect.bottom - gap;
    const spaceAbove = rect.top - gap;
    const openUp = spaceBelow < panelHeight && spaceAbove > spaceBelow;

    const top = openUp ? rect.top - gap - panelHeight : rect.bottom + gap;
    const left =
      align === "right"
        ? Math.min(Math.max(8, rect.right - minWidth), window.innerWidth - minWidth - 8)
        : Math.min(Math.max(8, rect.left), window.innerWidth - minWidth - 8);

    setPanelStyle({
      top,
      left,
      minWidth,
      transformOrigin: openUp ? "bottom" : "top",
    });
  }, [align, options.length]);

  useEffect(() => {
    if (!open) return;

    const onDocPointer = (event: PointerEvent) => {
      if (justOpenedRef.current) return;
      const target = event.target as Node;
      const root = rootRef.current;
      const panel = panelRef.current;
      if (root?.contains(target) || panel?.contains(target)) return;
      dismiss();
    };

    const onEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };

    document.addEventListener("pointerdown", onDocPointer, true);
    document.addEventListener("keydown", onEsc);

    return () => {
      document.removeEventListener("pointerdown", onDocPointer, true);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open, dismiss]);

  useLayoutEffect(() => {
    if (!open) return;
    updatePanelPosition();
    const frame = window.requestAnimationFrame(() => {
      updatePanelPosition();
      setMenuReady(true);
      justOpenedRef.current = false;
    });

    const onViewportChange = () => updatePanelPosition();
    window.addEventListener("resize", onViewportChange);
    window.addEventListener("scroll", onViewportChange, true);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("scroll", onViewportChange, true);
    };
  }, [open, updatePanelPosition, options.length, value]);

  useEffect(() => {
    return () => {
      if (openFilterId === instanceId) {
        openFilterId = null;
        openFilterDismiss = null;
      }
    };
  }, [instanceId]);

  function handleTriggerClick(event: React.MouseEvent) {
    event.stopPropagation();
    event.preventDefault();

    if (open) {
      dismiss();
      return;
    }

    if (openFilterDismiss && openFilterId !== instanceId) {
      openFilterDismiss();
    }

    justOpenedRef.current = true;
    openFilterId = instanceId;
    openFilterDismiss = dismiss;
    setOpen(true);
  }

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={toHeadingCase(ariaLabel)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? listId : undefined}
        onClick={handleTriggerClick}
        className={cn(
          "inline-flex h-11 w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-[10px] border border-[#e5e7eb] bg-white pl-3.5 pr-2.5 text-sm font-medium text-[#111111] sm:min-w-[10.5rem]",
          "transition-[border-color,box-shadow,background-color] duration-200 ease-out",
          "hover:border-[#111111]/12 hover:bg-[#fafaf9]",
          open &&
            "border-[#c4f542]/55 bg-white shadow-[0_0_0_3px_rgba(196,245,66,0.22)]",
        )}
      >
        <span className="truncate">
          {selected ? toHeadingCase(selected.label) : value}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-[#6b7280] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            open && "rotate-180 text-[#111111]",
          )}
          {...lucideDefaults}
        />
      </button>

      {open && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={panelRef}
              style={
                panelStyle
                  ? {
                      position: "fixed",
                      top: panelStyle.top,
                      left: panelStyle.left,
                      minWidth: panelStyle.minWidth,
                      transformOrigin: panelStyle.transformOrigin,
                      zIndex: 80,
                    }
                  : {
                      position: "fixed",
                      top: -9999,
                      left: 0,
                      visibility: "hidden",
                      zIndex: 80,
                    }
              }
              className={cn(
                "filter-select-panel max-h-[min(20rem,calc(100vh-2rem))] overflow-y-auto rounded-[10px] border border-[#e5e7eb] bg-white py-1.5 shadow-[0_22px_48px_rgba(17,17,17,0.14)]",
                menuReady && "filter-select-panel--open",
              )}
            >
              <ul
                id={listId}
                role="listbox"
                aria-label={toHeadingCase(ariaLabel)}
                className="m-0 list-none p-0"
              >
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
                        <span>{toHeadingCase(opt.label)}</span>
                        {active && (
                          <Check className="h-4 w-4 shrink-0 text-[#111111]" {...lucideDefaults} />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}