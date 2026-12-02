import type { Space } from "@/api";
import { RightPane } from "@/pages/workbench/right-pane/RightPane";

export function DocsDrawer({
  space,
  stamp,
  selectedDocId,
  onSelectDoc,
  onDocumentsChanged,
  onClose,
}: {
  space: Space;
  stamp: number;
  selectedDocId: string | null;
  onSelectDoc: (id: string | null) => void;
  onDocumentsChanged: () => void;
  onClose: () => void;
}) {
  return (
    <aside className="work-drawer">
      <div className="drawer-h">
        <span className="drawer-title">文档</span>
        <button type="button" className="ghost" onClick={onClose}>
          关闭
        </button>
      </div>
      <div className="drawer-pane">
        <RightPane
          space={space}
          stamp={stamp}
          selectedDocId={selectedDocId}
          onSelectDoc={onSelectDoc}
          onDocumentsChanged={onDocumentsChanged}
        />
      </div>
    </aside>
  );
}
