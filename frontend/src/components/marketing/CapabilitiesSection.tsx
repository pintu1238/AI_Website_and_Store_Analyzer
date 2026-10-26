import { MARKETING_AUDIT_MODULES } from "@/data/auditCategories";
import { Container } from "@/components/layout/Container";

export function CapabilitiesSection() {
  return (
    <section id="features" className="border-y border-[var(--border)] bg-[var(--surface)] py-16 sm:py-20">
      <Container>
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold text-[var(--foreground)] sm:text-3xl">
            One platform, multiple audit modules
          </h2>
          <p className="mt-2 text-sm text-[var(--muted)] sm:text-base">
            Combined workflow patterns from website graders, site audit tools, and performance
            dashboards — with our own scoring and AI layer.
          </p>
        </div>

        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {MARKETING_AUDIT_MODULES.map((item) => (
            <li
              key={item}
              className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4 text-sm text-[var(--foreground)] shadow-sm"
            >
              <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[var(--accent)]" />
              {item}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}