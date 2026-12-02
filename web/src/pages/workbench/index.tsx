import { FormEvent, useEffect, useState } from "react";
import * as api from "@/api";
import type { Space } from "@/api";
import { BizDbPicker } from "@/components/business/BizDbPicker/BizDbPicker";
import { Button } from "@/components/basics/Button/Button";
import { ConfirmDialog } from "@/components/composites/ConfirmDialog/ConfirmDialog";
import { AccountDrawer } from "./account/AccountDrawer";
import { WorkColumn } from "./column/WorkColumn";
import { Conversations } from "./conversations/Conversations";
import { Spaces } from "./spaces/Spaces";

export function Workbench({
  account,
  onLogout,
}: {
  account: api.Account;
  onLogout: () => void;
}) {
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [current, setCurrent] = useState<Space | null>(null);
  const [spaceName, setSpaceName] = useState("");
  const [spaceError, setSpaceError] = useState("");
  const [showAccount, setShowAccount] = useState(false);
  const [creatingSpace, setCreatingSpace] = useState(false);
  const [deletingSpaceId, setDeletingSpaceId] = useState("");
  const [spaceToDelete, setSpaceToDelete] = useState<Space | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [convStamp, setConvStamp] = useState(0);
  const [docStamp, setDocStamp] = useState(0);
  const [bizDbs, setBizDbs] = useState<api.BizDb[]>([]);
  const [currentBizDbId, setCurrentBizDbId] = useState<string | null>(null);

  function selectSpace(space: Space | null) {
    setCurrent(space);
    setConversationId(null);
  }

  async function reload() {
    const list = await api.listSpaces();
    setSpaces(list);
    setCurrent((prev) => {
      const next = list.find((s) => s.id === prev?.id) ?? list[0] ?? null;
      if (next?.id !== prev?.id) setConversationId(null);
      return next;
    });
  }

  useEffect(() => {
    reload().catch((err) => setSpaceError(err instanceof Error ? err.message : "加载失败"));
  }, []);

  useEffect(() => {
    api
      .listBizDbs()
      .then((list) => {
        setBizDbs(list);
        setCurrentBizDbId((prev) => {
          if (prev && list.some((d) => d.id === prev)) return prev;
          return list[0]?.id ?? null;
        });
      })
      .catch(() => {
        setBizDbs([]);
        setCurrentBizDbId(null);
      });
  }, []);

  async function addSpace(e: FormEvent) {
    e.preventDefault();
    if (creatingSpace) return;
    const name = spaceName.trim();
    if (!name) return;
    setCreatingSpace(true);
    setSpaceError("");
    try {
      const space = await api.createSpace(name);
      setSpaceName("");
      setSpaces((xs) => [...xs, space]);
      selectSpace(space);
    } catch (err) {
      setSpaceError(err instanceof Error ? err.message : "创建失败");
    } finally {
      setCreatingSpace(false);
    }
  }

  async function confirmDeleteSpace() {
    const space = spaceToDelete;
    if (!space || deletingSpaceId) return;
    setDeletingSpaceId(space.id);
    setSpaceError("");
    try {
      await api.deleteSpace(space.id);
      const next = spaces.filter((s) => s.id !== space.id);
      setSpaces(next);
      if (current?.id === space.id) selectSpace(next[0] ?? null);
      setSpaceToDelete(null);
    } catch (err) {
      setSpaceError(err instanceof Error ? err.message : "删除失败");
    } finally {
      setDeletingSpaceId("");
    }
  }

  async function logout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await api.logout();
      onLogout();
    } catch {
      setLoggingOut(false);
    }
  }

  return (
    <div className="desk">
      <header className="topbar">
        <span className="brand">知识库</span>
        <span className="top-right">
          <BizDbPicker dbs={bizDbs} currentId={currentBizDbId} onChange={setCurrentBizDbId} />
          <Button variant="ghost" size="sm" onClick={() => setShowAccount((v) => !v)}>
            开通账号
          </Button>
          <span className="who">{account.username}</span>
          <Button variant="ghost" size="sm" disabled={loggingOut} onClick={logout}>
            {loggingOut ? "退出中" : "退出"}
          </Button>
        </span>
      </header>
      <div className="cols">
        <Spaces
          spaces={spaces}
          current={current}
          spaceName={spaceName}
          error={spaceError}
          creating={creatingSpace}
          deletingId={deletingSpaceId}
          onNameChange={setSpaceName}
          onCreate={addSpace}
          onSelect={selectSpace}
          onDelete={setSpaceToDelete}
        />
        <Conversations
          space={current}
          currentId={conversationId}
          stamp={convStamp}
          onSelect={setConversationId}
          onNew={() => setConversationId(null)}
        />
        <WorkColumn
          space={current}
          conversationId={conversationId}
          docStamp={docStamp}
          currentBizDbId={currentBizDbId}
          onConversationId={setConversationId}
          onListDirty={() => setConvStamp((n) => n + 1)}
          onDocumentsChanged={() => setDocStamp((n) => n + 1)}
        />
      </div>
      {showAccount ? <AccountDrawer /> : null}
      <ConfirmDialog
        open={spaceToDelete !== null}
        title="删除知识空间"
        description={
          spaceToDelete
            ? "确定删除知识空间「" + spaceToDelete.name + "」？该空间下的文档也会被删掉。"
            : ""
        }
        pending={Boolean(deletingSpaceId)}
        onConfirm={confirmDeleteSpace}
        onCancel={() => { if (!deletingSpaceId) setSpaceToDelete(null); }}
      />
    </div>
  );
}
