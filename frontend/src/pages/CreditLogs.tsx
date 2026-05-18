import { useEffect, useState } from 'react';
import { getCreditLogs } from '../api/credits';
import { EmptyState } from '../components/EmptyState';
import { LogTypeBadge } from '../components/StatusBadge';
import { PageHeader } from '../components/ui';
import type { CreditLog } from '../types';
import { formatDateTime, formatNumber } from '../lib/format';

const CreditLogs = () => {
  const [logs, setLogs] = useState<CreditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    void getCreditLogs()
      .then((response) => setLogs(response.data))
      .catch(() => setError('Unable to load credit logs.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-stack">
      <PageHeader eyebrow="Audit trail" title="Credit logs" description="Every balance movement is recorded by the backend." />
      {loading ? (
        <section className="card">Loading credit logs...</section>
      ) : error ? (
        <section className="card error-panel">{error}</section>
      ) : logs.length === 0 ? (
        <EmptyState title="No credit logs found" description="Purchases and future usage events will appear here." />
      ) : (
        <section className="panel table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Amount</th>
                <th>Balance after</th>
                <th>Description</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((item) => (
                <tr key={item.id}>
                  <td><LogTypeBadge type={item.type} /></td>
                  <td>{item.amount > 0 ? `+${formatNumber(item.amount)}` : formatNumber(item.amount)}</td>
                  <td>{formatNumber(item.balance_after)}</td>
                  <td>{item.description || '-'}</td>
                  <td>{formatDateTime(item.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
};

export default CreditLogs;
