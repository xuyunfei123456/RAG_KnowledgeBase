from dataclasses import dataclass


@dataclass(frozen=True)
class BizDatabase:
    id: str
    name: str
    url: str
