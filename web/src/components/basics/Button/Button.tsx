import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Button as UiButton } from "@/components/ui/button";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md";

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  children?: ReactNode;
}

const VARIANT: Record<Variant, "default" | "outline" | "ghost" | "destructive"> = {
  primary: "default",
  secondary: "outline",
  ghost: "ghost",
  danger: "destructive",
};

const SIZE: Record<Size, "sm" | "default"> = {
  sm: "sm",
  md: "default",
};

/** 最小可点击单元。不懂领域；变体写在这里，不拆成多个按钮组件。 */
export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  return (
    <UiButton
      type={type}
      variant={VARIANT[variant]}
      size={SIZE[size]}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? "处理中" : children}
    </UiButton>
  );
}
