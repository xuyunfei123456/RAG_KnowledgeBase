# Encoder 复用产品已配置的 OpenAI 兼容 embedding，不另开密钥。
from typing import List

from semantic_router.encoders.openai import OpenAIEncoder, batch_docs

from app.config import settings

# 当前 embedding 供应商单次最多 25 条。
_BATCH = 25


class ProductOpenAIEncoder(OpenAIEncoder):
    def __call__(self, docs: List[str], truncate: bool = True) -> List[List[float]]:
        if self._client is None:
            raise ValueError("OpenAI client is not initialized.")
        self._validate_docs(docs)
        if truncate:
            docs = [self._truncate(doc) for doc in docs]
        embeddings: List[List[float]] = []
        for batch in batch_docs(docs, size=_BATCH):
            embeddings.extend(self._embed_batch(batch))
        return embeddings

    async def acall(self, docs: List[str], truncate: bool = True) -> List[List[float]]:
        if self._async_client is None:
            raise ValueError("OpenAI async client is not initialized.")
        self._validate_docs(docs)
        if truncate:
            docs = [self._truncate(doc) for doc in docs]
        embeddings: List[List[float]] = []
        for batch in batch_docs(docs, size=_BATCH):
            embeddings.extend(await self._aembed_batch(batch))
        return embeddings


def build_encoder() -> ProductOpenAIEncoder:
    missing = settings.missing_model_config()
    if missing:
        raise RuntimeError(missing)
    return ProductOpenAIEncoder(
        name=settings.embedding_model,
        openai_base_url=settings.embedding_base_url,
        openai_api_key=settings.embedding_api_key,
    )
