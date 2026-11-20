import { APP_NAME } from "@/constants/app";
import { formatAuditNarrative } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const slices = [
  { title: "PageSpeed", sub: "Field & lab speed" },
  { title: "WAVE", sub: "Contrast & structure" },
  { title: "Lighthouse", sub: "DevTools lab pass" },
] as const;

export function CompareLayerDiagram() {
  return (
    <div
      className={cn(
        "home-surface group/diagram relative overflow-hidden rounded-[1.5rem] border border-[#e5e7eb] bg-white p-6 sm:p-8",
        "transition-[border-color,box-shadow] duration-500",
        "hover:border-[rgba(196,245,66,0.35)] hover:shadow-[0_20px_44px_rgba(17,17,17,0.07)]",
        "dark:border-[#333338] dark:bg-[#1c1c1c] dark:hover:border-[rgba(196,245,66,0.28)] dark:hover:shadow-[0_24px_48px_rgba(0,0,0,0.45)]",
      )}
    >
      <p className="text-center text-xs font-semibold uppercase tracking-[0.16em] text-[#6b7280] dark:text-[#a1a1aa]">
        {formatAuditNarrative("How the stack fits")}
      </p>
      <div className="mt-6 grid gap-2 sm:grid-cols-3">
        {slices.map((slice) => (
          <div
            key={slice.title}
            className={cn(
              "rounded-xl border border-dashed border-[#d4d4d8] bg-[#f4f5f3] px-3 py-4 text-center transition-colors duration-300",
              "group-hover/diagram:border-[rgba(196,245,66,0.35)] dark:border-[#3f3f46] dark:bg-[#141416]",
            )}
          >
            <p className="text-sm font-semibold text-[#111111] dark:text-[#fafafa]">{slice.title}</p>
            <p className="mt-1 text-[11px] text-[#6b7280] dark:text-[#a1a1aa]">
              {formatAuditNarrative(slice.sub)}
            </p>
          </div>
        ))}
      </div>
      <div
        className="mx-auto mt-2 h-6 w-px bg-gradient-to-b from-[#c4f542]/60 to-transparent sm:hidden"
        aria-hidden
      />
      <div
        className={cn(
          "mt-3 rounded-xl border border-[rgba(196,245,66,0.55)] bg-[#111111] px-4 py-5 text-center sm:mt-4",
          "shadow-[0_12px_32px_rgba(196,245,66,0.12)] transition-[box-shadow,border-color] duration-500",
          "group-hover/diagram:border-[rgba(196,245,66,0.75)] group-hover/diagram:shadow-[0_16px_40px_rgba(196,245,66,0.18)]",
        )}
      >
        <p className="text-sm font-semibold text-[#c4f542]">{APP_NAME}</p>
        <p className="mt-1 text-[12px] leading-5 text-white/75">
          {formatAuditNarrative("One public URL — search, speed, accessibility, and UI/UX in a ranked report")}
        </p>
      </div>
    </div>
  );
}