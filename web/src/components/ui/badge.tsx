import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-sm py-px text-xs font-medium",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary-1 text-primary-7",
        secondary: "border-neutral-border bg-neutral-bg-elevated text-neutral-text-secondary",
        outline: "border-neutral-border text-neutral-text-secondary",
        destructive: "border-transparent bg-status-error-1 text-status-error-6",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant,
  ...props
}: HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
