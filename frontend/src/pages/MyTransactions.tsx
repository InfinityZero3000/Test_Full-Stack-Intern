import { useEffect, useState } from 'react';
import { getMyTransactions } from '../api/transactions';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { PageHeader } from '../components/ui';
import type { Transaction } from '../types';
import { formatCurrency, formatDateTime, formatNumber } from '../lib/format';

const MyTransactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    void getMyTransactions()
      .then((response) => setTransactions(response.data))
      .catch(() => setError('Unable to load transactions.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-stack">
      <PageHeader eyebrow="Billing history" title="My transactions" description="Review every package purchase created by your account." />
      {loading ? (
        <section className="card">Loading transactions...</section>
      ) : error ? (
        <section className="card error-panel">{error}</section>
      ) : transactions.length === 0 ? (
        <EmptyState title="No transactions found" description="Purchase a package and it will appear here." />
      ) : (
        <section className="panel table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Package</th>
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

export default MyTransactions;
