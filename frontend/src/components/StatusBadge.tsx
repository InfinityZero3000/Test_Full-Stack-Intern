import type { CreditLogType, TransactionStatus } from '../types';

export const StatusBadge = ({ status }: { status: TransactionStatus }) => {
  const className =
    status === 'SUCCESS' ? 'badge-success' : status === 'FAILED' ? 'badge-danger' : 'badge-warning';
  return <span className={`badge ${className}`}>{status}</span>;
};

export const LogTypeBadge = ({ type }: { type: CreditLogType }) => {
  const className =
    type === 'PURCHASE' ? 'badge-purchase' : type === 'USAGE' ? 'badge-usage' : 'badge-adjustment';
  return <span className={`badge ${className}`}>{type}</span>;
};
