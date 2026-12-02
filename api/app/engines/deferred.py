# 本批次尚未接通的问题类型。不拿 mix 冒充。
from collections.abc import AsyncIterator

from app.question_types import QuestionType, surface_title

_MSG = "「{title}」工作面尚未接通。这一问已按问题类型分流，引擎在后续批次接入。"


async def stream_deferred(label: QuestionType) -> AsyncIterator[dict]:
    text = _MSG.format(title=surface_title(label))
    yield {"type": "token", "text": text}
    yield {"type": "finish", "answer": text, "sources": []}
