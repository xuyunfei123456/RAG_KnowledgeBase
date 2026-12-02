# 产品层只读：只允许单条 SELECT / WITH。
import re

import sqlparse

_WRITE_IN_QUESTION = (
    "改成",
    "改为",
    "更新为",
    "删掉",
    "清空表",
    "truncate",
    "drop table",
    "insert into",
    "delete from",
    "update ",
)
_WRITE_IN_SQL = re.compile(
    r"\b(insert|update|delete|alter|drop|create|truncate|grant|revoke)\b",
    re.I,
)
_LOCK = re.compile(r"\bfor\s+update\b|\binto\s+(outfile|dumpfile)\b", re.I)


def is_write_question(question: str) -> bool:
    text = question.strip().lower()
    return any(mark.lower() in text for mark in _WRITE_IN_QUESTION)


def is_readonly_sql(sql: str) -> bool:
    cleaned = sqlparse.format(sql, strip_comments=True).strip().rstrip(";")
    parts = [p.strip() for p in sqlparse.split(cleaned) if p.strip()]
    if len(parts) != 1:
        return False
    stmt = parts[0].lstrip("(").strip()
    if not stmt:
        return False
    first = stmt.split()[0].upper()
    if first not in {"SELECT", "WITH"}:
        return False
    if _LOCK.search(stmt) or _WRITE_IN_SQL.search(stmt):
        return False
    return True
