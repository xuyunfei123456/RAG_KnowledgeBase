# 按问题类型分发。五种工作面都接通。
from collections.abc import AsyncIterator

from sqlalchemy.ext.asyncio import AsyncSession

from app.engines.compare import stream_compare
from app.engines.deferred import stream_deferred
from app.engines.lookup import stream_lookup
from app.engines.sql import stream_sql
from app.engines.thesis import stream_thesis
from app.models import Conversation, Document
from app.qa import NOT_CONFIGURED_TEXT, filename_to_id
from app.question_types import COMPARE, DOC_THESIS, LOOKUP, SPACE_THESIS, SQL, QuestionType
from app.thesis.bind import bind as bind_thesis
from app.repositories import conversations as conversations_repo
from app.repositories import documents as documents_repo
from app.router import classifier as question_router
from app.services.errors import NotConfiguredError, NotFoundError, RejectedError
from app.services.spaces import get_space
from app.storage.originals import STATUS_READY

TITLE_MAX = 80


def _question(raw: str) -> str:
    text = raw.strip()
    if not text:
        raise RejectedError("问题不能为空")
    return text


def _title_from(question: str) -> str:
    text = " ".join(question.split())
    if len(text) <= TITLE_MAX:
        return text
    return text[:TITLE_MAX]


def _history_from(messages: list) -> list[dict[str, str]]:
    return [{"role": row.role, "content": row.content} for row in messages]


async def _ask_context(
    db: AsyncSession, space_id: str
) -> tuple[str, list[Document], dict[str, str], bool]:
    from app.config import settings

    space = await get_space(db, space_id)
    missing = settings.missing_model_config()
    if missing:
        raise NotConfiguredError(NOT_CONFIGURED_TEXT)
    docs = await documents_repo.list_in_space(db, space_id)
    has_ready = any(doc.status == STATUS_READY for doc in docs)
    return space.lightrag_workspace, docs, filename_to_id(docs), has_ready


async def _persist_turn(
    db: AsyncSession,
    *,
    space_id: str,
    account_id: str,
    conv: Conversation | None,
    question: str,
    answer: str,
    sources: list[dict],
    question_type: QuestionType,
    data_evidence: dict | None,
    compare: dict | None = None,
) -> tuple[Conversation, list]:
    if conv is None:
        conv = await conversations_repo.insert_new(
            db,
            space_id=space_id,
            account_id=account_id,
            title=_title_from(question),
            question=question,
            answer=answer,
            sources=sources,
            question_type=question_type,
            data_evidence=data_evidence,
            compare=compare,
        )
    else:
        await conversations_repo.add_turn(
            db,
            conv,
            question=question,
            answer=answer,
            sources=sources,
            question_type=question_type,
            data_evidence=data_evidence,
            compare=compare,
        )
    messages = await conversations_repo.list_messages(db, conv.id)
    return conv, messages


async def stream_turn(
    db: AsyncSession,
    space_id: str,
    account_id: str,
    question: str,
    conversation_id: str | None,
    current_biz_db_id: str | None = None,
    selected_doc_id: str | None = None,
) -> AsyncIterator[dict]:
    """产出 question_type / stage / sources / sql_table / data_evidence / compare / token / done。流结束后才落库。"""
    question = _question(question)
    workspace, docs, file_index, has_ready = await _ask_context(db, space_id)

    conv: Conversation | None = None
    history: list[dict[str, str]] = []
    if conversation_id:
        conv = await conversations_repo.get(db, conversation_id)
        if conv is None or conv.space_id != space_id:
            await get_space(db, space_id)
            raise NotFoundError("对话不存在")
        history = _history_from(await conversations_repo.list_messages(db, conv.id))

    classified = await question_router.classify(question)
    label = classified.label
    bound = None
    if label in (DOC_THESIS, SPACE_THESIS):
        bound = bind_thesis(question, selected_doc_id, docs)
        label = bound.label
    yield {"type": "question_type", "question_type": label}

    if label == LOOKUP:
        events = stream_lookup(
            workspace=workspace,
            question=question,
            history=history,
            filename_to_id=file_index,
            has_ready=has_ready,
        )
    elif label == SQL:
        events = stream_sql(question, current_biz_db_id)
    elif label in (DOC_THESIS, SPACE_THESIS):
        events = stream_thesis(
            workspace=workspace,
            question=question,
            history=history,
            filename_to_id=file_index,
            has_ready=has_ready,
            filenames=[bound.filename] if bound and bound.filename else None,
            single=bound.label == DOC_THESIS if bound else False,
        )
    elif label == COMPARE:
        events = stream_compare(
            workspace=workspace,
            question=question,
            current_biz_db_id=current_biz_db_id,
            filename_to_id=file_index,
            has_ready=has_ready,
        )
    else:
        events = stream_deferred(label)

    finish: dict | None = None
    async for item in events:
        if item["type"] == "finish":
            finish = item
            continue
        yield item

    assert finish is not None
    saved, messages = await _persist_turn(
        db,
        space_id=space_id,
        account_id=account_id,
        conv=conv,
        question=question,
        answer=finish["answer"],
        sources=finish.get("sources") or [],
        question_type=label,
        data_evidence=finish.get("data_evidence"),
        compare=finish.get("compare"),
    )
    yield {"type": "done", "conv": saved, "messages": messages}
