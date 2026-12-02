import type { ReactNode } from "react";
import { Button } from "../../basics/Button/Button";

export interface EmptyStateProps {
  title: string;
  description?: ReactNode;
  action?: { label: string; onClick: () => void };
}

/** 空状态：插画位 + 文案 + 可选引导按钮。不懂领域。 */
export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-md px-lg py-xxl text-center">
      <div
        aria-hidden="true"
        className="size-16 rounded-md border border-dashed border-neutral-border bg-neutral-bg-elevated"
      />
      <p className="text-sm font-medium text-neutral-text-primary">{title}</p>
      {description ? <p className="text-sm text-neutral-text-secondary">{description}</p> : null}
      {action ? (
        <Button variant="primary" onClick={action.onClick}>
          {action.label}
        </Button>
      ) : null}
    </div>
  );
}
