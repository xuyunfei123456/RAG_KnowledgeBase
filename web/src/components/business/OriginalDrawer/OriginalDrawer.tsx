import type { Source } from "@/api";
import { originalUrl } from "@/api";

export function OriginalDrawer({
  spaceId,
  source,
  onClose,
}: {
  spaceId: string;
  source: Source;
  onClose: () => void;
}) {
  const title =
    source.page && source.page > 0 ? source.filename + "  p." + source.page : source.filename;
  return (
    <aside className="work-drawer">
      <div className="drawer-h">
        <span className="drawer-title" title={title}>
          {title}
        </span>
        <button type="button" className="ghost" onClick={onClose}>
          关闭
        </button>
      </div>
      <iframe className="drawer-frame" title={title} src={originalUrl(spaceId, source.doc_id!, source.page ?? undefined)} />
    </aside>
  );
}
