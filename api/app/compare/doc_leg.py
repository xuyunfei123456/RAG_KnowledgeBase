# 对比图文档腿：当前空间 LightRAG mix。不跨空间。
from app.compare.protocol import CompareLeg, missing_leg
from app.compare.text import MISSING_LEG_TEXT
from app.lightrag.engine import mix_query
from app.qa import NOT_FOUND_TEXT, iter_token_text, sources_from_chunks


async def run_doc_leg(
    *,
    workspace: str,
    question: str,
    filename_to_id: dict[str, str],
    has_ready: bool,
    progress_callback=None,
) -> dict:
    if not has_ready:
        leg = missing_leg(NOT_FOUND_TEXT)
        return {**leg, "sources": []}

    try:
        payload = await mix_query(
            workspace,
            question,
            conversation_history=[],
            progress_callback=progress_callback,
        )
    except Exception:
        return {**missing_leg(MISSING_LEG_TEXT), "sources": []}
    sources = sources_from_chunks(payload.get("chunks") or [], filename_to_id)
    parts: list[str] = []
    tokens = payload.get("tokens")
    if tokens is not None:
        async for text in iter_token_text(tokens):
            parts.append(text)
        answer = "".join(parts).strip()
    else:
        answer = (payload.get("answer") or "").strip()
    if not sources or not answer or answer == NOT_FOUND_TEXT:
        return {**missing_leg(NOT_FOUND_TEXT), "sources": []}
    return {"answer": answer, "missing": False, "note": None, "sources": sources}


def merge_doc_legs(first: dict, second: dict) -> dict:
    if second.get("missing"):
        return first
    if first.get("missing"):
        return second
    sources = (first.get("sources") or []) + (second.get("sources") or [])
    answer = (first.get("answer") or "").strip()
    extra = (second.get("answer") or "").strip()
    if extra and extra not in answer:
        answer = (answer + "\n\n" + extra).strip()
    return {"answer": answer, "missing": False, "note": None, "sources": sources}


def as_leg(raw: dict) -> CompareLeg:
    if raw.get("missing"):
        return missing_leg(raw.get("note") or MISSING_LEG_TEXT)
    return {
        "answer": raw.get("answer") or "",
        "missing": False,
        "note": None,
    }
