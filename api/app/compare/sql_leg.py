# 对比图库表腿：Vanna 生成、只读检查、执行。不走纯 SQL 工作面。
import asyncio

from app.bizdb import execute as biz_exec
from app.bizdb.readonly import is_readonly_sql, is_write_question
from app.bizdb.resolve import resolve
from app.compare.protocol import CompareLeg, missing_leg
from app.compare.text import MISSING_LEG_TEXT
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


async def run_sql_leg(question: str, current_biz_db_id: str | None) -> tuple[CompareLeg, dict]:
    target = resolve(question, current_biz_db_id)
    if target is None:
        return missing_leg(CANNOT_QUERY_TEXT), _evidence(None, None, False)

    try:
        sql = await sqlgen.generate_sql(target.id, question)
    except Exception:
        return missing_leg(MISSING_LEG_TEXT), _evidence(None, None, False)
    if is_write_question(question) or not is_readonly_sql(sql):
        return missing_leg(READONLY_REFUSED_TEXT), _evidence(sql, None, False)

    try:
        table = await asyncio.to_thread(biz_exec.execute_sql, target, sql)
    except RuntimeError as exc:
        return missing_leg(str(exc)), _evidence(sql, None, False)
    except Exception:
        return missing_leg(MISSING_LEG_TEXT), _evidence(sql, None, False)

    evidence = _evidence(sql, table, True)
    if not table["rows"]:
        return missing_leg(NO_SQL_ROWS_TEXT), evidence
    return {"answer": _brief(table), "missing": False, "note": None}, evidence
