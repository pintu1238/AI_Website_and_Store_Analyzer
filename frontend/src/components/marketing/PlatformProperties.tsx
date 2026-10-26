import { Container } from "@/components/layout/Container";
import { AUDIT_CATEGORY_PREVIEWS } from "@/data/auditCategories";
import { CHECKLIST_TOTAL_POINTS } from "@/constants/shopifyChecklist";

export function PlatformProperties() {
  return (
    <section className="py-12">
      <Container>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            Shopify checklist groups
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            {CHECKLIST_TOTAL_POINTS} equal-weight points rolled into four report
            groups. Overall score = present / {CHECKLIST_TOTAL_POINTS} × 100.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {AUDIT_CATEGORY_PREVIEWS.map((item) => (
              <span
                key={item.key}
                className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-medium text-[var(--foreground)]"
              >
                {item.label} · {item.weight}
              </span>
            ))}
            <span className="rounded-full border border-dashed border-[var(--border)] px-3 py-1 text-xs text-[var(--muted)]">
              + home / product / cart crawl focus
            </span>
          </div>
        </div>
      </Container>
    </section>
  );
}
