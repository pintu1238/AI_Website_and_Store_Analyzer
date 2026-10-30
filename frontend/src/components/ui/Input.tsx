import { toHeadingCase } from "@/lib/headingCase";
import { cn } from "@/lib/utils";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
};

export function Input({ label, className, id, ...props }: InputProps) {
  const inputId = id ?? props.name;

  return (
    <label className="block space-y-1.5" htmlFor={inputId}>
      {label && (
        <span className="text-sm font-medium text-[var(--foreground)]">{toHeadingCase(label)}</span>
      )}
      <input
        id={inputId}
        className={cn(
          "h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-4 text-sm text-[var(--foreground)] outline-none transition",
          "placeholder:text-[var(--muted)] focus:border-[var(--brand)] focus:ring-4 focus:ring-[color-mix(in_srgb,var(--brand)_35%,transparent)]",
          className,
        )}
        {...props}
      />
    </label>
  );
}