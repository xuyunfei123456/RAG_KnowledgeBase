# 低于阈值时，用现有生成模型结构化五选一。
import json

from openai import AsyncOpenAI

from app.config import settings
from app.question_types import ALL, QuestionType, parse
from app.router.protocol import Classified

_SYSTEM = (
    "你是企业内部问答的分流器。根据用户这一问，只输出一个 JSON："
    '{"label":"<五种之一>"}。五种是：'
    + "、".join(ALL)
    + "。条款/事实/谁批/哪一页 → 局部取证；"
    "点名或针对一份文档的主旨 → 单篇主旨；"
    "概括当前空间、未点名文档 → 空间综合；"
    "只要数字、名单、库存、周转 → 纯 SQL；"
    "既要库表数字又要文档依据 → 库表×知识库对比。"
    "不要解释。"
)


def _client() -> AsyncOpenAI:
    return AsyncOpenAI(api_key=settings.llm_api_key, base_url=settings.llm_base_url)


async def classify_with_llm(question: str) -> Classified:
    missing = settings.missing_model_config()
    if missing:
        raise RuntimeError(missing)
    client = _client()
    resp = await client.chat.completions.create(
        model=settings.llm_model,
        temperature=0,
        messages=[
            {"role": "system", "content": _SYSTEM},
            {"role": "user", "content": question},
        ],
        response_format={"type": "json_object"},
    )
    raw = (resp.choices[0].message.content or "").strip()
    data = json.loads(raw)
    label: QuestionType = parse(str(data.get("label") or ""))
    return Classified(label=label, confidence=None, via="llm")
