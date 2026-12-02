# 对比图两腿与结论的产品结构。
from typing import TypedDict

from app.compare.text import MISSING_LEG_TEXT


class CompareLeg(TypedDict):
    answer: str
    missing: bool
    note: str | None


class CompareResult(TypedDict):
    sql_leg: CompareLeg
    doc_leg: CompareLeg
    conclusion: str


def missing_leg(note: str | None = None) -> CompareLeg:
    return {"answer": "", "missing": True, "note": note or MISSING_LEG_TEXT}


def payload(sql_leg: CompareLeg, doc_leg: CompareLeg, conclusion: str) -> CompareResult:
    return {"sql_leg": sql_leg, "doc_leg": doc_leg, "conclusion": conclusion}
