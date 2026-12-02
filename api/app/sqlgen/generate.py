# 分流后的 Text-to-SQL 入口。测试时可替换 generate_sql。
import asyncio
from collections.abc import Awaitable, Callable

from app.sqlgen.vanna_client import get_vanna

GenerateFn = Callable[[str, str], Awaitable[str]]


def _sync_generate(db_id: str, question: str) -> str:
    vn = get_vanna(db_id)
    sql = vn.generate_sql(question=question, allow_llm_to_see_data=False)
    return (sql or "").strip()


async def generate_with_vanna(db_id: str, question: str) -> str:
    return await asyncio.to_thread(_sync_generate, db_id, question)


generate_sql: GenerateFn = generate_with_vanna


def set_generate_sql(fn: GenerateFn) -> None:
    global generate_sql
    generate_sql = fn
