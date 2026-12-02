import type { Source } from "@/api";

/** 一条原文依据。删除态是它的 state。 */
export function SourceCitation({ src }: { src: Source }) {
  const title = src.page && src.page > 0 ? src.filename + "  p." + src.page : src.filename;
  return (
    <>
      <div className="source-name" title={src.filename}>
        {src.deleted ? "原文已删除" : title}
      </div>
      {src.deleted ? (
        <div className="source-gone" title={src.filename}>
          {title}
        </div>
      ) : null}
      <div className="source-snip">{src.snippet}</div>
    </>
  );
}
