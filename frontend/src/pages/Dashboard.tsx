import { useEffect, useState } from 'react';
import { getCreditLogs } from '../api/credits';
import { getMyTransactions } from '../api/transactions';
import { getCurrentUserFeatures } from '../api/users';
import { EmptyState } from '../components/EmptyState';
import { PanelSkeleton } from '../components/Skeleton';
import { LogTypeBadge, StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../hooks/useAuth';
import type { CreditLog, Feature, Transaction } from '../types';
import { formatCurrency, formatDateTime, formatNumber } from '../lib/format';
import { Link } from 'react-router-dom';
import { CreditCard, Layers, TrendingUp } from 'lucide-react';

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

  const successfulPurchases = transactions.filter((t) => t.status === 'SUCCESS').length;

  return (
    <div className="page-stack">
      {/* Page header */}
      <div className="page-header">
        <div>
          <p className="eyebrow">Workspace</p>
          <h1 className="page-title">Welcome back, {user?.full_name?.split(' ')[0] || 'there'}</h1>
          <p className="page-copy">Track your balance, active features, and the latest credit activity.</p>
        </div>
        <div className="header-actions">
          <Link to="/pricing" className="primary-button">Buy credits</Link>
          <Link to="/transactions" className="secondary-button">View all</Link>
        </div>
      </div>

      {error && <section className="card error-panel">{error}</section>}

      {/* Stat bento grid */}
      <div className="grid-3">
        <div className="card stat-card">
          <div className="stat-card-ghost"><CreditCard size={64} /></div>
          <div className="stat-card-inner">
            <div className="stat-card-row">
              <div className="stat-icon-wrap"><CreditCard size={15} /></div>
              <span className="stat-label">Current balance</span>
            </div>
            <div className="stat-value">{formatNumber(user?.current_credits || 0)}</div>
            <div className="stat-detail">credits available</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-card-ghost stat-card-ghost-secondary"><Layers size={64} /></div>
          <div className="stat-card-inner">
            <div className="stat-card-row">
              <div className="stat-icon-wrap stat-icon-secondary"><Layers size={15} /></div>
              <span className="stat-label">Unlocked features</span>
            </div>
            <div className="stat-value">{features.length}</div>
            <div className="stat-detail">
              {features.length === 0 ? (
                <Link to="/pricing" className="text-link" style={{ fontSize: 13 }}>Upgrade to unlock →</Link>
              ) : (
                `${features.map((f) => f.name).slice(0, 2).join(', ')}${features.length > 2 ? ` +${features.length - 2} more` : ''}`
              )}
            </div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-card-ghost stat-card-ghost-info"><TrendingUp size={64} /></div>
          <div className="stat-card-inner">
            <div className="stat-card-row">
              <div className="stat-icon-wrap stat-icon-info"><TrendingUp size={15} /></div>
              <span className="stat-label">Successful purchases</span>
            </div>
            <div className="stat-value">{loading ? '—' : successfulPurchases}</div>
            <div className="stat-detail">total transactions</div>
          </div>
        </div>
      </div>

      {/* Activity panels */}
      <div className="grid-2">
        <section className="panel">
          <div style={{ padding: '18px 20px 12px', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Recent transactions</h3>
          </div>
          {loading ? (
            <PanelSkeleton rows={3} />
          ) : transactions.length === 0 ? (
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
                        <strong style={{ fontSize: 13 }}>{item.package_name}</strong>
                        <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{formatDateTime(item.created_at)}</div>
                      </td>
                      <td style={{ fontWeight: 600 }}>{formatCurrency(item.amount)}</td>
                      <td><StatusBadge status={item.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel">
          <div style={{ padding: '18px 20px 12px', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Recent credit activity</h3>
          </div>
          {loading ? (
            <PanelSkeleton rows={3} />
          ) : logs.length === 0 ? (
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
                        <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{formatDateTime(item.created_at)}</div>
                      </td>
                      <td style={{ fontWeight: 700, color: item.amount > 0 ? 'var(--success)' : 'var(--danger)' }}>
                        {item.amount > 0 ? `+${item.amount}` : item.amount}
                      </td>
                      <td style={{ color: 'var(--muted)', fontSize: 13 }}>{formatNumber(item.balance_after)} left</td>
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
