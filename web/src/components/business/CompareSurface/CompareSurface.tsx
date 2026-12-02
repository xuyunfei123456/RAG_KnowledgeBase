import type { ChatMessage, CompareLeg, Source } from "@/api";
import { SourceCitation } from "@/components/business/SourceCitation/SourceCitation";
import { DataEvidenceBlock, ResultTable } from "@/components/business/SqlSurface/SqlSurface";
import { CompareSkeleton } from "@/components/composites/WorkSkeleton/CompareSkeleton";

const MISSING = "这一侧没有查到 / 没有依据";

export function CompareSurface({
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
  const compare = message?.compare ?? null;
  const evidence = message?.data_evidence ?? null;
  const sources = message?.sources ?? [];
  const conclusion = message?.content || compare?.conclusion || "";
  const showSkel = asking && !compare && !conclusion;
  return (
    <div className="compare-surface">
      {question ? <div className="sql-q">{question}</div> : null}
      {asking && stage && showSkel ? <p className="chat-stage">{stage}</p> : null}
      {showSkel ? <CompareSkeleton /> : null}
      {showSkel ? null : (
        <>
          <div className="compare-legs">
            <div className="compare-leg">
              <div className="compare-h">业务库</div>
              <LegBody leg={compare?.sql_leg ?? null} />
              {evidence && evidence.columns.length > 0 ? <ResultTable evidence={evidence} /> : null}
              {evidence && (evidence.sql || evidence.columns.length > 0) ? (
                <DataEvidenceBlock evidence={evidence} />
              ) : null}
            </div>
            <div className="compare-leg">
              <div className="compare-h">知识空间</div>
              <LegBody leg={compare?.doc_leg ?? null} />
              {sources.length > 0 ? (
                <div className="evidence">
                  <div className="evidence-h">原文依据</div>
                  <ul className="chat-sources">
                    {sources.map((src, i) => (
                      <li key={i}>
                        {src.doc_id && !src.deleted ? (
                          <button type="button" className="source" onClick={() => onSource(src)}>
                            <SourceCitation src={src} />
                          </button>
                        ) : (
                          <div className="source">
                            <SourceCitation src={src} />
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
          <div className="compare-conclusion">
            <div className="compare-h">对比结论</div>
            {conclusion ? <div className="sql-answer">{conclusion}</div> : null}
          </div>
        </>
      )}
    </div>
  );
}

function LegBody({ leg }: { leg: CompareLeg | null }) {
  if (!leg) {
    return null;
  }
  if (leg.missing) {
    return (
      <div className="compare-missing">
        <div>{MISSING}</div>
        {leg.note && leg.note !== MISSING ? <div className="meta">{leg.note}</div> : null}
      </div>
    );
  }
  return leg.answer ? <div className="sql-answer">{leg.answer}</div> : null;
}

