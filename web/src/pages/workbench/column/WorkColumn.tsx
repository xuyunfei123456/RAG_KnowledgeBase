import { useEffect, useState } from "react";
import * as api from "@/api";
import type { Document, Space } from "@/api";
import { DocsDrawer } from "@/pages/workbench/documents/DocsDrawer";
import { WorkSession } from "@/pages/workbench/session/WorkSession";

export function WorkColumn({
  space,
  conversationId,
  docStamp,
  onConversationId,
  currentBizDbId,
  onListDirty,
  onDocumentsChanged,
}: {
  space: Space | null;
  conversationId: string | null;
  docStamp: number;
  currentBizDbId: string | null;
  onConversationId: (id: string | null) => void;
  onListDirty: () => void;
  onDocumentsChanged: () => void;
}) {
  const [docs, setDocs] = useState<Document[]>([]);
  const [docsOpen, setDocsOpen] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedDocId(null);
  }, [space?.id]);

  useEffect(() => {
    if (!space) {
      setDocs([]);
      setDocsOpen(false);
      return;
    }
    let cancelled = false;
    api
      .listDocuments(space.id)
      .then((list) => {
        if (!cancelled) setDocs(list);
      })
      .catch(() => {
        if (!cancelled) setDocs([]);
      });
    return () => {
      cancelled = true;
    };
  }, [space?.id, docStamp]);

  const processing = docs.some((d) => d.status === "processing");
  useEffect(() => {
    if (!space || !processing) return;
    const spaceId = space.id;
    const timer = window.setInterval(() => {
      api.listDocuments(spaceId).then(setDocs).catch(() => undefined);
    }, 2000);
    return () => window.clearInterval(timer);
  }, [space?.id, processing]);

  const hasReady = docs.some((d) => d.status === "ready");
  const selectedDoc = docs.find((d) => d.id === selectedDocId) ?? null;

  useEffect(() => {
    if (!selectedDocId) return;
    if (!docs.some((d) => d.id === selectedDocId && d.status === "ready")) {
      setSelectedDocId(null);
    }
  }, [docs, selectedDocId]);

  if (!space) {
    return (
      <main className="col work-col">
        <div className="col-h">问答</div>
        <p className="empty">先创建一个知识空间。没有空间就不能提问。</p>
      </main>
    );
  }

  return (
    <div className="work-wrap col work-col">
      <WorkSession
        space={space}
        conversationId={conversationId}
        docStamp={docStamp}
        hasReadyDocs={hasReady}
        currentBizDbId={currentBizDbId}
        selectedDocId={selectedDocId}
        selectedDocName={selectedDoc?.filename ?? null}
        onConversationId={onConversationId}
        onListDirty={onListDirty}
        onDocumentsChanged={onDocumentsChanged}
        onOpenDocs={() => setDocsOpen(true)}
      />
      {docsOpen ? (
        <DocsDrawer
          space={space}
          stamp={docStamp}
          selectedDocId={selectedDocId}
          onSelectDoc={setSelectedDocId}
          onDocumentsChanged={onDocumentsChanged}
          onClose={() => setDocsOpen(false)}
        />
      ) : null}
    </div>
  );
}
