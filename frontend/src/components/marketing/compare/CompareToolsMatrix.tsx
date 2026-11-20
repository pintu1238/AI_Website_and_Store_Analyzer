import { APP_NAME } from "@/constants/app";
import { formatAuditNarrative } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const headers = ["Capability", "Lighthouse", "PageSpeed", "WAVE", APP_NAME] as const;

const matrix = [
  ["Multi-pillar audit (search, speed, a11y, UI/UX)", "Partial", "Partial", "Partial", "Yes"],
  ["Core Web Vitals & lab performance", "Strong", "Strong", "—", "Yes"],
  ["WCAG-style accessibility signals", "Yes", "Partial", "Strong", "Yes"],
  ["AI-prioritized fix list", "No", "No", "No", "Yes"],
  ["Public URL — no install required", "No", "Yes", "Extension", "Yes"],
  ["Saved scans & iteration history", "No", "No", "No", "Yes"],
  ["Best for specialists", "Lab tuning", "Field speed", "A11y review", "One ranked report"],
] as const;

export function CompareToolsMatrix() {
  return (
    <div
      id="compare-matrix"
      className={cn(
        "home-surface group/compare scroll-mt-28 overflow-x-auto rounded-3xl border border-[#e5e7eb] bg-white",
        "transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        "hover:-translate-y-1 hover:border-[rgba(196,245,66,0.35)] hover:shadow-[0_24px_56px_rgba(17,17,17,0.08)]",
        "dark:border-[#333338] dark:bg-[#1c1c1c] dark:hover:border-[rgba(196,245,66,0.28)] dark:hover:shadow-[0_24px_56px_rgba(0,0,0,0.5)]",
      )}
    >
      <table className="min-w-[42rem] w-full text-left text-sm">
        <thead className="bg-[#f4f5f3] text-[#111111] transition-colors duration-300 group-hover/compare:bg-[#eef0eb] dark:bg-[#141416] dark:text-[#fafafa] dark:group-hover/compare:bg-[#0f0f0f]">
          <tr>
            {headers.map((label, index) => (
              <th
                key={label}
                className={cn(
                  "px-4 py-4 font-semibold sm:px-5",
                  index === headers.length - 1 && "text-[#3f6212] dark:text-[#c4f542]",
                )}
              >
                {formatAuditNarrative(label)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row) => (
            <tr
              key={row[0]}
              className="group/row border-t border-[#e5e7eb] transition-colors duration-300 hover:bg-[#fafaf9] dark:border-[#333338] dark:hover:bg-[#0a0a0a]"
            >
              {row.map((cell, index) => (
                <td
                  key={`${row[0]}-${index}`}
                  className={cn(
                    "px-4 py-3 transition-[color,box-shadow] duration-300 sm:px-5",
                    index === 0 &&
                      "border-l-[3px] border-transparent font-medium text-[#111111] group-hover/row:border-l-[#c4f542] dark:text-[#fafafa]",
                    index > 0 &&
                      index < row.length - 1 &&
                      "text-[#6b7280] dark:text-[#a1a1aa] group-hover/row:text-[#111111] dark:group-hover/row:text-[#d4d4d8]",
                    index === row.length - 1 &&
                      "font-semibold text-[#111111] group-hover/row:text-[#3f6212] dark:text-[#c4f542] dark:group-hover/row:text-[#d9f99d]",
                  )}
                >
                  {index === 0 ? formatAuditNarrative(cell) : cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}