export function CompareSkeleton() {
  return (
    <div className="compare-surface" aria-hidden="true">
      <div className="compare-legs">
        <div className="compare-leg">
          <div className="skel-line skel-short" />
          <div className="skel-block" />
          <div className="skel-card" />
        </div>
        <div className="compare-leg">
          <div className="skel-line skel-short" />
          <div className="skel-block" />
          <div className="skel-card" />
        </div>
      </div>
      <div className="compare-conclusion">
        <div className="skel-line skel-short" />
        <div className="skel-line" />
      </div>
    </div>
  );
}
