# 在已登记业务库上执行只读 SQL。测试时可替换 execute_sql。
from collections.abc import Callable
from datetime import date, datetime
from decimal import Decimal
from urllib.parse import urlparse

from sqlalchemy import create_engine, text
from sqlalchemy.exc import OperationalError

from app.bizdb.protocol import BizDatabase

ROW_LIMIT = 200


def _jsonable(value):
    if isinstance(value, Decimal):
        return float(value)
    if isinstance(value, (datetime, date)):
        return value.isoformat()
    if isinstance(value, bytes):
        return value.decode("utf-8", "replace")
    return value


def _kind(values: list) -> str:
    for value in values:
        if value is None:
            continue
        if isinstance(value, bool):
            return "text"
        if isinstance(value, (int, float, Decimal)):
            return "number"
        return "text"
    return "text"


def _unreachable(db: BizDatabase) -> str:
    parsed = urlparse(db.url)
    host = parsed.hostname or "?"
    port = parsed.port or 3306
    return "业务库「" + db.name + "」连不上 " + host + ":" + str(port) + "。检查实例是否在跑、安全组是否放行本机。"


def execute_on(db: BizDatabase, sql: str) -> dict:
    engine = create_engine(db.url, pool_pre_ping=True, connect_args={"connect_timeout": 5})
    try:
        with engine.connect() as conn:
            result = conn.execute(text(sql))
            names = list(result.keys())
            raw_rows = result.fetchmany(ROW_LIMIT)
    except OperationalError as exc:
        raise RuntimeError(_unreachable(db)) from exc
    finally:
        engine.dispose()
    rows = [{name: _jsonable(row[i]) for i, name in enumerate(names)} for row in raw_rows]
    columns = [{"name": name, "kind": _kind([row[name] for row in rows])} for name in names]
    return {"columns": columns, "rows": rows}


ExecuteFn = Callable[[BizDatabase, str], dict]
execute_sql: ExecuteFn = execute_on


def set_execute_sql(fn: ExecuteFn) -> None:
    global execute_sql
    execute_sql = fn
