"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, type ReactNode } from "react";

import { AdminShell } from "@/components/admin/AdminShell";
import { AppShell } from "@/components/layout/AppShell";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";

const CUSTOMER_REPORT = /^\/audits\/[^/]+(\/pages|\/categories\/[^/]+)?$/;
const CUSTOMER_VIEW_STORE = /^\/view-store\/[^/]+$/;

const ReportChromeContext = createContext({ admin: false });

export function ReportChromeProvider({
  admin = false,
  children,
}: {
  admin?: boolean;
  children: ReactNode;
}) {
  return (
    <ReportChromeContext.Provider value={{ admin }}>
      {children}
    </ReportChromeContext.Provider>
  );
}

/** Admin opened a customer report / view-store URL. Keep them in admin chrome. */
export function useSendAdminToAdminReport() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const isCustomerSurface =
    CUSTOMER_REPORT.test(pathname) || CUSTOMER_VIEW_STORE.test(pathname);
  const move = !isLoading && user?.role === "admin" && isCustomerSurface;

  useEffect(() => {
    if (move) router.replace(`/admin${pathname}`);
  }, [move, pathname, router]);

  return move || (isLoading && isCustomerSurface);
}

export function useReportChrome() {
  const { admin } = useContext(ReportChromeContext);
  return {
    admin,
    detailPath: (id: string) => (admin ? `/admin/audits/${id}` : `/audits/${id}`),
    pagesPath: (id: string) =>
      admin ? `/admin/audits/${id}/pages` : `/audits/${id}/pages`,
    categoryPath: (id: string, category: string) =>
      admin
        ? `/admin/audits/${id}/categories/${category}`
        : `/audits/${id}/categories/${category}`,
    listPath: admin ? ROUTES.adminAudits : ROUTES.history,
    listLabel: admin ? "All audits" : "History",
  };
}

export function ReportShell({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  const { admin } = useContext(ReportChromeContext);
  if (admin) {
    return (
      <AdminShell title={title} description={description}>
        {children}
      </AdminShell>
    );
  }
  return (
    <AppShell title={title} description={description}>
      {children}
    </AppShell>
  );
}
