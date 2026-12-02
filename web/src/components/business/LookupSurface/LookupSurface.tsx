import type { ReactNode } from "react";
import type { ChatMessage, ConversationDetail, Source } from "@/api";
import { SourceCitation } from "@/components/business/SourceCitation/SourceCitation";
import { WorkSkeleton } from "@/components/composites/WorkSkeleton/WorkSkeleton";

const NOT_FOUND = "知识库中未找到";

export function LookupSurface({
  conversation,
  asking,
  stage,
  hasReadyDocs,
  onOpenDocs,
  onSource,
  uploadPanel,
}: {
  conversation: ConversationDetail | null;
  asking: boolean;
  stage: string;
  hasReadyDocs: boolean;
  onOpenDocs: () => void;
  onSource: (src: Source) => void;
  uploadPanel: ReactNode;
}) {
  const last = conversation?.messages[conversation.messages.length - 1];
  const showSkeleton = asking && last?.role === "assistant" && !last.content;
  const lastIsNotFound = last?.role === "assistant" && last.content === NOT_FOUND;
  const showUpload = !conversation && !hasReadyDocs;

  if (showUpload) {
    return <>{uploadPanel}</>;
  }

  return (
    <div className="chat-log">
      {conversation ? (
        conversation.messages.map((m) => (
          <div key={m.id} className={"chat-msg " + m.role}>
            <div className="chat-role">{m.role === "user" ? "问" : "答"}</div>
            <div className="chat-body">
              {m.content
                ? m.content
                : asking && m.id === "draft-assistant" && stage
                  ? <span className="chat-stage">{stage}</span>
                  : null}
            </div>
            {m.role === "assistant" && m.sources && m.sources.length > 0 ? (
              <div className="evidence">
                <div className="evidence-h">原文依据</div>
                <ul className="chat-sources">
                  {m.sources.map((src, i) => (
                    <li key={m.id + "-" + i}>
                      {src.doc_id && !src.deleted ? (
                        <button type="button" className="source" onClick={() => onSource(src)}>
                          <SourceCitation src={src} />
                        </button>
                      ) : (
                        <div className="source">
                          <SourceCitation src={src} />
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ))
      ) : (
        <p className="empty">在当前空间提问。系统按问题类型分流，人不能选类型。</p>
      )}
      {showSkeleton ? <WorkSkeleton /> : null}
      {lastIsNotFound ? (
        <button type="button" className="primary upload-cta" onClick={onOpenDocs}>
          去上传文档
        </button>
      ) : null}
    </div>
  );
}

export function lastAssistant(detail: ConversationDetail | null): ChatMessage | null {
  if (!detail) return null;
  for (let i = detail.messages.length - 1; i >= 0; i--) {
    if (detail.messages[i].role === "assistant") return detail.messages[i];
  }
  return null;
}

export type MessageTurn = {
  user: ChatMessage;
  assistant: ChatMessage | null;
};

/** 按问答对切分，追问时每一轮独立选工作面。 */
export function pairTurns(detail: ConversationDetail | null): MessageTurn[] {
  if (!detail) return [];
  const turns: MessageTurn[] = [];
  for (const m of detail.messages) {
    if (m.role === "user") turns.push({ user: m, assistant: null });
    else if (turns.length) turns[turns.length - 1].assistant = m;
  }
  return turns;
}
