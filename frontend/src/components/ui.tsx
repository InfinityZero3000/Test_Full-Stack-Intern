import type { ReactNode } from 'react';

export const PageHeader = ({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) => (
  <div className="page-header">
    <div>
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="page-title">{title}</h1>
      {description && <p className="page-copy">{description}</p>}
    </div>
    {action}
  </div>
);

export const StatCard = ({ label, value, detail }: { label: string; value: ReactNode; detail?: string }) => (
  <section className="card">
    <div className="stat-label">{label}</div>
    <div className="stat-value">{value}</div>
    {detail && <p className="page-copy">{detail}</p>}
  </section>
);
