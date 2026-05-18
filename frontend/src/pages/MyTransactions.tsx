import { useEffect, useState } from 'react';
import { getMyTransactions } from '../api/transactions';
import { EmptyState } from '../components/EmptyState';
import { TableSkeleton } from '../components/Skeleton';
import { StatusBadge } from '../components/StatusBadge';
import type { Transaction } from '../types';
import { formatCurrency, formatDateTime, formatNumber } from '../lib/format';
import { Link } from 'react-router-dom';
import { ShoppingCart, CheckCircle, CreditCard } from 'lucide-react';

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

  const successCount = transactions.filter((t) => t.status === 'SUCCESS').length;

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <p className="eyebrow">Billing history</p>
          <h1 className="page-title">My Transactions</h1>
          <p className="page-copy">Review every package purchase created by your account.</p>
        </div>
        <div className="header-actions">
          <Link to="/pricing" className="primary-button">Buy credits</Link>
        </div>
      </div>

      {!loading && !error && transactions.length > 0 && (
        <div className="grid-3">
          <div className="card stat-card">
            <div className="stat-card-ghost"><ShoppingCart size={64} /></div>
            <div className="stat-card-inner">
              <div className="stat-card-row">
                <div className="stat-icon-wrap"><ShoppingCart size={15} /></div>
                <span className="stat-label">Total purchases</span>
              </div>
              <div className="stat-value">{transactions.length}</div>
            </div>
          </div>
          <div className="card stat-card">
            <div className="stat-card-ghost stat-card-ghost-info"><CheckCircle size={64} /></div>
            <div className="stat-card-inner">
              <div className="stat-card-row">
                <div className="stat-icon-wrap stat-icon-info"><CheckCircle size={15} /></div>
                <span className="stat-label">Successful</span>
              </div>
              <div className="stat-value" style={{ color: 'var(--success)' }}>{successCount}</div>
            </div>
          </div>
          <div className="card stat-card">
            <div className="stat-card-ghost stat-card-ghost-secondary"><CreditCard size={64} /></div>
            <div className="stat-card-inner">
              <div className="stat-card-row">
                <div className="stat-icon-wrap stat-icon-secondary"><CreditCard size={15} /></div>
                <span className="stat-label">Total spent</span>
              </div>
              <div className="stat-value">{formatCurrency(transactions.filter((t) => t.status === 'SUCCESS').reduce((s, t) => s + Number(t.amount), 0))}</div>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={5} />
      ) : error ? (
        <section className="card error-panel">{error}</section>
      ) : transactions.length === 0 ? (
        <EmptyState title="No transactions found" description="Purchase a package and it will appear here." />
      ) : (
        <section className="panel">
          <div style={{ padding: '18px 20px 12px', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>All transactions</h3>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Package</th>
                  <th>Amount</th>
                  <th>Credits</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((item) => (
                  <tr key={item.id}>
                    <td><strong style={{ fontSize: 13 }}>{item.package_name}</strong></td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(item.amount)}</td>
                    <td>{formatNumber(item.credits)}</td>
                    <td><StatusBadge status={item.status} /></td>
                    <td style={{ color: 'var(--muted)', fontSize: 13 }}>{formatDateTime(item.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};

export default MyTransactions;
