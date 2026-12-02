# 固定对比图：并行 A（库表）与 B（当前空间），有品名再 C，最后 D。
import asyncio
from typing import TypedDict

from langgraph.graph import END, START, StateGraph

from app.compare.conclude import conclude
from app.compare.doc_leg import as_leg, merge_doc_legs, run_doc_leg
from app.compare.products import extract_products
from app.compare.protocol import CompareLeg, payload
from app.compare.sql_leg import run_sql_leg


class CompareState(TypedDict):
    question: str
    current_biz_db_id: str | None
    workspace: str
    has_ready: bool
    filename_to_id: dict[str, str]
    sql_leg: CompareLeg
    doc_b: dict
    doc_leg: dict
    products: list[str]
    data_evidence: dict | None
    sources: list
    conclusion: str


async def parallel_ab(state: CompareState) -> dict:
    sql_task = asyncio.create_task(run_sql_leg(state["question"], state["current_biz_db_id"]))
    doc_task = asyncio.create_task(
        run_doc_leg(
            workspace=state["workspace"],
            question=state["question"],
            filename_to_id=state["filename_to_id"],
            has_ready=state["has_ready"],
        )
    )
    (sql_leg, evidence), doc_b = await asyncio.gather(sql_task, doc_task)
    products: list[str] = []
    if not sql_leg["missing"]:
        try:
            products = await extract_products(state["question"], evidence)
        except Exception:
            products = []
    return {
        "sql_leg": sql_leg,
        "data_evidence": evidence,
        "doc_b": doc_b,
        "products": products,
    }


async def followup_c(state: CompareState) -> dict:
    # 库表腿没有品名就跳过 C，不补造品名。
    if state["sql_leg"]["missing"] or not state["products"]:
        doc_leg = state["doc_b"]
        return {"doc_leg": doc_leg, "sources": doc_leg.get("sources") or []}
    follow_q = state["question"] + "\n品名：" + "、".join(state["products"])
    doc_c = await run_doc_leg(
        workspace=state["workspace"],
        question=follow_q,
        filename_to_id=state["filename_to_id"],
        has_ready=state["has_ready"],
    )
    doc_leg = merge_doc_legs(state["doc_b"], doc_c)
    return {"doc_leg": doc_leg, "sources": doc_leg.get("sources") or []}


async def conclude_node(state: CompareState) -> dict:
    text = await conclude(state["question"], state["sql_leg"], as_leg(state["doc_leg"]))
    return {"conclusion": text}


def _build():
    graph = StateGraph(CompareState)
    graph.add_node("parallel_ab", parallel_ab)
    graph.add_node("followup_c", followup_c)
    graph.add_node("conclude", conclude_node)
    graph.add_edge(START, "parallel_ab")
    graph.add_edge("parallel_ab", "followup_c")
    graph.add_edge("followup_c", "conclude")
    graph.add_edge("conclude", END)
    return graph.compile()


_compiled = None


def compiled():
    global _compiled
    if _compiled is None:
        _compiled = _build()
    return _compiled


def initial(
    *,
    question: str,
    current_biz_db_id: str | None,
    workspace: str,
    has_ready: bool,
    filename_to_id: dict[str, str],
) -> CompareState:
    empty: CompareLeg = {"answer": "", "missing": False, "note": None}
    return {
        "question": question,
        "current_biz_db_id": current_biz_db_id,
        "workspace": workspace,
        "has_ready": has_ready,
        "filename_to_id": filename_to_id,
        "sql_leg": empty,
        "doc_b": {},
        "doc_leg": {},
        "products": [],
        "data_evidence": None,
        "sources": [],
        "conclusion": "",
    }


def snapshot(state: dict) -> dict:
    sql_leg = state.get("sql_leg") or {"answer": "", "missing": False, "note": None}
    doc_raw = state.get("doc_leg") or state.get("doc_b") or {}
    doc_leg = as_leg(doc_raw) if doc_raw else {"answer": "", "missing": False, "note": None}
    return payload(sql_leg, doc_leg, state.get("conclusion") or "")
