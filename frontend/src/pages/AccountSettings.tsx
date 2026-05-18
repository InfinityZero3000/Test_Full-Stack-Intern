import { PageHeader, StatCard } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import { formatDateTime, formatNumber } from '../lib/format';

const AccountSettings = () => {
  const { user } = useAuth();

  return (
    <div className="page-stack">
      <PageHeader eyebrow="Account" title="Account settings" description="Profile details available from the current backend." />
      <div className="grid-3">
        <StatCard label="Email" value={user?.email || '-'} />
        <StatCard label="Role" value={user?.role || '-'} />
        <StatCard label="Credits" value={formatNumber(user?.current_credits || 0)} />
      </div>
      <section className="card page-stack">
        <h2>Profile summary</h2>
        <div className="grid-2">
          <div>
            <div className="muted">Full name</div>
            <strong>{user?.full_name || '-'}</strong>
          </div>
          <div>
            <div className="muted">Member since</div>
            <strong>{user?.created_at ? formatDateTime(user.created_at) : '-'}</strong>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AccountSettings;
