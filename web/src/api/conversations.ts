import { awaitable, errorDetail, parse } from "./client";
import type { AskEvent, Conversation, ConversationDetail } from "./types";

export function listConversations(spaceId: string) {
  return parse<Conversation[]>(awaitable(`/api/spaces/${spaceId}/conversations`));
}

export function deleteConversation(spaceId: string, conversationId: string) {
  return parse<{ ok: boolean }>(
    awaitable(`/api/spaces/${spaceId}/conversations/${conversationId}`, { method: "DELETE" }),
  );
}

export function getConversation(spaceId: string, conversationId: string) {
  return parse<ConversationDetail>(
    awaitable(`/api/spaces/${spaceId}/conversations/${conversationId}`),
  );
}

export function startConversation(
  spaceId: string,
  question: string,
  onEvent: (event: AskEvent) => void,
  currentBizDbId?: string | null,
  selectedDocId?: string | null,
) {
  return ask(spaceId, "", question, onEvent, currentBizDbId, selectedDocId);
}

export function addMessage(
  spaceId: string,
  conversationId: string,
  question: string,
  onEvent: (event: AskEvent) => void,
  currentBizDbId?: string | null,
  selectedDocId?: string | null,
) {
  return ask(spaceId, `/${conversationId}/messages`, question, onEvent, currentBizDbId, selectedDocId);
}

async function ask(
  spaceId: string,
  path: string,
  question: string,
  onEvent: (event: AskEvent) => void,
  currentBizDbId?: string | null,
  selectedDocId?: string | null,
): Promise<ConversationDetail> {
  const res = await awaitable(`/api/spaces/${spaceId}/conversations${path}`, {
    method: "POST",
    cache: "no-store",
    headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
    body: JSON.stringify({
      question,
      current_biz_db_id: currentBizDbId ?? null,
      selected_doc_id: selectedDocId ?? null,
    }),
  });
  if (res.status === 401) throw new Error("未登录");
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(errorDetail(body));
  }
  if (!res.body) throw new Error("无法读取回答");
  return readAskStream(res.body, onEvent);
}

async function readAskStream(
  body: ReadableStream<Uint8Array>,
  onEvent: (event: AskEvent) => void,
): Promise<ConversationDetail> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  let doneConv: ConversationDetail | null = null;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const blocks = buf.split("\n\n");
    buf = blocks.pop() ?? "";
    for (const block of blocks) {
      const event = parseSseBlock(block);
      if (!event) continue;
      if (event.type === "error") throw new Error(event.detail);
      onEvent(event);
      if (event.type === "done") doneConv = event.conversation;
    }
  }
  const last = parseSseBlock(buf);
  if (last) {
    if (last.type === "error") throw new Error(last.detail);
    onEvent(last);
    if (last.type === "done") doneConv = last.conversation;
  }
  if (!doneConv) throw new Error("生成中断");
  return doneConv;
}

function parseSseBlock(block: string): AskEvent | null {
  const data = block
    .split("\n")
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trimStart())
    .join("\n");
  if (!data) return null;
  const event = JSON.parse(data) as AskEvent;
  if (!event || !event.type) return null;
  return event;
}
