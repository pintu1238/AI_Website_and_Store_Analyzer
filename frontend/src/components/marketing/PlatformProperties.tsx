import { Container } from "@/components/layout/Container";
import { AUDIT_CATEGORY_PREVIEWS } from "@/data/auditCategories";

export function PlatformProperties() {
  return (
    <section id="scoring" className="section-y">
      <Container>
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">
            AI Website Analyzer properties
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Product scoring categories and audit engines planned for this SaaS (backend modules
            connect in upcoming days).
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
              + Visual, Content, CRO, Technical…
            </span>
          </div>
        </div>
      </Container>
    </section>
  );
}