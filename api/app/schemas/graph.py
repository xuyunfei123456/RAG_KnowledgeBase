from pydantic import BaseModel


class GraphTypeOut(BaseModel):
    type: str
    count: int


class GraphSourceOut(BaseModel):
    filename: str
    snippet: str
    doc_id: str | None
    page: int | None
    deleted: bool = False


class GraphEntityOut(BaseModel):
    id: str
    entity_type: str
    description: str
    sources: list[GraphSourceOut]


class GraphEntityPageOut(BaseModel):
    items: list[GraphEntityOut]
    total: int


class GraphNeighborOut(BaseModel):
    id: str
    entity_type: str
    description: str
    relation: str
    sources: list[GraphSourceOut]


class GraphNeighborPageOut(BaseModel):
    items: list[GraphNeighborOut]
    total: int
