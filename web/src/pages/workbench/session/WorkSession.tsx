import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import * as api from "@/api";
import type { AskEvent, ChatMessage, ConversationDetail, Source, Space } from "@/api";
import { Button } from "@/components/basics/Button/Button";
import { CompareSurface } from "@/components/business/CompareSurface/CompareSurface";
import {
  lastAssistant,
  LookupSurface,
  pairTurns,
  type MessageTurn,
} from "@/components/business/LookupSurface/LookupSurface";
import { OriginalDrawer } from "@/components/business/OriginalDrawer/OriginalDrawer";
import { SqlSurface } from "@/components/business/SqlSurface/SqlSurface";
import { ThesisSurface } from "@/components/business/ThesisSurface/ThesisSurface";
import { TypeBadge } from "@/components/business/TypeBadge/TypeBadge";
import { Documents } from "@/pages/workbench/documents/Documents";
import { COMPARE, DOC_THESIS, SPACE_THESIS, SQL, surfaceTitle } from "@/questionTypes";

const STAGE_TEXT: Record<string, string> = {
  extracting_keywords: "正在分析问题",
  retrieving_entities: "正在检索实体",
  retrieving_relations: "正在检索关系",
  retrieving_chunks: "正在检索原文",
  reranking: "正在精排",
  generating_response: "正在生成",
  generating_sql: "正在生成 SQL",
  executing_sql: "正在查询业务库",
  comparing_legs: "正在并行查询业务库和知识空间",
  comparing_product: "正在按品名检索知识空间",
  generating_compare: "正在生成对比结论",
};

export function WorkSession({
  space,
  conversationId,
  docStamp,
  hasReadyDocs,
  currentBizDbId,
  selectedDocId,
  selectedDocName,
  onConversationId,
  onListDirty,
  onDocumentsChanged,
  onOpenDocs,
}: {
  space: Space;
  conversationId: string | null;
  docStamp: number;
  hasReadyDocs: boolean;
  currentBizDbId: string | null;
  selectedDocId: string | null;
  selectedDocName: string | null;
  onConversationId: (id: string | null) => void;
  onListDirty: () => void;
  onDocumentsChanged: () => void;
  onOpenDocs: () => void;
}) {
  const [conversation, setConversation] = useState<ConversationDetail | null>(null);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [stage, setStage] = useState("");
  const [liveType, setLiveType] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [drawer, setDrawer] = useState<Source | null>(null);
  const gen = useRef(0);
  const loadedId = useRef<string | null>(null);
  const spaceIdRef = useRef(space.id);
  const turnsEl = useRef<HTMLDivElement>(null);
  spaceIdRef.current = space.id;

  const typeLabel =
    liveType ?? lastAssistant(conversation)?.question_type ?? conversation?.latest_question_type ?? null;

  useEffect(() => {
    gen.current += 1;
    const token = gen.current;
    if (!conversationId) {
      setQuestion("");
      setError("");
      setAsking(false);
      setStage("");
      setLiveType(null);
      setConversation(null);
      setDrawer(null);
      loadedId.current = null;
      return;
    }
    if (loadedId.current !== conversationId) {
      setQuestion("");
      setError("");
      setAsking(false);
      setStage("");
      setLiveType(null);
      setDrawer(null);
    }
    api
      .getConversation(space.id, conversationId)
      .then((detail) => {
        if (token !== gen.current) return;
        loadedId.current = detail.id;
        setConversation(detail);
      })
      .catch((err) => {
        if (token !== gen.current) return;
        loadedId.current = null;
        setConversation(null);
        setError(err instanceof Error ? err.message : "加载对话失败");
      });
  }, [space.id, conversationId, docStamp]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (asking) return;
    const text = question.trim();
    if (!text) return;
    const spaceId = space.id;
    gen.current += 1;
    const token = gen.current;
    const previous = conversation;
    const draft = draftTurn(previous, text);
    let live = draft;
    setAsking(true);
    setStage("正在分流");
    setError("");
    setQuestion("");
    setLiveType(null);
    setConversation(draft);
    try {
      const onEvent = (ev: AskEvent) => {
        if (token !== gen.current || spaceIdRef.current !== spaceId) return;
        if (ev.type === "question_type") {
          setLiveType(ev.question_type);
          live = applyAskEvent(live, ev);
          setConversation(live);
          return;
        }
        if (ev.type === "stage") {
          setStage(STAGE_TEXT[ev.stage] ?? ev.stage);
          return;
        }
        if (ev.type === "token") setStage("");
        live = applyAskEvent(live, ev);
        setConversation(live);
      };
      const next = previous
        ? await api.addMessage(spaceId, previous.id, text, onEvent, currentBizDbId, selectedDocId)
        : await api.startConversation(spaceId, text, onEvent, currentBizDbId, selectedDocId);
      if (token !== gen.current || spaceIdRef.current !== spaceId) return;
      loadedId.current = next.id;
      setConversation(next);
      setLiveType(next.latest_question_type);
      onConversationId(next.id);
      onListDirty();
    } catch (err) {
      if (token !== gen.current || spaceIdRef.current !== spaceId) return;
      setConversation(previous);
      setStage("");
      setError(err instanceof Error ? err.message : "提问失败");
    } finally {
      if (token === gen.current) {
        setAsking(false);
        setStage("");
      }
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  }

  function onSource(src: Source) {
    if (src.deleted || !src.doc_id) return;
    setDrawer(src);
  }

  const turns = pairTurns(conversation);

  useEffect(() => {
    const el = turnsEl.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [conversation?.messages, asking, liveType]);

  return (
    <>
      <div className="col-h">
        <span className="flex items-center gap-sm">
          本次：
          {typeLabel ? <TypeBadge type={typeLabel} /> : surfaceTitle(typeLabel)}
        </span>
        <span className="work-h-actions">
          <button
            type="button"
            className={selectedDocId ? "ghost on" : "ghost"}
            title={selectedDocName ?? undefined}
            onClick={onOpenDocs}
          >
            {selectedDocName ? "文档·已选中" : "文档"}
          </button>
          {conversation ? (
            <button
              type="button"
              className="ghost"
              disabled={asking}
              onClick={() => onConversationId(null)}
            >
              新对话
            </button>
          ) : null}
        </span>
      </div>
      <div className="work-body">
        {!conversation ? (
          <LookupSurface
            conversation={null}
            asking={asking}
            stage={stage}
            hasReadyDocs={hasReadyDocs}
            onOpenDocs={onOpenDocs}
            onSource={onSource}
            uploadPanel={<Documents space={space} stamp={docStamp} onDocumentsChanged={onDocumentsChanged} />}
          />
        ) : (
          <div className="work-turns" ref={turnsEl}>
            {turns.map((turn, i) => (
              <SessionTurn
                key={turn.user.id}
                conversation={conversation}
                turn={turn}
                liveType={i === turns.length - 1 ? liveType : null}
                asking={asking && i === turns.length - 1}
                stage={i === turns.length - 1 ? stage : ""}
                hasReadyDocs={hasReadyDocs}
                onOpenDocs={onOpenDocs}
                onSource={onSource}
              />
            ))}
          </div>
        )}
        {error ? <p className="error chat-err">{error}</p> : null}
        <form className="chat-ask" onSubmit={onSubmit}>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={conversation ? "继续追问" : "输入问题"}
            maxLength={4000}
            disabled={asking}
            rows={2}
          />
          <Button type="submit" variant="primary" disabled={asking || !question.trim()}>
            {asking ? "生成中" : conversation ? "追问" : "提问"}
          </Button>
        </form>
        {drawer && drawer.doc_id ? (
          <OriginalDrawer spaceId={space.id} source={drawer} onClose={() => setDrawer(null)} />
        ) : null}
      </div>
    </>
  );
}

function SessionTurn({
  conversation,
  turn,
  liveType,
  asking,
  stage,
  hasReadyDocs,
  onOpenDocs,
  onSource,
}: {
  conversation: ConversationDetail;
  turn: MessageTurn;
  liveType: string | null;
  asking: boolean;
  stage: string;
  hasReadyDocs: boolean;
  onOpenDocs: () => void;
  onSource: (src: Source) => void;
}) {
  const qType = liveType ?? turn.assistant?.question_type ?? null;
  const question = turn.user.content;
  const message = turn.assistant;
  if (qType === SQL) {
    return <SqlSurface question={question} message={message} asking={asking} stage={stage} />;
  }
  if (qType === COMPARE) {
    return (
      <CompareSurface
        question={question}
        message={message}
        asking={asking}
        stage={stage}
        onSource={onSource}
      />
    );
  }
  if (qType === DOC_THESIS || qType === SPACE_THESIS) {
    return (
      <ThesisSurface
        question={question}
        message={message}
        asking={asking}
        stage={stage}
        onSource={onSource}
      />
    );
  }
  const slice: ConversationDetail = {
    ...conversation,
    messages: message ? [turn.user, message] : [turn.user],
  };
  return (
    <LookupSurface
      conversation={slice}
      asking={asking}
      stage={stage}
      hasReadyDocs={hasReadyDocs}
      onOpenDocs={onOpenDocs}
      onSource={onSource}
      uploadPanel={null}
    />
  );
}

function draftTurn(existing: ConversationDetail | null, question: string): ConversationDetail {
  const now = new Date().toISOString();
  const user: ChatMessage = {
    id: "draft-user",
    role: "user",
    content: question,
    sources: null,
    question_type: null,
    data_evidence: null,
    compare: null,
    created_at: now,
  };
  const assistant: ChatMessage = {
    id: "draft-assistant",
    role: "assistant",
    content: "",
    sources: [],
    question_type: null,
    data_evidence: null,
    compare: null,
    created_at: now,
  };
  if (existing) {
    return { ...existing, messages: [...existing.messages, user, assistant] };
  }
  const title = question.length <= 80 ? question : question.slice(0, 80);
  return {
    id: "draft",
    title,
    latest_question_type: null,
    created_at: now,
    updated_at: now,
    messages: [user, assistant],
  };
}

function applyAskEvent(cur: ConversationDetail, event: AskEvent): ConversationDetail {
  if (event.type === "done") return event.conversation;
  const last = cur.messages[cur.messages.length - 1];
  if (!last || last.role !== "assistant") return cur;
  const nextLast =
    event.type === "token"
      ? { ...last, content: last.content + event.text }
      : event.type === "sources"
        ? { ...last, sources: event.sources }
        : event.type === "question_type"
          ? { ...last, question_type: event.question_type }
          : event.type === "data_evidence"
            ? { ...last, data_evidence: event.data_evidence }
            : event.type === "sql_table"
              ? {
                  ...last,
                  data_evidence: {
                    sql: last.data_evidence?.sql ?? null,
                    columns: event.columns,
                    rows: event.rows,
                    executed: last.data_evidence?.executed ?? false,
                  },
                }
              : event.type === "compare"
                ? { ...last, compare: event.compare }
                : last;
  return { ...cur, messages: cur.messages.slice(0, -1).concat(nextLast) };
}
