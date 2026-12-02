from pydantic import BaseModel


class BizDbOut(BaseModel):
    id: str
    name: str
