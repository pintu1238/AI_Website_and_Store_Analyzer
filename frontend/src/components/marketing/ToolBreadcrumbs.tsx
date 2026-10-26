import Link from "next/link";

import { ROUTES } from "@/constants/routes";

export function ToolBreadcrumbs({ current }: { current: string }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-[#687064]">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link href={ROUTES.home} className="hover:text-[#1b2118]">
            Home
          </Link>
        </li>
        <li aria-hidden className="text-[#687064]/70">
          /
        </li>
        <li>
          <Link href={ROUTES.tools} className="hover:text-[#1b2118]">
            Tools
          </Link>
        </li>
        <li aria-hidden className="text-[#687064]/70">
          /
        </li>
        <li className="font-medium text-[#1b2118]">{current}</li>
      </ol>
    </nav>
  );
}