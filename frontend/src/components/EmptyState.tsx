export const EmptyState = ({ title, description }: { title: string; description: string }) => (
  <section className="card">
    <strong>{title}</strong>
    <p className="page-copy">{description}</p>
  </section>
);
