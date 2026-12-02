# 从库表腿结果抽品名。抽不到就空列表，不编造。
import json

from openai import AsyncOpenAI

from app.config import settings

_SYSTEM = (
    "从查询结果里抽出产品或商品名称。只输出 JSON："
    '{"products":["名称"]}。'
    "名称必须在结果原文中出现。没有品名则 products 为空数组。不要编造。"
)


def _client() -> AsyncOpenAI:
    return AsyncOpenAI(api_key=settings.llm_api_key, base_url=settings.llm_base_url)


def _blob(evidence: dict) -> str:
    return json.dumps(
        {"sql": evidence.get("sql"), "rows": evidence.get("rows") or []},
        ensure_ascii=False,
    )


async def extract_products(question: str, evidence: dict) -> list[str]:
    rows = evidence.get("rows") or []
    if not rows:
        return []
    missing = settings.missing_model_config()
    if missing:
        raise RuntimeError(missing)
    blob = _blob(evidence)
    resp = await _client().chat.completions.create(
        model=settings.llm_model,
        temperature=0,
        messages=[
            {"role": "system", "content": _SYSTEM},
            {"role": "user", "content": "问题：" + question + "\n结果：" + blob},
        ],
        response_format={"type": "json_object"},
    )
    raw = (resp.choices[0].message.content or "").strip()
    data = json.loads(raw)
    names = data.get("products") or []
    if not isinstance(names, list):
        return []
    kept: list[str] = []
    for item in names:
        name = str(item).strip()
        if name and name in blob and name not in kept:
            kept.append(name)
    return kept
