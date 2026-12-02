export type Account = { id: string; username: string };
export type Space = { id: string; name: string; lightrag_workspace: string };
export type DocStatus = "processing" | "ready" | "failed";
export type Document = {
  id: string;
  filename: string;
  kind: string;
  status: DocStatus;
  error_msg: string | null;
  created_at: string;
};

export type Source = {
  filename: string;
  snippet: string;
  doc_id: string | null;
  page: number | null;
  deleted: boolean;
};

export type SqlColumn = { name: string; kind: "number" | "text" | string };

export type DataEvidence = {
  sql: string | null;
  columns: SqlColumn[];
  rows: Record<string, unknown>[];
  executed: boolean;
};

export type CompareLeg = {
  answer: string;
  missing: boolean;
  note: string | null;
};

export type Compare = {
  sql_leg: CompareLeg;
  doc_leg: CompareLeg;
  conclusion: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources: Source[] | null;
  question_type: string | null;
  data_evidence: DataEvidence | null;
  compare: Compare | null;
  created_at: string;
};

export type Conversation = {
  id: string;
  title: string;
  latest_question_type: string | null;
  created_at: string;
  updated_at: string;
};

export type ConversationDetail = Conversation & {
  messages: ChatMessage[];
};

export type AskEvent =
  | { type: "question_type"; question_type: string }
  | { type: "stage"; stage: string }
  | { type: "sources"; sources: Source[] }
  | { type: "sql_table"; columns: SqlColumn[]; rows: Record<string, unknown>[] }
  | { type: "data_evidence"; data_evidence: DataEvidence }
  | { type: "compare"; compare: Compare }
  | { type: "token"; text: string }
  | { type: "done"; conversation: ConversationDetail }
  | { type: "error"; detail: string };

export type BizDb = { id: string; name: string };

export type GraphType = { type: string; count: number };

export type GraphEntity = {
  id: string;
  entity_type: string;
  description: string;
  sources: Source[];
};

export type GraphEntityPage = { items: GraphEntity[]; total: number };

export type GraphNeighbor = GraphEntity & { relation: string };

export type GraphNeighborPage = { items: GraphNeighbor[]; total: number };
