import { FormEvent, useEffect, useState } from "react";
import * as api from "@/api";
import type { GraphEntity, GraphNeighbor, GraphType, Source, Space } from "@/api";

const PAGE = 50;

const TYPE_TEXT: Record<string, string> = {
  person: "人",
  creature: "生物",
  organization: "组织",
  location: "地点",
  event: "事件",
  concept: "概念",
  method: "方法",
  content: "作品",
  data: "数据",
  artifact: "制品",
  naturalobject: "自然物",
  other: "其他",
  "": "未标注",
};

function typeLabel(t: string): string {
  return Object.hasOwn(TYPE_TEXT, t) ? TYPE_TEXT[t] : t;
}

export function Graph({ space }: { space: Space | null }) {
  const [types, setTypes] = useState<GraphType[]>([]);
  const [type, setType] = useState<string | null>(null);
  const [qInput, setQInput] = useState("");
  const [q, setQ] = useState("");
  const [entityId, setEntityId] = useState<string | null>(null);
  const [items, setItems] = useState<(GraphEntity | GraphNeighbor)[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setTypes([]);
    setType(null);
    setQInput("");
    setQ("");
    setEntityId(null);
    setItems([]);
    setTotal(0);
    setOffset(0);
    setError("");
    if (!space) return;
    let cancelled = false;
    api
      .listGraphTypes(space.id)
      .then((list) => {
        if (cancelled) return;
        setTypes(list);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "加载类型失败");
      });
    return () => {
      cancelled = true;
    };
  }, [space?.id]);

  useEffect(() => {
    if (!space) return;
    if (!entityId && type === null && !q) {
      setItems([]);
      setTotal(0);
      return;
    }
    const spaceId = space.id;
    let cancelled = false;
    setLoading(true);
    setError("");
    const req = entityId
      ? api.listGraphNeighbors(spaceId, entityId, { type, limit: PAGE, offset })
      : api.listGraphEntities(spaceId, { type, q, limit: PAGE, offset });
    req
      .then((page) => {
        if (cancelled) return;
        setItems(page.items);
        setTotal(page.total);
      })
      .catch((err) => {
        if (cancelled) return;
        setItems([]);
        setTotal(0);
        setError(err instanceof Error ? err.message : "加载图谱失败");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [space?.id, type, q, entityId, offset]);

  function pickType(next: string) {
    setOffset(0);
    setType((cur) => (cur === next ? null : next));
  }

  function onSearch(e: FormEvent) {
    e.preventDefault();
    setEntityId(null);
    setOffset(0);
    setQ(qInput.trim());
  }

  function openEntity(id: string) {
    setOffset(0);
    setEntityId(id);
  }

  function onSource(src: Source) {
    if (!space || src.deleted || !src.doc_id) return;
    api.openOriginal(space.id, src.doc_id, src.page ?? undefined);
  }

  if (!space) return <p className="empty">先创建一个知识空间</p>;

  const from = total === 0 ? 0 : offset + 1;
  const to = Math.min(offset + PAGE, total);

  return (
    <div className="pane">
      {entityId ? (
        <div className="graph-bar">
          <button type="button" className="ghost" onClick={() => { setEntityId(null); setOffset(0); }}>
            返回
          </button>
          <span className="graph-focus" title={entityId}>
            {entityId}
          </span>
        </div>
      ) : (
        <form className="inline" onSubmit={onSearch}>
          <input
            value={qInput}
            onChange={(e) => setQInput(e.target.value)}
            placeholder="搜索名称"
            maxLength={200}
          />
          <button type="submit" className="primary">
            搜索
          </button>
        </form>
      )}
      {types.length > 0 ? (
        <div className="graph-types">
          {types.map((row) => (
            <button
              type="button"
              key={row.type === "" ? "__empty__" : row.type}
              className={type === row.type ? "chip on" : "chip"}
              onClick={() => pickType(row.type)}
            >
              {typeLabel(row.type)} {row.count}
            </button>
          ))}
        </div>
      ) : null}
      {error ? <p className="error doc-err">{error}</p> : null}
      <div className="pane-body">
        {loading && items.length === 0 ? <p className="empty">加载中</p> : null}
        {!loading && types.length === 0 ? <p className="empty">这个空间还没有图谱</p> : null}
        {!loading && types.length > 0 && !entityId && type === null && !q ? (
          <p className="empty">选择类型或搜索名称</p>
        ) : null}
        {!loading && types.length > 0 && (entityId || type !== null || q) && total === 0 ? (
          <p className="empty">{entityId ? "没有关联实体" : "没有匹配的实体"}</p>
        ) : null}
        {items.map((row) => (
          <div key={row.id} className="graph-item">
            <button type="button" className="graph-name" onClick={() => openEntity(row.id)}>
              {row.id}
            </button>
            <div className="graph-meta">
              {typeLabel(row.entity_type)}
              {"relation" in row && row.relation ? <span>{row.relation}</span> : null}
            </div>
            {row.description ? <div className="graph-desc">{row.description}</div> : null}
            {row.sources.length > 0 ? (
              <ul className="graph-sources">
                {row.sources.map((src, i) => (
                  <li key={row.id + "-src-" + i}>
                    {src.doc_id && !src.deleted ? (
                      <button type="button" className="ghost" onClick={() => onSource(src)}>
                        <SourceTitle src={src} />
                      </button>
                    ) : (
                      <span className="graph-src-gone">
                        {src.deleted ? "原文已删除" : src.filename}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ))}
      </div>
      {total > 0 ? (
        <div className="graph-page">
          <span>
            {from}-{to} / {total}
          </span>
          <button
            type="button"
            className="ghost"
            disabled={offset === 0 || loading}
            onClick={() => setOffset(Math.max(0, offset - PAGE))}
          >
            上一页
          </button>
          <button
            type="button"
            className="ghost"
            disabled={offset + PAGE >= total || loading}
            onClick={() => setOffset(offset + PAGE)}
          >
            下一页
          </button>
        </div>
      ) : null}
    </div>
  );
}

function SourceTitle({ src }: { src: Source }) {
  return src.page && src.page > 0 ? src.filename + " 第" + src.page + "页" : src.filename;
}
