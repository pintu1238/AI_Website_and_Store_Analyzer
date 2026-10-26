import { ScoreRing } from "@/components/ui/ScoreRing";
import { AUDIT_CATEGORY_PREVIEWS } from "@/data/auditCategories";
import { cn } from "@/lib/utils";

export function ReportPreview() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="mb-8 max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-wide text-[var(--accent)]">
            Report preview
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-[var(--foreground)] sm:text-3xl">
            Shopify store audit dashboard — 4 groups, 21 checklist points
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)] sm:text-base">
            Placeholder scores and bars for UI only — real checklist scores appear after audits run.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <aside className="glass-card rounded-2xl p-6">
            <ScoreRing
              label="Overall Score"
              preview
              caption="Equal-weight checklist (present / 21 × 100)"
            />
          </aside>

          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
              <h3 className="text-sm font-medium text-[var(--foreground)]">
                Category breakdown
              </h3>
              <span className="rounded-full bg-[var(--surface)] px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--muted)]">
                Example UI
              </span>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {AUDIT_CATEGORY_PREVIEWS.map((item) => (
                <div
                  key={item.key}
                  className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-[var(--foreground)]">
                      {item.label}
                    </p>
                    <span className="text-xs text-[var(--muted)]">{item.weight}</span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted)]">{item.description}</p>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--surface)]">
                    <div
                      className={cn(
                        "h-full w-[72%] rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] opacity-40",
                      )}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}