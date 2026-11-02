import { cn } from "@/lib/utils";

const motion =
  "transition-[transform,box-shadow,border-color,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]";

const shell = cn(
  "group relative flex h-full flex-col overflow-hidden rounded-[1.35rem]",
  "border border-[#e5e7eb] bg-white",
  "dark:border-[#333338] dark:bg-[#18181b] dark:shadow-[0_12px_32px_rgba(0,0,0,0.35)]",
  motion,
);

/** Default lift + lime border glow (capabilities, problems, modules) */
export const interactiveCard = cn(
  shell,
  "p-6",
  "hover:-translate-y-2 hover:border-[#c4f542]/55 hover:shadow-[0_24px_48px_rgba(17,17,17,0.08)]",
  "dark:hover:border-[rgba(196,245,66,0.35)] dark:hover:shadow-[0_20px_40px_rgba(0,0,0,0.45)]",
);

/** Whole-card links — background shift, no big jump */
export const interactiveCardLink = cn(
  shell,
  "p-6",
  "hover:-translate-y-1 hover:border-[#c4f542]/50 hover:bg-[#f4f5f3]",
  "hover:shadow-[0_16px_36px_rgba(17,17,17,0.06)]",
  "dark:hover:border-[rgba(196,245,66,0.35)] dark:hover:bg-[#1c1c1f]",
);

/** Engine / editorial cards — subtle tilt */
export const interactiveCardTilt = cn(
  shell,
  "p-6",
  "hover:-translate-y-2 hover:-rotate-[0.6deg] hover:border-[#c4f542]/45",
  "hover:shadow-[0_20px_44px_rgba(17,17,17,0.07)]",
);

/** Stat / metric tiles — scale emphasis */
export const interactiveCardStat = cn(
  shell,
  "p-6 text-center",
  "hover:scale-[1.03] hover:-translate-y-1 hover:border-[#c4f542]/50",
  "hover:shadow-[0_18px_40px_rgba(196,245,66,0.18)]",
);

/** Compare / list cards — inset lime ring */
export const interactiveCardInset = cn(
  shell,
  "p-6",
  "hover:-translate-y-1 hover:border-transparent",
  "hover:shadow-[inset_0_0_0_2px_rgba(196,245,66,0.5),0_12px_32px_rgba(17,17,17,0.06)]",
);

/** Factor / detail cards — left accent bar */
export const interactiveCardSlide = cn(
  shell,
  "p-6 pl-7",
  "before:absolute before:bottom-4 before:left-0 before:top-4 before:w-1 before:rounded-full",
  "before:origin-top before:scale-y-0 before:bg-[#c4f542] before:transition-transform before:duration-500",
  "hover:-translate-y-1 hover:border-[#c4f542]/40 group-hover:before:scale-y-100",
  "hover:shadow-[0_16px_36px_rgba(17,17,17,0.06)]",
);

/** Workflow steps on gray canvas */
export const interactiveCardSoft = cn(
  "group relative flex h-full flex-col overflow-hidden rounded-[1.35rem]",
  "border border-[#e5e7eb] bg-[#f4f5f3] p-5",
  "dark:border-[#333338] dark:bg-[#141416] dark:shadow-[0_12px_32px_rgba(0,0,0,0.35)]",
  motion,
  "hover:-translate-y-1 hover:border-[#c4f542]/45 hover:bg-white",
  "hover:shadow-[0_14px_32px_rgba(17,17,17,0.06)]",
  "dark:hover:border-[rgba(196,245,66,0.35)] dark:hover:bg-[#1c1c1f] dark:hover:shadow-[0_16px_36px_rgba(0,0,0,0.45)]",
);

export const cardGlowOrb =
  "pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#c4f542]/0 transition-[background-color,transform] duration-500 group-hover:bg-[#c4f542]/12 group-hover:scale-110";

export const cardAccentLine =
  "relative mt-5 h-0.5 w-0 rounded-full bg-[#c4f542] transition-[width] duration-700 ease-out group-hover:w-full";

export const cardHoverArrow = cn(
  "relative z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border",
  "border-[#d4d4d8] bg-[#ffffff] text-[#3f3f46]",
  "opacity-0 transition-all duration-300",
  "group-hover:opacity-100 group-hover:border-[#c4f542] group-hover:bg-[#c4f542] group-hover:text-[#0a0a0a]",
  "dark:border-[#52525b] dark:bg-[#27272a] dark:text-[#fafafa]",
  "dark:group-hover:border-[#c4f542] dark:group-hover:!bg-[#c4f542] dark:group-hover:!text-[#0a0a0a]",
);

/** Lime icon chip — keeps dark ink readable in light + dark mode */
export const iconChip = cn(
  "icon-chip inline-flex items-center justify-center rounded-2xl bg-[#c4f542] text-[#0a0a0a] ring-1 ring-[#b0e030]/50",
);