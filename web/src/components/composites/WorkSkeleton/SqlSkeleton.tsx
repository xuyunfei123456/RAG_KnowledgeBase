export function SqlSkeleton() {
  return (
    <div className="sql-surface" aria-hidden="true">
      <div className="skel-line skel-short" />
      <div className="sql-table-wrap">
        <div className="skel-line" />
        <div className="skel-line" />
        <div className="skel-line skel-short" />
      </div>
      <div className="skel-card" />
    </div>
  );
}
