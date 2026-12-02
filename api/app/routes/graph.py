from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import get_db
from app.models import Account
from app.schemas.graph import (
    GraphEntityPageOut,
    GraphNeighborPageOut,
    GraphTypeOut,
)
from app.security import current_account
from app.services import graph as graph_service

router = APIRouter(prefix="/api/spaces/{space_id}/graph", tags=["图谱"])


@router.get("/types", response_model=list[GraphTypeOut])
async def list_types(
    space_id: str,
    db: AsyncSession = Depends(get_db),
    _account: Account = Depends(current_account),
):
    return await graph_service.list_types(db, space_id)


@router.get("/entities", response_model=GraphEntityPageOut)
async def list_entities(
    space_id: str,
    db: AsyncSession = Depends(get_db),
    _account: Account = Depends(current_account),
    entity_type: str | None = Query(None, alias="type"),
    q: str | None = None,
    limit: int = 50,
    offset: int = 0,
):
    return await graph_service.list_entities(db, space_id, entity_type, q, limit, offset)


@router.get("/entities/{entity_id}/neighbors", response_model=GraphNeighborPageOut)
async def list_neighbors(
    space_id: str,
    entity_id: str,
    db: AsyncSession = Depends(get_db),
    _account: Account = Depends(current_account),
    neighbor_type: str | None = Query(None, alias="type"),
    limit: int = 50,
    offset: int = 0,
):
    return await graph_service.list_neighbors(
        db, space_id, entity_id, neighbor_type, limit, offset
    )
