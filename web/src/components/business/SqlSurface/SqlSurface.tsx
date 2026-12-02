import type { ChatMessage, DataEvidence } from "@/api";
import { SqlSkeleton } from "@/components/composites/WorkSkeleton/SqlSkeleton";

export function SqlSurface({
  question,
  message,
  asking,
  stage,
}: {
  question: string | null;
  message: ChatMessage | null;
  asking: boolean;
  stage: string;
}) {
  const evidence = message?.data_evidence ?? null;
  const showSkel = asking && !message?.content && !(evidence && evidence.columns.length);
  return (
    <div className="sql-surface">
      {question ? <div className="sql-q">{question}</div> : null}
      {showSkel ? <SqlSkeleton /> : null}
      {asking && stage && !message?.content ? <p className="chat-stage">{stage}</p> : null}
      {message?.content ? <div className="sql-answer">{message.content}</div> : null}
      {evidence ? <ResultTable evidence={evidence} /> : null}
      {evidence ? <DataEvidenceBlock evidence={evidence} /> : null}
    </div>
  );
}

export function ResultTable({ evidence }: { evidence: DataEvidence }) {
  if (!evidence.columns.length) return null;
  return (
    <div className="sql-table-wrap">
      <table className="sql-table">
        <thead>
          <tr>
            {evidence.columns.map((col) => (
              <th key={col.name} className={col.kind === "number" ? "num" : undefined}>
                {col.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {evidence.rows.map((row, i) => (
            <tr key={i}>
              {evidence.columns.map((col) => (
                <td key={col.name} className={col.kind === "number" ? "num" : undefined}>
                  {formatCell(row[col.name])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DataEvidenceBlock({ evidence }: { evidence: DataEvidence }) {
  return (
    <div className="evidence">
      <div className="evidence-h">数据依据</div>
      {evidence.sql ? <pre className="sql-code">{evidence.sql}</pre> : null}
      {evidence.executed && evidence.rows.length > 0 ? (
        <p className="meta">以上为本次实际执行的只读 SQL 与用到的结果行。</p>
      ) : null}
    </div>
  );
}

function formatCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value);
}
