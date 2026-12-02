from lightrag.constants import GRAPH_FIELD_SEP
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Document
from app.parse.page_anchor import split_page_anchor
from app.repositories import documents as documents_repo
from app.repositories import graph as graph_repo
from app.services.errors import NotFoundError, RejectedError
from app.services.spaces import get_space

PAGE = 50
Q_MAX = 200


def _filename_to_id(docs: list[Document]) -> dict[str, str]:
    index: dict[str, str] = {}
    for doc in docs:
        if doc.filename not in index:
            index[doc.filename] = doc.id
    return index


def _entity_type(props: dict) -> str:
    value = props.get("entity_type")
    if value is None:
        return ""
    return str(value)


def _description(props: dict) -> str:
    value = props.get("description")
    if value is None:
        return ""
    return str(value)


def _sources(file_path: object, filename_to_id: dict[str, str], live_ids: set[str]) -> list[dict]:
    raw = str(file_path or "").strip()
    if not raw:
        return []
    sources: list[dict] = []
    seen: set[tuple[str, int | None]] = set()
    for part in raw.split(GRAPH_FIELD_SEP):
        piece = part.strip()
        if not piece or piece == "unknown_source":
            continue
        filename, page = split_page_anchor(piece)
        key = (filename, page)
        if key in seen:
            continue
        seen.add(key)
        doc_id = filename_to_id.get(filename)
        sources.append(
            {
                "filename": filename,
                "snippet": "",
                "doc_id": doc_id,
                "page": page,
                "deleted": bool(doc_id) and doc_id not in live_ids,
            }
        )
    return sources


def _entity_out(entity_id: str, props: dict, filename_to_id: dict[str, str], live_ids: set[str]) -> dict:
    return {
        "id": entity_id,
        "entity_type": _entity_type(props),
        "description": _description(props),
        "sources": _sources(props.get("file_path"), filename_to_id, live_ids),
    }


async def _ctx(db: AsyncSession, space_id: str) -> tuple[str, dict[str, str], set[str]]:
    space = await get_space(db, space_id)
    docs = await documents_repo.list_in_space(db, space_id)
    live_ids = {row.id for row in docs}
    return space.lightrag_workspace, _filename_to_id(docs), live_ids


def _page(limit: int, offset: int) -> tuple[int, int]:
    if offset < 0:
        raise RejectedError("offset 不能为负")
    if limit < 1 or limit > PAGE:
        raise RejectedError("limit 为 1 到 50")
    return limit, offset


def _q(raw: str | None) -> str:
    text = (raw or "").strip()
    if len(text) > Q_MAX:
        raise RejectedError("名称过长")
    return text


async def list_types(db: AsyncSession, space_id: str) -> list[dict]:
    workspace, _, _ = await _ctx(db, space_id)
    return await graph_repo.list_types(db, workspace)


async def list_entities(
    db: AsyncSession,
    space_id: str,
    entity_type: str | None,
    q: str | None,
    limit: int,
    offset: int,
) -> dict:
    limit, offset = _page(limit, offset)
    q = _q(q)
    if entity_type is None and not q:
        raise RejectedError("需要类型或名称")
    workspace, filename_to_id, live_ids = await _ctx(db, space_id)
    total = await graph_repo.count_entities(db, workspace, entity_type, q)
    rows = await graph_repo.list_entities(db, workspace, entity_type, q, limit, offset)
    items = [_entity_out(row["id"], row["properties"], filename_to_id, live_ids) for row in rows]
    return {"items": items, "total": total}


async def list_neighbors(
    db: AsyncSession,
    space_id: str,
    entity_id: str,
    neighbor_type: str | None,
    limit: int,
    offset: int,
) -> dict:
    entity_id = entity_id.strip()
    if not entity_id:
        raise RejectedError("实体不能为空")
    limit, offset = _page(limit, offset)
    workspace, filename_to_id, live_ids = await _ctx(db, space_id)
    if not await graph_repo.has_entity(db, workspace, entity_id):
        raise NotFoundError("实体不存在")
    total = await graph_repo.count_neighbors(db, workspace, entity_id, neighbor_type)
    rows = await graph_repo.list_neighbors(db, workspace, entity_id, neighbor_type, limit, offset)
    items = []
    for row in rows:
        item = _entity_out(row["id"], row["properties"], filename_to_id, live_ids)
        edge = row["edge"]
        item["relation"] = _description(edge)
        extra = _sources(edge.get("file_path"), filename_to_id, live_ids)
        seen = {(s["filename"], s["page"]) for s in item["sources"]}
        for src in extra:
            key = (src["filename"], src["page"])
            if key in seen:
                continue
            seen.add(key)
            item["sources"].append(src)
        items.append(item)
    return {"items": items, "total": total}
