import { Button } from "../../basics/Button/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Overlay.modal + 取消 / 删除。破坏性动作的二次确认。 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "删除",
  pending = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onCancel(); }}>
      <DialogContent className="max-w-[420px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="mt-lg flex justify-end gap-sm">
          <Button variant="secondary" onClick={onCancel} disabled={pending}>
            取消
          </Button>
          <Button variant="danger" onClick={onConfirm} disabled={pending}>
            {pending ? "删除中" : confirmLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
