import type { HTMLAttributes, ReactNode } from "react";
import { Badge as UiBadge } from "@/components/ui/badge";

type Variant = "default" | "secondary" | "outline";

export interface BadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, "className"> {
  variant?: Variant;
  children?: ReactNode;
}

/** 轻量标签。问题类型、文档状态都用它，不按业务各拆一个。 */
export function Badge({ variant = "secondary", children, ...rest }: BadgeProps) {
  return (
    <UiBadge variant={variant} {...rest}>
      {children}
    </UiBadge>
  );
}
