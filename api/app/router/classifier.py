# 分流入口。测试时可替换 classify。
import asyncio
from collections.abc import Awaitable, Callable

from app.question_types import parse
from app.router.indexed import get_indexed_router
from app.router.llm_fallback import classify_with_llm
from app.router.protocol import Classified

ClassifyFn = Callable[[str], Awaitable[Classified]]


async def classify_semantic(question: str) -> Classified:
    router = await asyncio.to_thread(get_indexed_router)
    choice = await router.acall(question)
    name = choice.name
    if name:
        return Classified(label=parse(name), confidence=choice.confidence, via="semantic")
    return await classify_with_llm(question)


classify: ClassifyFn = classify_semantic


def set_classify(fn: ClassifyFn) -> None:
    global classify
    classify = fn
