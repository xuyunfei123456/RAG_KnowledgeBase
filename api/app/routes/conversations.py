import asyncio
import json

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import SessionLocal, get_db
from app.models import Account, Conversation, Message
from app.schemas.conversations import (
    AskBody,
    CompareOut,
    ConversationDetailOut,
    ConversationOut,
    DataEvidenceOut,
    MessageOut,
    SourceOut,
)
from app.security import current_account
from app.dispatch import stream_turn
from app.services import conversations as conversations_service
from app.services.errors import AppError, RejectedError


def _source_out(item: dict, live_ids: set[str]) -> SourceOut:
    src = SourceOut.model_validate(item)
    deleted = bool(src.doc_id) and src.doc_id not in live_ids
    return src.model_copy(update={"deleted": deleted})


def _message_out(row: Message, live_ids: set[str]) -> MessageOut:
    sources = None
    if row.sources is not None:
        sources = [_source_out(item, live_ids) for item in row.sources]
    evidence = None
    if row.data_evidence is not None:
        evidence = DataEvidenceOut.model_validate(row.data_evidence)
    compare = None
    if row.compare is not None:
        compare = CompareOut.model_validate(row.compare)
    return MessageOut(
        id=row.id,
        role=row.role,
        content=row.content,
        sources=sources,
        question_type=row.question_type,
        data_evidence=evidence,
        compare=compare,
        created_at=row.created_at,
    )


def _detail_out(
    conv: Conversation, messages: list[Message], live_ids: set[str]
) -> ConversationDetailOut:
    return ConversationDetailOut(
        id=conv.id,
        title=conv.title,
        latest_question_type=conv.latest_question_type,
        created_at=conv.created_at,
        updated_at=conv.updated_at,
        messages=[_message_out(m, live_ids) for m in messages],
    )


def _sse(payload: dict) -> bytes:
    return ("data: " + json.dumps(payload, ensure_ascii=False) + "\n\n").encode("utf-8")


async def _turn_events(
    space_id: str,
    account_id: str,
    question: str,
    conversation_id: str | None,
    current_biz_db_id: str | None,
    selected_doc_id: str | None,
):
    # 先写出响应头和首包，避免代理把整段 SSE 攒到结束才发给浏览器。
    yield b": ping\n\n"
    await asyncio.sleep(0)
    async with SessionLocal() as db:
        try:
            async for item in stream_turn(
                db,
                space_id,
                account_id,
                question,
                conversation_id,
                current_biz_db_id,
                selected_doc_id,
            ):
                kind = item["type"]
                if kind == "question_type":
                    yield _sse({"type": "question_type", "question_type": item["question_type"]})
                    await asyncio.sleep(0)
                    continue
                if kind == "stage":
                    yield _sse({"type": "stage", "stage": item["stage"]})
                    await asyncio.sleep(0)
                    continue
                if kind == "token":
                    yield _sse({"type": "token", "text": item["text"]})
                    await asyncio.sleep(0)
                    continue
                if kind == "sql_table":
                    yield _sse(
                        {
                            "type": "sql_table",
                            "columns": item["columns"],
                            "rows": item["rows"],
                        }
                    )
                    await asyncio.sleep(0)
                    continue
                if kind == "data_evidence":
                    yield _sse({"type": "data_evidence", "data_evidence": item["data_evidence"]})
                    await asyncio.sleep(0)
                    continue
                if kind == "compare":
                    yield _sse({"type": "compare", "compare": item["compare"]})
                    await asyncio.sleep(0)
                    continue
                live_ids = await conversations_service.live_doc_ids(db, space_id)
                if kind == "sources":
                    sources = [
                        _source_out(src, live_ids).model_dump() for src in item["sources"]
                    ]
                    yield _sse({"type": "sources", "sources": sources})
                    await asyncio.sleep(0)
                    continue
                detail = _detail_out(item["conv"], item["messages"], live_ids)
                yield _sse(
                    {"type": "done", "conversation": detail.model_dump(mode="json")}
                )
        except AppError as exc:
            yield _sse({"type": "error", "detail": exc.detail})
        except Exception as exc:
            yield _sse({"type": "error", "detail": str(exc)})


def _stream(
    space_id: str,
    account_id: str,
    question: str,
    conversation_id: str | None,
    current_biz_db_id: str | None,
    selected_doc_id: str | None,
):
    return StreamingResponse(
        _turn_events(
            space_id, account_id, question, conversation_id, current_biz_db_id, selected_doc_id
        ),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-transform",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


router = APIRouter(prefix="/api/spaces/{space_id}/conversations", tags=["对话"])


@router.get("", response_model=list[ConversationOut])
async def list_conversations(
    space_id: str,
    db: AsyncSession = Depends(get_db),
    account: Account = Depends(current_account),
):
    rows = await conversations_service.list_conversations(db, space_id, account.id)
    return [
        ConversationOut(
            id=r.id,
            title=r.title,
            latest_question_type=r.latest_question_type,
            created_at=r.created_at,
            updated_at=r.updated_at,
        )
        for r in rows
    ]


@router.post("")
async def start_conversation(
    space_id: str,
    body: AskBody,
    account: Account = Depends(current_account),
):
    question = body.question.strip()
    if not question:
        raise RejectedError("问题不能为空")
    return _stream(
        space_id, account.id, question, None, body.current_biz_db_id, body.selected_doc_id
    )


@router.get("/{conversation_id}", response_model=ConversationDetailOut)
async def get_conversation(
    space_id: str,
    conversation_id: str,
    db: AsyncSession = Depends(get_db),
    _account: Account = Depends(current_account),
):
    conv, messages = await conversations_service.get_conversation(db, space_id, conversation_id)
    live_ids = await conversations_service.live_doc_ids(db, space_id)
    return _detail_out(conv, messages, live_ids)


@router.delete("/{conversation_id}")
async def delete_conversation(
    space_id: str,
    conversation_id: str,
    db: AsyncSession = Depends(get_db),
    account: Account = Depends(current_account),
):
    await conversations_service.delete_conversation(db, space_id, conversation_id, account.id)
    return {"ok": True}


@router.post("/{conversation_id}/messages")
async def add_message(
    space_id: str,
    conversation_id: str,
    body: AskBody,
    db: AsyncSession = Depends(get_db),
    account: Account = Depends(current_account),
):
    question = body.question.strip()
    if not question:
        raise RejectedError("问题不能为空")
    await conversations_service.get_conversation(db, space_id, conversation_id)
    return _stream(
        space_id,
        account.id,
        question,
        conversation_id,
        body.current_biz_db_id,
        body.selected_doc_id,
    )
