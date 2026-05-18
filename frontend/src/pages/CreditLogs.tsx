import { useMemo, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCreditLogs } from '../api/credits';
import { EmptyState } from '../components/EmptyState';
import { TableSkeleton } from '../components/Skeleton';
import { LogTypeBadge } from '../components/StatusBadge';
import { useAuth } from '../hooks/useAuth';
import { formatNumber } from '../lib/format';
import type { CreditLog, CreditLogType } from '../types';

const PAGE_SIZE = 10;

const formatDate = (v: string) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(v));

const formatTime = (v: string) =>
  new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit' }).format(new Date(v));

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const DownloadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

const FILTER_OPTIONS: { label: string; value: CreditLogType | 'ALL' }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'Purchase', value: 'PURCHASE' },
  { label: 'Usage', value: 'USAGE' },
  { label: 'Adjustment', value: 'ADJUSTMENT' },
];

const CreditLogs = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState<CreditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<CreditLogType | 'ALL'>('ALL');
  const [page, setPage] = useState(1);

  useEffect(() => {
    void getCreditLogs()
      .then((r) => setLogs(r.data))
      .catch(() => setError('Unable to load credit logs.'))
      .finally(() => setLoading(false));
  }, []);

  const creditsUsed30 = useMemo(() => {
    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
    return logs
      .filter((l) => l.amount < 0 && new Date(l.created_at).getTime() > cutoff)
      .reduce((s, l) => s + Math.abs(l.amount), 0);
  }, [logs]);

  const filtered = useMemo(() => {
    let result = logs;
    if (filterType !== 'ALL') result = result.filter((l) => l.type === filterType);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((l) => (l.description ?? '').toLowerCase().includes(q));
    }
    return result;
  }, [logs, filterType, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleSearch = (v: string) => { setSearch(v); setPage(1); };
  const handleFilter = (v: CreditLogType | 'ALL') => { setFilterType(v); setPage(1); };

  const exportCSV = () => {
    const header = 'Date,Type,Description,Amount,Balance After';
    const rows = filtered.map((l) =>
      [`"${formatDate(l.created_at)} ${formatTime(l.created_at)}"`, l.type, `"${l.description ?? ''}"`, l.amount, l.balance_after].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'credit-logs.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const paginationPages = (): (number | '...')[] => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: (number | '...')[] = [1];
    if (currentPage > 3) pages.push('...');
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      pages.push(i);
    }
    if (currentPage < totalPages - 2) pages.push('...');
    pages.push(totalPages);
    return pages;
  };

  return (
    <div className="page-stack">
      {/* Page Header */}
      <div className="cl-page-header">
        <div>
          <h1 className="cl-title">Transaction Logs</h1>
          <p className="cl-subtitle">Audit trail of all your credit balance changes.</p>
        </div>
        <div className="cl-header-actions">
          <button className="cl-btn-secondary" onClick={exportCSV}>
            <DownloadIcon />
            Export CSV
          </button>
          <div className="cl-filter-group">
            {FILTER_OPTIONS.map(({ label, value }) => (
              <button
                key={value}
                className={`cl-filter-tab${filterType === value ? ' active' : ''}`}
                onClick={() => handleFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bento Stats Row */}
      {!loading && !error && (
        <div className="cl-stats-row">
          <div className="cl-stat-card">
            <span className="cl-stat-label">Current Balance</span>
            <div className="cl-stat-value">
              <span className="cl-stat-num">{formatNumber(user?.current_credits ?? 0)}</span>
              <span className="cl-stat-unit">credits</span>
            </div>
          </div>
          <div className="cl-stat-card">
            <span className="cl-stat-label">Credits Used (30 Days)</span>
            <div className="cl-stat-value">
              <span className="cl-stat-num">{formatNumber(creditsUsed30)}</span>
              <span className="cl-stat-unit">credits</span>
            </div>
          </div>
          <Link to="/pricing" className="cl-cta-card">
            <div className="cl-cta-bg-icon">+</div>
            <span className="cl-cta-eyebrow">Running Low?</span>
            <span className="cl-cta-label">Purchase Package →</span>
          </Link>
        </div>
      )}

      {/* Table Area */}
      {loading ? (
        <TableSkeleton rows={6} />
      ) : error ? (
        <div className="card error-panel">{error}</div>
      ) : (
        <div className="cl-table-container">
          <div className="cl-table-toolbar">
            <div className="cl-search-box">
              <SearchIcon />
              <input
                className="cl-search-input"
                placeholder="Search logs..."
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>
            <span className="cl-entry-count">{filtered.length} entries</span>
          </div>

          {filtered.length === 0 ? (
            <div style={{ padding: 24 }}>
              <EmptyState title="No logs found" description="Try adjusting your search or filter." />
            </div>
          ) : (
            <>
              <div className="table-wrap">
                <table className="data-table cl-table">
                  <thead>
                    <tr>
                      <th>Date &amp; Time</th>
                      <th>Transaction Type</th>
                      <th>Description</th>
                      <th style={{ textAlign: 'right' }}>Amount</th>
                      <th style={{ textAlign: 'right' }}>Balance After</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="cl-td-date">
                            <span className="cl-date-main">{formatDate(item.created_at)}</span>
                            <span className="cl-date-time">{formatTime(item.created_at)}</span>
                          </div>
                        </td>
                        <td><LogTypeBadge type={item.type} /></td>
                        <td className="cl-td-desc">{item.description ?? '—'}</td>
                        <td style={{ textAlign: 'right' }}>
                          <span className={item.amount > 0 ? 'cl-amount-pos' : 'cl-amount-neg'}>
                            {item.amount > 0 ? '+' : ''}{formatNumber(item.amount)}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 500 }}>
                          {formatNumber(item.balance_after)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="cl-pagination">
                <span className="cl-pagination-info">
                  Showing {(currentPage - 1) * PAGE_SIZE + 1} to {Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length} entries
                </span>
                <div className="cl-pagination-controls">
                  <button className="cl-page-btn" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>‹</button>
                  {paginationPages().map((p, i) =>
                    p === '...' ? (
                      <span key={`ellipsis-${i}`} className="cl-page-ellipsis">…</span>
                    ) : (
                      <button
                        key={p}
                        className={`cl-page-btn${currentPage === p ? ' active' : ''}`}
                        onClick={() => setPage(p as number)}
                      >
                        {p}
                      </button>
                    )
                  )}
                  <button className="cl-page-btn" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)}>›</button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default CreditLogs;
