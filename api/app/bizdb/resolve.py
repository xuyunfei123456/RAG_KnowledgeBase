# 这一问打哪一个业务库：问题点名盖过顶栏当前库。
from app.bizdb.catalog import list_registered
from app.bizdb.protocol import BizDatabase


def named_in_question(question: str) -> BizDatabase | None:
    ranked = sorted(list_registered(), key=lambda db: len(db.name), reverse=True)
    for db in ranked:
        if db.name and db.name in question:
            return db
    return None


def resolve(question: str, current_biz_db_id: str | None) -> BizDatabase | None:
    named = named_in_question(question)
    if named is not None:
        return named
    registered = list_registered()
    if not registered:
        return None
    if current_biz_db_id:
        for db in registered:
            if db.id == current_biz_db_id:
                return db
    return registered[0]
