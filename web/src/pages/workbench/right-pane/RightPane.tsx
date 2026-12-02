import { useState } from "react";
import type { Space } from "@/api";
import { Documents } from "@/pages/workbench/documents/Documents";
import { Graph } from "@/pages/workbench/graph/Graph";

export function RightPane({
  space,
  stamp = 0,
  selectedDocId = null,
  onSelectDoc,
  onDocumentsChanged,
}: {
  space: Space | null;
  stamp?: number;
  selectedDocId?: string | null;
  onSelectDoc?: (id: string | null) => void;
  onDocumentsChanged: () => void;
}) {
  const [tab, setTab] = useState<"docs" | "graph">("docs");
  return (
    <div className="pane">
      <div className="col-h">
        <div className="tabs">
          <button
            type="button"
            className={tab === "docs" ? "tab on" : "tab"}
            onClick={() => setTab("docs")}
          >
            文档
          </button>
          <button
            type="button"
            className={tab === "graph" ? "tab on" : "tab"}
            onClick={() => setTab("graph")}
          >
            图谱
          </button>
        </div>
      </div>
      {tab === "docs" ? (
        <Documents
          space={space}
          stamp={stamp}
          selectedDocId={selectedDocId}
          onSelectDoc={onSelectDoc}
          onDocumentsChanged={onDocumentsChanged}
        />
      ) : (
        <Graph space={space} />
      )}
    </div>
  );
}
