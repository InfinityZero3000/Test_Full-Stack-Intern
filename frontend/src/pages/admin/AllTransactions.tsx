import { useEffect, useState } from 'react';
import { getAllTransactions } from '../../api/transactions';
import { EmptyState } from '../../components/EmptyState';
import { StatusBadge } from '../../components/StatusBadge';
import { PageHeader } from '../../components/ui';
import type { Transaction, TransactionStatus } from '../../types';
import { formatCurrency, formatDateTime, formatNumber } from '../../lib/format';

const AllTransactions = () => {
  const [status, setStatus] = useState<TransactionStatus | ''>('');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadTransactions = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await getAllTransactions(status || undefined);
        setTransactions(response.data);
      } catch {
        setError('Unable to load transactions.');
      } finally {
        setLoading(false);
      }
    };

    void loadTransactions();
  }, [status]);

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Admin billing"
        title="All transactions"
        description="Inspect purchases across every account."
        action={
          <select className="select" value={status} onChange={(e) => setStatus(e.target.value as TransactionStatus | '')}>
            <option value="">All statuses</option>
            <option value="SUCCESS">Success</option>
            <option value="PENDING">Pending</option>
            <option value="FAILED">Failed</option>
          </select>
        }
      />
      {loading ? (
        <section className="card">Loading transactions...</section>
      ) : error ? (
        <section className="card error-panel">{error}</section>
      ) : transactions.length === 0 ? (
        <EmptyState title="No transactions found" description="Purchases will appear here when users buy packages." />
      ) : (
        <section className="panel table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Package</th>
                <th>User ID</th>
                <th>Amount</th>
                <th>Credits</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((item) => (
                <tr key={item.id}>
                  <td>{item.package_name}</td>
                  <td>{item.user_id}</td>
                  <td>{formatCurrency(item.amount)}</td>
                  <td>{formatNumber(item.credits)}</td>
                  <td><StatusBadge status={item.status} /></td>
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

export default AllTransactions;
