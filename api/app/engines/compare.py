# 库表×知识库对比工作面：固定图跑完后输出两腿、缺腿与结论。
from collections.abc import AsyncIterator

from app.compare.graph import compiled, initial, snapshot
from app.compare.protocol import payload


def _compare_event(state: dict) -> dict:
    body = snapshot(state)
    return {"type": "compare", "compare": body}


def _node_name(raw) -> str:
    if isinstance(raw, tuple) and raw:
        return str(raw[-1])
    return str(raw)


async def stream_compare(
    *,
    workspace: str,
    question: str,
    current_biz_db_id: str | None,
    filename_to_id: dict[str, str],
    has_ready: bool,
) -> AsyncIterator[dict]:
    state = initial(
        question=question,
        current_biz_db_id=current_biz_db_id,
        workspace=workspace,
        has_ready=has_ready,
        filename_to_id=filename_to_id,
    )
    merged: dict = dict(state)
    yield {"type": "stage", "stage": "comparing_legs"}
    async for event in compiled().astream(state, stream_mode="updates"):
        if not isinstance(event, dict):
            continue
        for node, update in event.items():
            if not isinstance(update, dict):
                continue
            merged.update(update)
            name = _node_name(node)
            if name == "parallel_ab":
                evidence = merged.get("data_evidence")
                if evidence:
                    if evidence.get("columns"):
                        yield {
                            "type": "sql_table",
                            "columns": evidence["columns"],
                            "rows": evidence.get("rows") or [],
                        }
                    yield {"type": "data_evidence", "data_evidence": evidence}
                yield _compare_event(merged)
                if merged.get("products"):
                    yield {"type": "stage", "stage": "comparing_product"}
                else:
                    yield {"type": "stage", "stage": "generating_compare"}
            elif name == "followup_c":
                sources = merged.get("sources") or []
                if sources:
                    yield {"type": "sources", "sources": sources}
                yield _compare_event(merged)
                yield {"type": "stage", "stage": "generating_compare"}
            elif name == "conclude":
                conclusion = (merged.get("conclusion") or "").strip()
                if conclusion:
                    yield {"type": "token", "text": conclusion}
                yield _compare_event(merged)

    body = snapshot(merged)
    conclusion = body["conclusion"] or (merged.get("conclusion") or "").strip()
    compare = payload(body["sql_leg"], body["doc_leg"], conclusion)
    yield {
        "type": "finish",
        "answer": conclusion,
        "sources": merged.get("sources") or [],
        "data_evidence": merged.get("data_evidence"),
        "compare": compare,
    }
