import { ArrowUpRight, CreditCard, History, WalletCards } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCreditLogs } from '../api/credits';
import { getMyTransactions } from '../api/transactions';
import { EmptyState } from '../components/EmptyState';
import { PanelSkeleton } from '../components/Skeleton';
import { useAuth } from '../hooks/useAuth';
import { formatCurrency, formatDateTime, formatNumber } from '../lib/format';
import type { CreditLog, Transaction } from '../types';

const Wallet = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [logs, setLogs] = useState<CreditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    void Promise.all([getMyTransactions(), getCreditLogs()])
      .then(([transactionsResponse, logsResponse]) => {
        setTransactions(transactionsResponse.data.slice(0, 3));
        setLogs(logsResponse.data.slice(0, 4));
      })
      .catch(() => setError('Unable to load wallet activity.'))
      .finally(() => setLoading(false));
  }, []);

  const totalPurchasedCredits = transactions
    .filter((item) => item.status === 'SUCCESS')
    .reduce((sum, item) => sum + item.credits, 0);

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <p className="eyebrow">Wallet</p>
          <h1 className="page-title">Credit Wallet</h1>
          <p className="page-copy">Track your available credits and the latest wallet activity.</p>
        </div>
        <div className="header-actions">
          <Link to="/pricing" className="primary-button">Buy credits</Link>
          <Link to="/transactions" className="secondary-button">Transactions</Link>
        </div>
      </div>

      {error && <section className="card error-panel">{error}</section>}

      <section className="wallet-hero">
        <div>
          <span>Available balance</span>
          <strong>{formatNumber(user?.current_credits ?? 0)}</strong>
          <small>credits ready to spend</small>
        </div>
        <WalletCards size={38} />
      </section>

      <div className="grid-3">
        <div className="card stat-card">
          <div className="stat-card-inner">
            <div className="stat-card-row">
              <div className="stat-icon-wrap"><CreditCard size={15} /></div>
              <span className="stat-label">Purchased credits</span>
            </div>
            <div className="stat-value">{loading ? '...' : formatNumber(totalPurchasedCredits)}</div>
            <div className="stat-detail">from successful purchases</div>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-card-inner">
            <div className="stat-card-row">
              <div className="stat-icon-wrap stat-icon-secondary"><History size={15} /></div>
              <span className="stat-label">Recent movements</span>
            </div>
            <div className="stat-value">{loading ? '...' : logs.length}</div>
            <div className="stat-detail">latest wallet records</div>
          </div>
        </div>
        <Link to="/credit-logs" className="wallet-link-card">
          <span>Audit wallet</span>
          <strong>View credit logs</strong>
          <ArrowUpRight size={18} />
        </Link>
      </div>

      <div className="grid-2">
        <section className="panel">
          <div className="wallet-panel-header">
            <h2>Recent purchases</h2>
          </div>
          {loading ? (
            <PanelSkeleton rows={3} />
          ) : transactions.length === 0 ? (
            <div className="wallet-empty-wrap">
              <EmptyState title="No wallet purchases yet" description="Buy a package to add credits to your wallet." />
            </div>
          ) : (
            <div className="wallet-list">
              {transactions.map((item) => (
                <div key={item.id} className="wallet-row">
                  <div>
                    <strong>{item.package_name}</strong>
                    <span>{formatDateTime(item.created_at)}</span>
                  </div>
                  <div>
                    <strong>{formatNumber(item.credits)} credits</strong>
                    <span>{formatCurrency(item.amount)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel">
          <div className="wallet-panel-header">
            <h2>Latest activity</h2>
          </div>
          {loading ? (
            <PanelSkeleton rows={4} />
          ) : logs.length === 0 ? (
            <div className="wallet-empty-wrap">
              <EmptyState title="No wallet activity yet" description="Credit movements will appear here." />
            </div>
          ) : (
            <div className="wallet-list">
              {logs.map((item) => (
                <div key={item.id} className="wallet-row">
                  <div>
                    <strong>{item.description || item.type}</strong>
                    <span>{formatDateTime(item.created_at)}</span>
                  </div>
                  <div>
                    <strong className={item.amount >= 0 ? 'wallet-positive' : 'wallet-negative'}>
                      {item.amount > 0 ? '+' : ''}{formatNumber(item.amount)}
                    </strong>
                    <span>{formatNumber(item.balance_after)} left</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Wallet;
