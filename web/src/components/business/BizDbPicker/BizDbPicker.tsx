import type { BizDb } from "@/api";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function BizDbPicker({
  dbs,
  currentId,
  onChange,
}: {
  dbs: BizDb[];
  currentId: string | null;
  onChange: (id: string) => void;
}) {
  if (dbs.length < 2) return null;
  return (
    <Select value={currentId ?? ""} onValueChange={onChange}>
      <SelectTrigger size="sm" aria-label="业务库">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {dbs.map((db) => (
          <SelectItem key={db.id} value={db.id}>
            {db.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
