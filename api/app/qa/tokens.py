from collections.abc import AsyncIterator
from typing import Any


async def iter_token_text(tokens: Any) -> AsyncIterator[str]:
    async for piece in tokens:
        if not piece:
            continue
        yield piece if isinstance(piece, str) else str(piece)
