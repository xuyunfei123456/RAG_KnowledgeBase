from dataclasses import dataclass
from typing import Protocol

from app.question_types import QuestionType


@dataclass(frozen=True)
class Classified:
    label: QuestionType
    confidence: float | None
    via: str  # semantic | llm


class QuestionClassifier(Protocol):
    async def classify(self, question: str) -> Classified: ...
