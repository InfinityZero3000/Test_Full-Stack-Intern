import { useAuth } from '../hooks/useAuth';
import { formatDateTime, formatNumber } from '../lib/format';
import { CreditCard, Mail, Shield, UserRound } from 'lucide-react';

const AccountSettings = () => {
  const { user } = useAuth();

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <p className="eyebrow">Account</p>
          <h1 className="page-title">Account Settings</h1>
          <p className="page-copy">Profile details available from the current backend.</p>
        </div>
      </div>

      <div className="grid-3">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(255,78,0,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Mail size={15} style={{ color: 'var(--primary)' }} />
            </div>
            <span className="stat-label">Email</span>
          </div>
          <div style={{ fontSize: 14, fontWeight: 600, wordBreak: 'break-all' }}>{user?.email || '—'}</div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(255,140,85,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Shield size={15} style={{ color: 'var(--secondary)' }} />
            </div>
            <span className="stat-label">Role</span>
          </div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{user?.role || '—'}</div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(21,115,71,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CreditCard size={15} style={{ color: 'var(--success)' }} />
            </div>
            <span className="stat-label">Credits</span>
          </div>
          <div className="stat-value">{formatNumber(user?.current_credits || 0)}</div>
        </div>
      </div>

      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 52, height: 52, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff',
          }}>
            <UserRound size={24} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>{user?.full_name || user?.email || '—'}</div>
            <div style={{ color: 'var(--muted)', fontSize: 13 }}>{user?.email}</div>
          </div>
        </div>
        <div className="grid-2" style={{ gap: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="muted" style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Full name</span>
            <strong>{user?.full_name || '—'}</strong>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="muted" style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Member since</span>
            <strong>{user?.created_at ? formatDateTime(user.created_at) : '—'}</strong>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AccountSettings;
