import { useEffect, useState, type ReactElement } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Coins,
  Download,
  MoreVertical,
  Plus,
  Search,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';
import { getAllTransactions } from '../../api/transactions';
import { EmptyState } from '../../components/EmptyState';
import { TableSkeleton } from '../../components/Skeleton';
import { StatusBadge } from '../../components/StatusBadge';
import { formatCurrency, formatDateTime, formatNumber } from '../../lib/format';
import type { Transaction, TransactionStatus } from '../../types';

const PAGE_SIZE = 10;

const AVATAR_COLORS = ['#FF4E00', '#FF6A2A', '#D94200', '#FF8C55'];

function getAvatarColor(userId: string): string {
  return AVATAR_COLORS[userId.charCodeAt(0) % AVATAR_COLORS.length];
}

function getInitials(userId: string): string {
  return userId.slice(0, 2).toUpperCase();
}

const AllTransactions = () => {
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | ''>('');
  const [userSearch, setUserSearch] = useState('');
  const [appliedUserSearch, setAppliedUserSearch] = useState('');
  const [appliedStatus, setAppliedStatus] = useState<TransactionStatus | ''>('');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const loadTransactions = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await getAllTransactions(appliedStatus || undefined);
        setTransactions(response.data);
        setPage(1);
      } catch {
        setError('Unable to load transactions.');
      } finally {
        setLoading(false);
      }
    };

    void loadTransactions();
  }, [appliedStatus]);

  const filtered = transactions.filter((t) => {
    if (!appliedUserSearch) return true;
    const q = appliedUserSearch.toLowerCase();
    return (
      t.user_id.toLowerCase().includes(q) ||
      t.package_name.toLowerCase().includes(q)
    );
  });

  const totalRevenue = transactions
    .filter((t) => t.status === 'SUCCESS')
    .reduce((s, t) => s + Number(t.amount), 0);
  const packagesSold = transactions.filter((t) => t.status === 'SUCCESS').length;
  const creditsIssued = transactions
    .filter((t) => t.status === 'SUCCESS')
    .reduce((s, t) => s + Number(t.credits), 0);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleApplyFilters = () => {
    setAppliedUserSearch(userSearch);
    setAppliedStatus(statusFilter);
    setPage(1);
  };

  const handleExportCsv = () => {
    const headers = ['ID', 'User ID', 'Package', 'Amount', 'Credits', 'Status', 'Payment Method', 'Date'];
    const rows = filtered.map((t) => [
      t.id,
      t.user_id,
      t.package_name,
      t.amount,
      t.credits,
      t.status,
      t.payment_method,
      formatDateTime(t.created_at),
    ]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'transactions.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatCreditsIssued = (n: number) =>
    n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : formatNumber(n);

  const renderPageNumbers = () => {
    const items: ReactElement[] = [];
    const showEllipsis = totalPages > 7;
    const pages = showEllipsis
      ? [...new Set([1, 2, 3, Math.max(1, page - 1), page, Math.min(totalPages, page + 1), totalPages - 1, totalPages].filter((p) => p >= 1 && p <= totalPages))].sort((a, b) => a - b)
      : Array.from({ length: totalPages }, (_, i) => i + 1);

    let prev = 0;
    for (const p of pages) {
      if (prev && p - prev > 1) {
        items.push(<span key={`el-${p}`} className="at-page-ellipsis">…</span>);
      }
      items.push(
        <button
          key={p}
          className={`at-page-num${page === p ? ' at-page-num-active' : ''}`}
          onClick={() => setPage(p)}
        >
          {p}
        </button>
      );
      prev = p;
    }
    return items;
  };

  return (
    <div className="page-stack">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin billing</p>
          <h1 className="page-title">All Transactions</h1>
          <p className="page-copy">Master ledger of all platform credit activity.</p>
        </div>
        <div className="header-actions">
          <button className="secondary-button compact" onClick={handleExportCsv}>
            <Download size={15} /> Export CSV
          </button>
          <button className="primary-button compact">
            <Plus size={15} /> Manual Entry
          </button>
        </div>
      </div>

      {/* Filter Panel */}
      <div className="at-filter-panel">
        <div className="at-filter-field">
          <label className="at-filter-label">User / Email</label>
          <div className="at-field-wrap">
            <Search size={15} className="at-field-icon" />
            <input
              className="at-field-input"
              type="text"
              placeholder="Search users or packages…"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleApplyFilters()}
            />
          </div>
        </div>
        <div className="at-filter-field">
          <label className="at-filter-label">Date Range</label>
          <select className="at-field-select">
            <option>Last 30 Days</option>
            <option>Last 7 Days</option>
            <option>This Month</option>
          </select>
        </div>
        <div className="at-filter-field">
          <label className="at-filter-label">Status</label>
          <select
            className="at-field-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as TransactionStatus | '')}
          >
            <option value="">All Statuses</option>
            <option value="SUCCESS">Completed</option>
            <option value="PENDING">Pending</option>
            <option value="FAILED">Failed</option>
          </select>
        </div>
        <button className="at-apply-btn" onClick={handleApplyFilters}>
          Apply Filters
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid-3">
        <div className="card stat-card">
          <div className="stat-card-ghost"><TrendingUp size={64} /></div>
          <div className="stat-card-inner">
            <div className="stat-card-row">
              <div className="stat-icon-wrap"><TrendingUp size={15} /></div>
              <span className="stat-label">Total Revenue</span>
            </div>
            <div className="stat-value">{loading ? '—' : formatCurrency(totalRevenue)}</div>
            <div className="stat-detail stat-trend">↑ from successful purchases</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-card-ghost stat-card-ghost-secondary"><ShoppingCart size={64} /></div>
          <div className="stat-card-inner">
            <div className="stat-card-row">
              <div className="stat-icon-wrap stat-icon-secondary"><ShoppingCart size={15} /></div>
              <span className="stat-label">Packages Sold</span>
            </div>
            <div className="stat-value">{loading ? '—' : packagesSold.toLocaleString()}</div>
            <div className="stat-detail stat-trend">↑ successful orders</div>
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-card-ghost stat-card-ghost-info"><Coins size={64} /></div>
          <div className="stat-card-inner">
            <div className="stat-card-row">
              <div className="stat-icon-wrap stat-icon-info"><Coins size={15} /></div>
              <span className="stat-label">Credits Issued</span>
            </div>
            <div className="stat-value">{loading ? '—' : formatCreditsIssued(creditsIssued)}</div>
            <div className="stat-detail stat-trend">↑ total credits distributed</div>
          </div>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <TableSkeleton rows={8} />
      ) : error ? (
        <section className="card error-panel">{error}</section>
      ) : filtered.length === 0 ? (
        <EmptyState title="No transactions found" description="Purchases will appear here when users buy packages." />
      ) : (
        <section className="panel">
          <div className="table-wrap">
            <table className="data-table at-table">
              <thead>
                <tr>
                  <th>Transaction ID / Date</th>
                  <th>User</th>
                  <th>Package</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                  <th style={{ textAlign: 'center' }}>Status</th>
                  <th style={{ textAlign: 'center', width: 48 }}></th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((item) => (
                  <tr key={item.id} className="at-row">
                    <td>
                      <div className="at-tx-id">{item.id.slice(0, 12).toUpperCase()}</div>
                      <div className="at-tx-date">{formatDateTime(item.created_at)}</div>
                    </td>
                    <td>
                      <div className="at-user-cell">
                        <div
                          className="at-avatar"
                          style={{ background: getAvatarColor(item.user_id) }}
                        >
                          {getInitials(item.user_id)}
                        </div>
                        <div>
                          <div className="at-user-id">
                            {item.user_id.length > 18 ? `${item.user_id.slice(0, 18)}…` : item.user_id}
                          </div>
                          <div className="at-user-sub">{item.payment_method}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="at-pkg-name">{item.package_name}</div>
                      <div className="at-pkg-credits">{formatNumber(item.credits)} Credits</div>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="at-amount">{formatCurrency(item.amount)}</div>
                      <div className="at-tx-date">{item.payment_method}</div>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <StatusBadge status={item.status} />
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button className="at-action-btn" title="More actions">
                        <MoreVertical size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="at-pagination">
            <span className="at-page-info">
              Showing {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} results
            </span>
            <div className="at-page-controls">
              <button className="at-page-btn" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
                <ChevronLeft size={16} />
              </button>
              {renderPageNumbers()}
              <button className="at-page-btn" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default AllTransactions;
