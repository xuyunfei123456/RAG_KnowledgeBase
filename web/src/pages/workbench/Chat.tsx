import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import * as api from "../../api";
import type { AskEvent, ChatMessage, ConversationDetail, Source, Space } from "../../api";

export function Chat({
  space,
  conversationId,
  docStamp,
  onConversationId,
  onListDirty,
}: {
  space: Space | null;
  conversationId: string | null;
  docStamp: number;
  onConversationId: (id: string | null) => void;
  onListDirty: () => void;
}) {
  const [conversation, setConversation] = useState<ConversationDetail | null>(null);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  const logRef = useRef<HTMLDivElement>(null);
  const gen = useRef(0);
  const loadedId = useRef<string | null>(null);
  const spaceIdRef = useRef(space?.id);
  spaceIdRef.current = space?.id;

  useEffect(() => {
    gen.current += 1;
    const token = gen.current;
    if (!space || !conversationId) {
      setQuestion("");
      setError("");
      setAsking(false);
      setConversation(null);
      loadedId.current = null;
      return;
    }
    if (loadedId.current !== conversationId) {
      setQuestion("");
      setError("");
      setAsking(false);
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
  }, [space?.id, conversationId, docStamp]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [conversation?.messages, asking]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!space || asking) return;
    const text = question.trim();
    if (!text) return;
    const spaceId = space.id;
    gen.current += 1;
    const token = gen.current;
    const previous = conversation;
    const draft = draftTurn(previous, text);
    let live = draft;
    setAsking(true);
    setError("");
    setQuestion("");
    setConversation(draft);
    try {
      const onEvent = (ev: AskEvent) => {
        if (token !== gen.current || spaceIdRef.current !== spaceId) return;
        live = applyAskEvent(live, ev);
        setConversation(live);
      };
      const next = previous
        ? await api.addMessage(spaceId, previous.id, text, onEvent)
        : await api.startConversation(spaceId, text, onEvent);
      if (token !== gen.current || spaceIdRef.current !== spaceId) return;
      loadedId.current = next.id;
      setConversation(next);
      onConversationId(next.id);
      onListDirty();
    } catch (err) {
      if (token !== gen.current || spaceIdRef.current !== spaceId) return;
      setConversation(previous);
      setError(err instanceof Error ? err.message : "提问失败");
    } finally {
      if (token === gen.current) setAsking(false);
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      e.currentTarget.form?.requestSubmit();
    }
  }

  function onSource(src: Source) {
    if (!space || src.deleted || !src.doc_id) return;
    api.openOriginal(space.id, src.doc_id, src.page ?? undefined);
  }

  return (
    <main className="col main">
      <div className="col-h">
        <span>{space ? space.name : "问答"}</span>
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
      </div>
      {space ? (
        <>
          <div className="chat-log" ref={logRef}>
            {conversation ? (
              conversation.messages.map((m) => (
                <div key={m.id} className={"chat-msg " + m.role}>
                  <div className="chat-role">{m.role === "user" ? "问" : "答"}</div>
                  <div className="chat-body">{m.content}</div>
                  {m.role === "assistant" && m.sources && m.sources.length > 0 ? (
                    <ul className="chat-sources">
                      {m.sources.map((src, i) => (
                        <li key={m.id + "-" + i}>
                          {src.doc_id && !src.deleted ? (
                            <button type="button" className="source" onClick={() => onSource(src)}>
                              <SourceLabel src={src} />
                            </button>
                          ) : (
                            <div className="source">
                              <SourceLabel src={src} />
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ))
            ) : (
              <p className="empty">在当前空间提问，只根据这个空间的文档作答</p>
            )}
          </div>
          {error ? <p className="error chat-err">{error}</p> : null}
          <form className="chat-ask" onSubmit={onSubmit}>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder="输入问题"
              maxLength={4000}
              disabled={asking}
              rows={2}
            />
            <button type="submit" className="primary" disabled={asking || !question.trim()}>
              {asking ? "生成中" : conversation ? "追问" : "提问"}
            </button>
          </form>
        </>
      ) : (
        <p className="empty">先创建一个知识空间</p>
      )}
    </main>
  );
}

function draftTurn(existing: ConversationDetail | null, question: string): ConversationDetail {
  const now = new Date().toISOString();
  const user: ChatMessage = {
    id: "draft-user",
    role: "user",
    content: question,
    sources: null,
    created_at: now,
  };
  const assistant: ChatMessage = {
    id: "draft-assistant",
    role: "assistant",
    content: "",
    sources: [],
    created_at: now,
  };
  if (existing) {
    return { ...existing, messages: [...existing.messages, user, assistant] };
  }
  const title = question.length <= 80 ? question : question.slice(0, 80);
  return { id: "draft", title, created_at: now, updated_at: now, messages: [user, assistant] };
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
        : last;
  return { ...cur, messages: cur.messages.slice(0, -1).concat(nextLast) };
}

function SourceLabel({ src }: { src: Source }) {
  const title = src.page && src.page > 0 ? src.filename + " 第" + src.page + "页" : src.filename;
  return (
    <>
      <div className="source-name">{src.deleted ? "原文已删除" : title}</div>
      {src.deleted ? <div className="source-gone">{title}</div> : null}
      <div className="source-snip">{src.snippet}</div>
    </>
  );
}
