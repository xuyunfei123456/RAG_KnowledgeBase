# 五种闭合问题类型。存库和 API 用这些字符串，不要用 mode。
from typing import Literal

LOOKUP = "局部取证"
DOC_THESIS = "单篇主旨"
SPACE_THESIS = "空间综合"
SQL = "纯 SQL"
COMPARE = "库表×知识库对比"

QuestionType = Literal["局部取证", "单篇主旨", "空间综合", "纯 SQL", "库表×知识库对比"]

ALL: tuple[QuestionType, ...] = (LOOKUP, DOC_THESIS, SPACE_THESIS, SQL, COMPARE)

# 工作面标题「本次：」后面的短名。
SURFACE_TITLE: dict[QuestionType, str] = {
    LOOKUP: "取证",
    DOC_THESIS: "单篇主旨",
    SPACE_THESIS: "空间综合",
    SQL: "纯 SQL",
    COMPARE: "对比",
}


def parse(raw: str) -> QuestionType:
    if raw in ALL:
        return raw  # type: ignore[return-value]
    raise ValueError("不是五种问题类型之一")


def surface_title(label: QuestionType) -> str:
    return SURFACE_TITLE[label]
