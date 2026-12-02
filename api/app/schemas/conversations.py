from datetime import datetime

from pydantic import BaseModel, Field


class AskBody(BaseModel):
    question: str = Field(min_length=1, max_length=4000)
    current_biz_db_id: str | None = None
    selected_doc_id: str | None = None


class SourceOut(BaseModel):
    filename: str
    snippet: str
    doc_id: str | None
    page: int | None
    deleted: bool = False


class SqlColumnOut(BaseModel):
    name: str
    kind: str


class DataEvidenceOut(BaseModel):
    sql: str | None = None
    columns: list[SqlColumnOut] = []
    rows: list[dict] = []
    executed: bool = False


class CompareLegOut(BaseModel):
    answer: str = ""
    missing: bool = False
    note: str | None = None


class CompareOut(BaseModel):
    sql_leg: CompareLegOut
    doc_leg: CompareLegOut
    conclusion: str = ""


class MessageOut(BaseModel):
    id: str
    role: str
    content: str
    sources: list[SourceOut] | None
    question_type: str | None = None
    data_evidence: DataEvidenceOut | None = None
    compare: CompareOut | None = None
    created_at: datetime


class ConversationOut(BaseModel):
    id: str
    title: str
    latest_question_type: str | None = None
    created_at: datetime
    updated_at: datetime


class ConversationDetailOut(ConversationOut):
    messages: list[MessageOut]
