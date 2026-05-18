type SkeletonProps = {
  className?: string;
};

export const Skeleton = ({ className = '' }: SkeletonProps) => (
  <div className={`skeleton ${className}`.trim()} aria-hidden="true" />
);

export const RouteSkeleton = () => (
  <div className="page-stack route-skeleton" aria-label="Loading page">
    <div className="skeleton-header">
      <Skeleton className="skeleton-line skeleton-line-sm" />
      <Skeleton className="skeleton-line skeleton-line-lg" />
      <Skeleton className="skeleton-line skeleton-line-md" />
    </div>
    <div className="grid-3">
      <StatCardSkeleton />
      <StatCardSkeleton />
      <StatCardSkeleton />
    </div>
    <div className="grid-2">
      <PanelSkeleton rows={4} />
      <PanelSkeleton rows={4} />
    </div>
  </div>
);

export const StatCardSkeleton = () => (
  <section className="card stat-card skeleton-card">
    <Skeleton className="skeleton-line skeleton-line-sm" />
    <Skeleton className="skeleton-line skeleton-line-lg" />
    <Skeleton className="skeleton-line skeleton-line-md" />
  </section>
);

export const PanelSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <section className="panel skeleton-panel">
    <Skeleton className="skeleton-line skeleton-line-md" />
    <div className="skeleton-row-list">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="skeleton-row">
          <Skeleton className="skeleton-line skeleton-line-md" />
          <Skeleton className="skeleton-line skeleton-line-sm" />
        </div>
      ))}
    </div>
  </section>
);

export const TableSkeleton = ({ rows = 6 }: { rows?: number }) => (
  <section className="panel skeleton-table">
    <div className="skeleton-table-head">
      <Skeleton className="skeleton-line skeleton-line-md" />
    </div>
    <div className="skeleton-row-list">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="skeleton-table-row">
          <Skeleton className="skeleton-line skeleton-line-md" />
          <Skeleton className="skeleton-line skeleton-line-sm" />
          <Skeleton className="skeleton-line skeleton-line-sm" />
        </div>
      ))}
    </div>
  </section>
);
