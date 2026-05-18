import { useEffect, useState } from 'react';
import { getFeatures } from '../../api/features';
import { getAdminPackages } from '../../api/packages';
import { getAllTransactions } from '../../api/transactions';
import { StatusBadge } from '../../components/StatusBadge';
import { PageHeader, StatCard } from '../../components/ui';
import type { Feature, Package, Transaction } from '../../types';
import { formatCurrency, formatDateTime, formatNumber } from '../../lib/format';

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
      <PageHeader eyebrow="Admin overview" title="Admin dashboard" description="Operational view across packages, features, and billing activity." />
      {loading && <section className="card">Loading admin overview...</section>}
      {error && <section className="card error-panel">{error}</section>}
      <div className="grid-4">
        <StatCard label="Packages" value={packages.length} detail={`${packages.filter((item) => item.is_active).length} active`} />
        <StatCard label="Features" value={features.length} />
        <StatCard label="Transactions" value={transactions.length} />
        <StatCard label="Revenue" value={formatCurrency(revenue)} />
      </div>
      <section className="panel">
        <div className="card" style={{ border: 0, boxShadow: 'none' }}>
          <h2>Latest transactions</h2>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <tbody>
              {transactions.slice(0, 6).map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.package_name}</strong>
                    <div className="muted">{formatDateTime(item.created_at)}</div>
                  </td>
                  <td>{formatNumber(item.credits)} credits</td>
                  <td>{formatCurrency(item.amount)}</td>
                  <td><StatusBadge status={item.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
