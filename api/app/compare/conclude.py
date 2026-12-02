# 根据有的腿写对比结论。缺侧写明，不编缺失侧事实。
from openai import AsyncOpenAI

from app.compare.protocol import CompareLeg
from app.compare.text import MISSING_LEG_TEXT
from app.config import settings

_SYSTEM = (
    "你在对比业务库数字和当前知识空间文档。"
    "只根据下面提供的那一侧写结论。"
    "某一侧标记为缺失时，结论必须写明缺了哪边，不要编那一侧的数字或架构。"
    "不要编造资料里没有的品名、销量和文档内容。"
)


def _client() -> AsyncOpenAI:
    return AsyncOpenAI(api_key=settings.llm_api_key, base_url=settings.llm_base_url)


def _side(title: str, leg: CompareLeg) -> str:
    if leg["missing"]:
        return title + "：缺失。" + (leg.get("note") or MISSING_LEG_TEXT)
    return title + "：\n" + (leg["answer"] or "")


async def conclude(question: str, sql_leg: CompareLeg, doc_leg: CompareLeg) -> str:
    missing = settings.missing_model_config()
    if missing:
        raise RuntimeError(missing)
    prompt = (
        "问题：" + question + "\n\n"
        + _side("业务库腿", sql_leg)
        + "\n\n"
        + _side("知识空间腿", doc_leg)
    )
    resp = await _client().chat.completions.create(
        model=settings.llm_model,
        temperature=0,
        messages=[
            {"role": "system", "content": _SYSTEM},
            {"role": "user", "content": prompt},
        ],
    )
    text = (resp.choices[0].message.content or "").strip()
    return text
