# 纯 SQL 工作面：生成语句、只读检查、执行、数据依据。
import asyncio
from collections.abc import AsyncIterator

from app.bizdb import execute as biz_exec
from app.bizdb.readonly import is_readonly_sql, is_write_question
from app.bizdb.resolve import resolve
from app.qa.sql_text import CANNOT_QUERY_TEXT, NO_SQL_ROWS_TEXT, READONLY_REFUSED_TEXT
from app.sqlgen import generate as sqlgen


def _evidence(sql: str | None, table: dict | None, executed: bool) -> dict:
    table = table or {"columns": [], "rows": []}
    return {
        "sql": sql,
        "columns": table["columns"],
        "rows": table["rows"],
        "executed": executed,
    }


def _brief(table: dict) -> str:
    rows = table["rows"]
    columns = table["columns"]
    if not rows:
        return NO_SQL_ROWS_TEXT
    names = [c["name"] for c in columns]
    if len(rows) == 1 and len(names) == 1:
        return str(rows[0][names[0]])
    if len(rows) == 1:
        return "；".join(f"{name} {rows[0][name]}" for name in names)
    return "查询到 " + str(len(rows)) + " 行。"


async def stream_sql(question: str, current_biz_db_id: str | None) -> AsyncIterator[dict]:
    target = resolve(question, current_biz_db_id)
    if target is None:
        yield {"type": "token", "text": CANNOT_QUERY_TEXT}
        yield {
            "type": "finish",
            "answer": CANNOT_QUERY_TEXT,
            "sources": [],
            "data_evidence": _evidence(None, None, False),
        }
        return

    yield {"type": "stage", "stage": "generating_sql"}
    sql = await sqlgen.generate_sql(target.id, question)

    if is_write_question(question) or not is_readonly_sql(sql):
        yield {"type": "data_evidence", "data_evidence": _evidence(sql, None, False)}
        yield {"type": "token", "text": READONLY_REFUSED_TEXT}
        yield {
            "type": "finish",
            "answer": READONLY_REFUSED_TEXT,
            "sources": [],
            "data_evidence": _evidence(sql, None, False),
        }
        return

    yield {"type": "stage", "stage": "executing_sql"}
    try:
        table = await asyncio.to_thread(biz_exec.execute_sql, target, sql)
    except RuntimeError as exc:
        text = str(exc)
        evidence = _evidence(sql, None, False)
        yield {"type": "data_evidence", "data_evidence": evidence}
        yield {"type": "token", "text": text}
        yield {"type": "finish", "answer": text, "sources": [], "data_evidence": evidence}
        return
    evidence = _evidence(sql, table, True)
    yield {"type": "sql_table", "columns": table["columns"], "rows": table["rows"]}
    yield {"type": "data_evidence", "data_evidence": evidence}
    answer = _brief(table)
    yield {"type": "token", "text": answer}
    yield {"type": "finish", "answer": answer, "sources": [], "data_evidence": evidence}
