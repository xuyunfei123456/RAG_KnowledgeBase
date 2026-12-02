import type { ChatMessage, Source } from "@/api";
import { WorkSkeleton } from "@/components/composites/WorkSkeleton/WorkSkeleton";

export function ThesisSurface({
  question,
  message,
  asking,
  stage,
  onSource,
}: {
  question: string | null;
  message: ChatMessage | null;
  asking: boolean;
  stage: string;
  onSource: (src: Source) => void;
}) {
  const showSkel = asking && !message?.content;
  const paras = message?.sources ?? [];
  return (
    <div className="thesis-surface">
      {question ? <div className="sql-q">{question}</div> : null}
      {asking && stage && !message?.content ? <p className="chat-stage">{stage}</p> : null}
      {showSkel ? <WorkSkeleton /> : null}
      {message?.content ? <div className="sql-answer">{message.content}</div> : null}
      {paras.length > 0 ? (
        <div className="evidence">
          <div className="evidence-h">代表段落</div>
          <ul className="chat-sources">
            {paras.map((src, i) => (
              <li key={i}>
                {src.doc_id && !src.deleted ? (
                  <button type="button" className="source" onClick={() => onSource(src)}>
                    <ParaLabel src={src} />
                  </button>
                ) : (
                  <div className="source">
                    <ParaLabel src={src} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function ParaLabel({ src }: { src: Source }) {
  const name = src.deleted ? "原文已删除" : src.filename;
  return (
    <>
      <div className="source-name" title={src.filename}>
        {name}
      </div>
      {src.deleted ? (
        <div className="source-gone" title={src.filename}>
          {src.filename}
        </div>
      ) : null}
      <div className="source-snip">{src.snippet}</div>
    </>
  );
}
