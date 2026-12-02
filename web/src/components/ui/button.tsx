import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-sm text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-6 disabled:pointer-events-none disabled:opacity-40",
  {
    variants: {
      variant: {
        default: "bg-primary-6 text-neutral-bg-layout hover:bg-primary-5 active:bg-primary-7",
        destructive:
          "border border-status-error-6 bg-transparent text-status-error-6 hover:bg-status-error-1",
        outline:
          "border border-neutral-border bg-transparent text-neutral-text-primary hover:bg-primary-1",
        secondary:
          "border border-neutral-border bg-transparent text-neutral-text-secondary hover:bg-neutral-bg-elevated",
        ghost: "text-neutral-text-secondary hover:bg-neutral-bg-elevated hover:text-neutral-text-primary",
        link: "text-primary-6 underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-md",
        sm: "h-8 px-sm",
        lg: "h-10 px-lg",
        icon: "size-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

function Button({ className, variant, size, asChild = false, type = "button", ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      type={asChild ? undefined : type}
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
