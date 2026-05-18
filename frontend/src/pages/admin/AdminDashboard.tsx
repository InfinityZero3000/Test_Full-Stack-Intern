import { useEffect, useState } from 'react';
import { getFeatures } from '../../api/features';
import { getAdminPackages } from '../../api/packages';
import { getAllTransactions } from '../../api/transactions';
import { StatusBadge } from '../../components/StatusBadge';
import { PanelSkeleton } from '../../components/Skeleton';
import type { Feature, Package, Transaction } from '../../types';
import { formatCurrency, formatDateTime, formatNumber } from '../../lib/format';
import { Package2, Sparkles, CreditCard, TrendingUp } from 'lucide-react';

const AdminDashboard = () => {
  const [packages, setPackages] = useState<Package[]>([]);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    void Promise.all([getAdminPackages(), getFeatures(), getAllTransactions()])
      .then(([packagesResponse, featuresResponse, transactionsResponse]) => {
        setPackages(packagesResponse.data);
        setFeatures(featuresResponse.data);
        setTransactions(transactionsResponse.data);
      })
      .catch(() => setError('Unable to load admin overview.'))
      .finally(() => setLoading(false));
  }, []);

  const revenue = transactions
    .filter((item) => item.status === 'SUCCESS')
    .reduce((sum, item) => sum + Number(item.amount), 0);

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin overview</p>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-copy">Operational view across packages, features, and billing activity.</p>
        </div>
      </div>

      {error && <section className="card error-panel">{error}</section>}

      <div className="grid-4">
        <div className="card stat-card">
          <div className="stat-card-ghost"><Package2 size={64} /></div>
          <div className="stat-card-inner">
            <div className="stat-card-row">
              <div className="stat-icon-wrap"><Package2 size={15} /></div>
              <span className="stat-label">Packages</span>
            </div>
            <div className="stat-value">{loading ? '—' : packages.length}</div>
            <div className="stat-detail">{loading ? '' : `${packages.filter((p) => p.is_active).length} active`}</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-card-ghost stat-card-ghost-secondary"><Sparkles size={64} /></div>
          <div className="stat-card-inner">
            <div className="stat-card-row">
              <div className="stat-icon-wrap stat-icon-secondary"><Sparkles size={15} /></div>
              <span className="stat-label">Features</span>
            </div>
            <div className="stat-value">{loading ? '—' : features.length}</div>
            <div className="stat-detail">registered</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-card-ghost stat-card-ghost-info"><CreditCard size={64} /></div>
          <div className="stat-card-inner">
            <div className="stat-card-row">
              <div className="stat-icon-wrap stat-icon-info"><CreditCard size={15} /></div>
              <span className="stat-label">Transactions</span>
            </div>
            <div className="stat-value">{loading ? '—' : transactions.length}</div>
            <div className="stat-detail">total</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-card-ghost"><TrendingUp size={64} /></div>
          <div className="stat-card-inner">
            <div className="stat-card-row">
              <div className="stat-icon-wrap"><TrendingUp size={15} /></div>
              <span className="stat-label">Revenue</span>
            </div>
            <div className="stat-value" style={{ fontSize: 22 }}>{loading ? '—' : formatCurrency(revenue)}</div>
            <div className="stat-detail">from successful purchases</div>
          </div>
        </div>
      </div>

      <section className="panel">
        <div style={{ padding: '18px 20px 12px', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Latest transactions</h3>
        </div>
        {loading ? (
          <PanelSkeleton rows={4} />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Package</th>
                  <th>Credits</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {transactions.slice(0, 6).map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong style={{ fontSize: 13 }}>{item.package_name}</strong>
                      <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>{formatDateTime(item.created_at)}</div>
                    </td>
                    <td>{formatNumber(item.credits)}</td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(item.amount)}</td>
                    <td><StatusBadge status={item.status} /></td>
                    <td style={{ color: 'var(--muted)', fontSize: 13 }}>{formatDateTime(item.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminDashboard;
