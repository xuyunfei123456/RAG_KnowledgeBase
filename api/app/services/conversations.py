from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Conversation, Message
from app.repositories import conversations as conversations_repo
from app.repositories import documents as documents_repo
from app.services.errors import NotFoundError
from app.services.spaces import get_space


async def live_doc_ids(db: AsyncSession, space_id: str) -> set[str]:
    rows = await documents_repo.list_in_space(db, space_id)
    return {row.id for row in rows}


async def list_conversations(db: AsyncSession, space_id: str, account_id: str) -> list[Conversation]:
    await get_space(db, space_id)
    return await conversations_repo.list_for_account(db, space_id, account_id)


async def get_conversation(
    db: AsyncSession, space_id: str, conversation_id: str
) -> tuple[Conversation, list[Message]]:
    await get_space(db, space_id)
    conv = await conversations_repo.get(db, conversation_id)
    if conv is None or conv.space_id != space_id:
        raise NotFoundError("对话不存在")
    messages = await conversations_repo.list_messages(db, conv.id)
    return conv, messages


async def delete_conversation(
    db: AsyncSession, space_id: str, conversation_id: str, account_id: str
) -> None:
    await get_space(db, space_id)
    conv = await conversations_repo.get(db, conversation_id)
    if conv is None or conv.space_id != space_id or conv.account_id != account_id:
        raise NotFoundError("对话不存在")
    await conversations_repo.delete(db, conv)
