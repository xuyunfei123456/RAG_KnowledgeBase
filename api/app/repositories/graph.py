# 图谱列举：直接查 LightRAG 的节点/边表，不走 mix、不分页灌整图。
from typing import Any

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

NAMESPACE = "chunk_entity_relation"


def _type_sql(entity_type: str | None) -> tuple[str, dict[str, str]]:
    if entity_type is None:
        return "", {}
    if entity_type == "":
        return (
            " AND (properties->>'entity_type' IS NULL OR properties->>'entity_type' = '')",
            {},
        )
    return " AND properties->>'entity_type' = :entity_type", {"entity_type": entity_type}


def _escape_like(value: str) -> str:
    return value.replace("#", "##").replace("%", "#%").replace("_", "#_")


async def list_types(db: AsyncSession, workspace: str) -> list[dict[str, Any]]:
    rows = (
        await db.execute(
            text(
                """
                SELECT COALESCE(NULLIF(properties->>'entity_type', ''), '') AS entity_type,
                       COUNT(*)::int AS n
                FROM lightrag_graph_nodes
                WHERE workspace = :ws AND namespace = :ns
                GROUP BY 1
                ORDER BY n DESC, entity_type
                """
            ),
            {"ws": workspace, "ns": NAMESPACE},
        )
    ).mappings()
    return [{"type": row["entity_type"], "count": row["n"]} for row in rows]


async def count_entities(
    db: AsyncSession, workspace: str, entity_type: str | None, q: str
) -> int:
    type_sql, type_params = _type_sql(entity_type)
    params: dict[str, Any] = {"ws": workspace, "ns": NAMESPACE, **type_params}
    q_sql = ""
    if q:
        params["contains"] = "%" + _escape_like(q.lower()) + "%"
        q_sql = " AND LOWER(id) LIKE :contains ESCAPE '#'"
    n = await db.scalar(
        text(
            "SELECT COUNT(*)::int FROM lightrag_graph_nodes"
            " WHERE workspace = :ws AND namespace = :ns"
            + type_sql
            + q_sql
        ),
        params,
    )
    return int(n or 0)


async def list_entities(
    db: AsyncSession,
    workspace: str,
    entity_type: str | None,
    q: str,
    limit: int,
    offset: int,
) -> list[dict[str, Any]]:
    type_sql, type_params = _type_sql(entity_type)
    params: dict[str, Any] = {
        "ws": workspace,
        "ns": NAMESPACE,
        "limit": limit,
        "offset": offset,
        **type_params,
    }
    if q:
        lowered = q.lower()
        escaped = _escape_like(lowered)
        params.update(
            {
                "q_exact": lowered,
                "prefix": escaped + "%",
                "word": "% " + escaped + "%",
                "underscore": "%#_" + escaped + "%",
                "contains": "%" + escaped + "%",
            }
        )
        sql = text(
            """
            SELECT id, properties
            FROM (
                SELECT id, properties,
                       CASE
                           WHEN LOWER(id) = :q_exact THEN 1000
                           WHEN LOWER(id) LIKE :prefix ESCAPE '#' THEN 500
                           ELSE 100 - LENGTH(id)
                                + CASE
                                      WHEN LOWER(id) LIKE :word ESCAPE '#'
                                        OR LOWER(id) LIKE :underscore ESCAPE '#'
                                      THEN 50
                                      ELSE 0
                                  END
                       END AS score
                FROM lightrag_graph_nodes
                WHERE workspace = :ws AND namespace = :ns
                  AND LOWER(id) LIKE :contains ESCAPE '#'
            """
            + type_sql
            + """
            ) scored
            ORDER BY score DESC, id COLLATE "C" ASC
            LIMIT :limit OFFSET :offset
            """
        )
    else:
        sql = text(
            """
            SELECT id, properties
            FROM lightrag_graph_nodes
            WHERE workspace = :ws AND namespace = :ns
            """
            + type_sql
            + """
            ORDER BY id COLLATE "C"
            LIMIT :limit OFFSET :offset
            """
        )
    rows = (await db.execute(sql, params)).mappings()
    return [{"id": row["id"], "properties": row["properties"] or {}} for row in rows]


async def has_entity(db: AsyncSession, workspace: str, entity_id: str) -> bool:
    n = await db.scalar(
        text(
            "SELECT 1 FROM lightrag_graph_nodes"
            " WHERE workspace = :ws AND namespace = :ns AND id = :id"
        ),
        {"ws": workspace, "ns": NAMESPACE, "id": entity_id},
    )
    return n is not None


async def count_neighbors(
    db: AsyncSession, workspace: str, entity_id: str, neighbor_type: str | None
) -> int:
    type_sql, type_params = _neighbor_type_sql(neighbor_type)
    n = await db.scalar(
        text(
            """
            SELECT COUNT(*)::int
            FROM lightrag_graph_edges e
            JOIN lightrag_graph_nodes n
              ON n.workspace = e.workspace AND n.namespace = e.namespace
             AND n.id = CASE WHEN e.src_id = :id THEN e.tgt_id ELSE e.src_id END
            WHERE e.workspace = :ws AND e.namespace = :ns
              AND (e.src_id = :id OR e.tgt_id = :id)
            """
            + type_sql
        ),
        {"ws": workspace, "ns": NAMESPACE, "id": entity_id, **type_params},
    )
    return int(n or 0)


async def list_neighbors(
    db: AsyncSession,
    workspace: str,
    entity_id: str,
    neighbor_type: str | None,
    limit: int,
    offset: int,
) -> list[dict[str, Any]]:
    type_sql, type_params = _neighbor_type_sql(neighbor_type)
    rows = (
        await db.execute(
            text(
                """
                SELECT n.id AS neighbor_id, n.properties AS neighbor_props, e.properties AS edge_props
                FROM lightrag_graph_edges e
                JOIN lightrag_graph_nodes n
                  ON n.workspace = e.workspace AND n.namespace = e.namespace
                 AND n.id = CASE WHEN e.src_id = :id THEN e.tgt_id ELSE e.src_id END
                WHERE e.workspace = :ws AND e.namespace = :ns
                  AND (e.src_id = :id OR e.tgt_id = :id)
                """
                + type_sql
                + """
                ORDER BY n.id COLLATE "C"
                LIMIT :limit OFFSET :offset
                """
            ),
            {
                "ws": workspace,
                "ns": NAMESPACE,
                "id": entity_id,
                "limit": limit,
                "offset": offset,
                **type_params,
            },
        )
    ).mappings()
    return [
        {
            "id": row["neighbor_id"],
            "properties": row["neighbor_props"] or {},
            "edge": row["edge_props"] or {},
        }
        for row in rows
    ]


def _neighbor_type_sql(entity_type: str | None) -> tuple[str, dict[str, str]]:
    if entity_type is None:
        return "", {}
    if entity_type == "":
        return (
            " AND (n.properties->>'entity_type' IS NULL OR n.properties->>'entity_type' = '')",
            {},
        )
    return " AND n.properties->>'entity_type' = :entity_type", {"entity_type": entity_type}
