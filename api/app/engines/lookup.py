# 局部取证：现有 LightRAG mix。不在这里改检索算法。
import asyncio
from collections.abc import AsyncIterator

from app.lightrag.engine import mix_query
from app.qa import NOT_FOUND_TEXT, iter_token_text, sources_from_chunks
from app.services.errors import InternalError


async def stream_lookup(
    *,
    workspace: str,
    question: str,
    history: list[dict[str, str]],
    filename_to_id: dict[str, str],
    has_ready: bool,
) -> AsyncIterator[dict]:
    if not has_ready:
        yield {"type": "token", "text": NOT_FOUND_TEXT}
        yield {"type": "finish", "answer": NOT_FOUND_TEXT, "sources": []}
        return

    queue: asyncio.Queue[dict] = asyncio.Queue()

    async def on_progress(stage: str) -> None:
        await queue.put({"type": "stage", "stage": stage})

    async def run_mix() -> None:
        try:
            payload = await mix_query(
                workspace,
                question,
                conversation_history=history,
                progress_callback=on_progress,
            )
            await queue.put({"type": "ok", "result": payload})
        except Exception as exc:
            await queue.put({"type": "fail", "exc": exc})

    task = asyncio.create_task(run_mix())
    result: dict | None = None
    try:
        while True:
            item = await queue.get()
            kind = item["type"]
            if kind == "stage":
                yield {"type": "stage", "stage": item["stage"]}
                continue
            if kind == "fail":
                raise InternalError(str(item["exc"])) from item["exc"]
            result = item["result"]
            break
    finally:
        await task

    assert result is not None
    sources = sources_from_chunks(result.get("chunks") or [], filename_to_id)
    if not sources:
        yield {"type": "token", "text": NOT_FOUND_TEXT}
        yield {"type": "finish", "answer": NOT_FOUND_TEXT, "sources": []}
        return

    yield {"type": "sources", "sources": sources}

    parts: list[str] = []
    tokens = result.get("tokens")
    if tokens is not None:
        async for text in iter_token_text(tokens):
            parts.append(text)
            yield {"type": "token", "text": text}
        answer = "".join(parts).strip()
    else:
        answer = (result.get("answer") or "").strip()
        if answer:
            yield {"type": "token", "text": answer}

    if not answer or answer == NOT_FOUND_TEXT:
        yield {"type": "finish", "answer": NOT_FOUND_TEXT, "sources": []}
        return
    yield {"type": "finish", "answer": answer, "sources": sources}
