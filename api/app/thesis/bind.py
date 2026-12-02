# 主旨类问题：点名或选中一份已就绪文档 → 单篇；否则空间综合。
from dataclasses import dataclass
from pathlib import Path

from app.models import Document
from app.question_types import DOC_THESIS, SPACE_THESIS, QuestionType
from app.storage.originals import STATUS_READY


@dataclass(frozen=True)
class ThesisBind:
    label: QuestionType
    filename: str | None


def _ready(docs: list[Document]) -> list[Document]:
    return [d for d in docs if d.status == STATUS_READY]


def named_in_question(question: str, docs: list[Document]) -> Document | None:
    ranked = sorted(_ready(docs), key=lambda d: len(d.filename), reverse=True)
    for doc in ranked:
        stem = Path(doc.filename).stem
        if doc.filename and doc.filename in question:
            return doc
        if stem and stem in question:
            return doc
    return None


def bind(question: str, selected_doc_id: str | None, docs: list[Document]) -> ThesisBind:
    named = named_in_question(question, docs)
    if named is not None:
        return ThesisBind(label=DOC_THESIS, filename=named.filename)
    if selected_doc_id:
        for doc in _ready(docs):
            if doc.id == selected_doc_id:
                return ThesisBind(label=DOC_THESIS, filename=doc.filename)
    return ThesisBind(label=SPACE_THESIS, filename=None)
