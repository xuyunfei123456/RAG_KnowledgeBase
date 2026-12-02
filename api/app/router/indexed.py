# semantic-router IndexedRouter。构建时会 embed 全部例句。
from semantic_router import IndexedRouter, Route

from app.config import settings
from app.router.encoder import build_encoder
from app.router.utterances import UTTERANCES

_router: IndexedRouter | None = None


def get_indexed_router() -> IndexedRouter:
    global _router
    if _router is None:
        routes = [
            Route(name=name, utterances=texts) for name, texts in UTTERANCES.items()
        ]
        _router = IndexedRouter(
            encoder=build_encoder(),
            routes=routes,
            confidence_threshold=settings.router_confidence_threshold,
        )
    return _router
