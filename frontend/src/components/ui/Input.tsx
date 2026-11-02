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
        <span className="text-sm font-medium text-[#111111] dark:text-[#f4f4f5]">
          {toHeadingCase(label)}
        </span>
      )}
      <input
        id={inputId}
        className={cn(
          "h-12 w-full rounded-[10px] border border-[#e5e7eb] bg-white px-4 text-sm text-[#111111] outline-none transition",
          "placeholder:text-[#6b7280] focus:border-[#c4f542] focus:ring-4 focus:ring-[rgba(196,245,66,0.28)]",
          "dark:border-[#3f3f46] dark:bg-[#141414] dark:text-[#fafafa] dark:placeholder:text-[#a1a1aa]",
          "dark:focus:border-[#c4f542] dark:focus:ring-[rgba(196,245,66,0.2)]",
          className,
        )}
        {...props}
      />
    </label>
  );
}