import { useEffect, useState } from "react";
import * as api from "@/api";
import type { Conversation, Space } from "@/api";
import { Button } from "@/components/basics/Button/Button";
import { TypeBadge } from "@/components/business/TypeBadge/TypeBadge";
import { ConfirmDialog } from "@/components/composites/ConfirmDialog/ConfirmDialog";

export function Conversations({
  space,
  currentId,
  stamp,
  onSelect,
  onNew,
}: {
  space: Space | null;
  currentId: string | null;
  stamp: number;
  onSelect: (id: string) => void;
  onNew: () => void;
}) {
  const [items, setItems] = useState<Conversation[]>([]);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [pending, setPending] = useState<Conversation | null>(null);

  useEffect(() => {
    if (!space) {
      setItems([]);
      setError("");
      return;
    }
    let cancelled = false;
    const spaceId = space.id;
    setError("");
    api
      .listConversations(spaceId)
      .then((list) => {
        if (!cancelled) setItems(list);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "加载对话失败");
      });
    return () => {
      cancelled = true;
    };
  }, [space?.id, stamp]);

  async function confirmDelete() {
    const c = pending;
    if (!space || !c || deletingId) return;
    setDeletingId(c.id);
    setError("");
    try {
      await api.deleteConversation(space.id, c.id);
      setItems((xs) => xs.filter((x) => x.id !== c.id));
      if (c.id === currentId) onNew();
      setPending(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "删除失败");
    } finally {
      setDeletingId("");
    }
  }

  return (
    <aside className="col conv-col">
      <div className="col-h">对话</div>
      {space ? (
        <>
          {error ? <p className="error space-err">{error}</p> : null}
          <ul className="list conv-list">
            {items.map((c) => (
              <li key={c.id} className="conv-item">
                <button
                  type="button"
                  className={c.id === currentId ? "row active conv-row" : "row conv-row"}
                  onClick={() => onSelect(c.id)}
                >
                  <span className="conv-title" title={c.title}>
                    {c.title}
                  </span>
                  {c.latest_question_type ? (
                    <span className="conv-type">
                      <TypeBadge type={c.latest_question_type} />
                    </span>
                  ) : null}
                </button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={Boolean(deletingId)}
                  onClick={() => setPending(c)}
                >
                  {deletingId === c.id ? "删除中" : "删除"}
                </Button>
              </li>
            ))}
          </ul>
          {items.length === 0 ? <p className="empty">还没有对话</p> : null}
          <div className="conv-new">
            <Button variant="ghost" size="sm" onClick={onNew}>
              新对话
            </Button>
          </div>
          <ConfirmDialog
            open={pending !== null}
            title="删除对话"
            description={pending ? "确定删除「" + pending.title + "」？" : ""}
            pending={Boolean(deletingId)}
            onConfirm={confirmDelete}
            onCancel={() => { if (!deletingId) setPending(null); }}
          />
        </>
      ) : (
        <p className="empty">先创建一个知识空间</p>
      )}
    </aside>
  );
}
