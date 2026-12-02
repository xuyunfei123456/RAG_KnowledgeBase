from app.models import Document
from app.parse.page_anchor import split_page_anchor


def filename_to_id(docs: list[Document]) -> dict[str, str]:
    # list_in_space 已按 created_at 降序，同名取最新一份。
    index: dict[str, str] = {}
    for doc in docs:
        if doc.filename not in index:
            index[doc.filename] = doc.id
    return index


def sources_from_chunks(chunks: list[dict], filename_to_id: dict[str, str]) -> list[dict]:
    sources: list[dict] = []
    for chunk in chunks:
        content = (chunk.get("content") or "").strip()
        if not content:
            continue
        raw = (chunk.get("file_path") or "").strip()
        filename, page = split_page_anchor(raw) if raw else ("", None)
        sources.append(
            {
                "filename": filename,
                "snippet": content,
                "doc_id": filename_to_id.get(filename),
                "page": page,
            }
        )
    return sources
