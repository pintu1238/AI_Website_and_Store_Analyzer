import { formatAuditNarrative } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

const comparison = [
  ["Search, performance, accessibility & UI/UX in one scan", "Yes", "No", "Partial"],
  ["AI-powered prioritized recommendations", "Yes", "No", "No"],
  ["Automated multi-pillar analysis", "Yes", "No", "Partial"],
  ["Core Web Vitals analysis", "Yes", "Partial", "Partial"],
  ["WCAG accessibility checks", "Yes", "Partial", "No"],
  ["No technical expertise required", "Yes", "No", "Yes"],
  ["Actionable fix instructions", "Yes", "No", "Partial"],
  ["Free to start", "Yes", "Yes", "Partial"],
] as const;

const headers = ["Feature", "Analyzer", "Manual audit", "Basic tools"] as const;

export function HomeComparisonTable() {
  return (
    <div
      className={cn(
        "home-surface group/compare mt-10 overflow-x-auto rounded-3xl border border-[#e5e7eb] bg-white",
        "transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        "hover:-translate-y-1 hover:border-[#d4d8cc] hover:shadow-[0_24px_56px_rgba(17,17,17,0.08)]",
        "dark:border-[#333338] dark:hover:border-[rgba(196,245,66,0.28)] dark:hover:shadow-[0_24px_56px_rgba(0,0,0,0.5)]",
      )}
    >
      <table className="min-w-full text-left text-sm">
        <thead className="bg-[#f4f5f3] text-[#111111] transition-colors duration-300 group-hover/compare:bg-[#eef0eb] dark:bg-[#1c1c1f] dark:text-[#fafafa] dark:group-hover/compare:bg-[#141416]">
          <tr>
            {headers.map((label) => (
              <th key={label} className="px-5 py-4 font-semibold">
                {formatAuditNarrative(label)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {comparison.map((row) => (
            <tr
              key={row[0]}
              className="group/row border-t border-[#e5e7eb] transition-colors duration-300 hover:bg-white dark:border-[#333338] dark:hover:bg-[#0a0a0a]"
            >
              {row.map((cell, index) => (
                <td
                  key={`${row[0]}-${index}`}
                  className={cn(
                    "px-5 py-3 transition-[color,box-shadow,border-color] duration-300",
                    index === 0 &&
                      "border-l-[3px] border-transparent font-medium text-[#111111] group-hover/row:border-l-[#c4f542] dark:text-[#fafafa]",
                    index === 1 &&
                      "font-semibold text-[#111111] group-hover/row:text-[#3f6212] dark:text-[#fafafa] dark:group-hover/row:text-[#c4f542]",
                    index > 1 && "text-[#6b7280] dark:text-[#a1a1aa] group-hover/row:text-[#111111] dark:group-hover/row:text-[#d4d4d8]",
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