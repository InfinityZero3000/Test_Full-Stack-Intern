import { useEffect, useState } from 'react';
import { getCreditLogs } from '../api/credits';
import { getMyTransactions } from '../api/transactions';
import { getCurrentUserFeatures } from '../api/users';
import { EmptyState } from '../components/EmptyState';
import { LogTypeBadge, StatusBadge } from '../components/StatusBadge';
import { PageHeader, StatCard } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import type { CreditLog, Feature, Transaction } from '../types';
import { formatCurrency, formatDateTime, formatNumber } from '../lib/format';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [logs, setLogs] = useState<CreditLog[]>([]);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    void Promise.all([getMyTransactions(), getCreditLogs(), getCurrentUserFeatures()])
      .then(([transactionsResponse, logsResponse, featuresResponse]) => {
        setTransactions(transactionsResponse.data.slice(0, 5));
        setLogs(logsResponse.data.slice(0, 5));
        setFeatures(featuresResponse.data.features);
      })
      .catch(() => setError('Unable to load dashboard data.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Workspace"
        title={`Welcome, ${user?.full_name || 'there'}`}
        description="Track your balance, active features, and the latest credit activity."
        action={
          <div className="header-actions">
            <Link to="/pricing" className="primary-button">Buy credits</Link>
            <Link to="/transactions" className="secondary-button">View transactions</Link>
          </div>
        }
      />
      {loading && <section className="card">Loading dashboard...</section>}
      {error && <section className="card error-panel">{error}</section>}

      <div className="grid-3">
        <StatCard label="Current balance" value={`${formatNumber(user?.current_credits || 0)} credits`} />
        <StatCard label="Unlocked features" value={features.length} />
        <StatCard label="Successful purchases" value={transactions.filter((item) => item.status === 'SUCCESS').length} />
      </div>

      {features.length === 0 && !loading && !error && (
        <EmptyState title="No features unlocked yet" description="Buy a package to unlock tools for your account." />
      )}

      <div className="grid-2">
        <section className="panel">
          <div className="card" style={{ border: 0, boxShadow: 'none' }}>
            <h2>Recent transactions</h2>
          </div>
          {transactions.length === 0 ? (
            <div style={{ padding: 18 }}>
              <EmptyState title="No transactions yet" description="Your first package purchase will appear here." />
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <tbody>
                  {transactions.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.package_name}</strong>
                        <div className="muted">{formatDateTime(item.created_at)}</div>
                      </td>
                      <td>{formatCurrency(item.amount)}</td>
                      <td><StatusBadge status={item.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel">
          <div className="card" style={{ border: 0, boxShadow: 'none' }}>
            <h2>Recent credit logs</h2>
          </div>
          {logs.length === 0 ? (
            <div style={{ padding: 18 }}>
              <EmptyState title="No credit movement yet" description="Balance changes will be recorded here." />
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <tbody>
                  {logs.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <LogTypeBadge type={item.type} />
                        <div className="muted">{formatDateTime(item.created_at)}</div>
                      </td>
                      <td>{item.amount > 0 ? `+${item.amount}` : item.amount}</td>
                      <td>{formatNumber(item.balance_after)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
