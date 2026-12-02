import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full rounded-sm border border-neutral-border bg-neutral-bg-container px-sm text-sm text-neutral-text-primary outline-none transition-colors placeholder:text-neutral-text-disabled focus-visible:border-primary-6 focus-visible:ring-2 focus-visible:ring-primary-1 disabled:cursor-not-allowed disabled:opacity-55",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
