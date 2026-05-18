import { CreditCard, History, LayoutDashboard, LogOut, Package2, Shield, Sparkles, WalletCards } from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const userLinks = [
  { to: '/pricing', label: 'Pricing', icon: Package2 },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tools', label: 'Tools', icon: Sparkles },
  { to: '/transactions', label: 'Transactions', icon: WalletCards },
  { to: '/credit-logs', label: 'Credit logs', icon: History },
];

const adminLinks = [
  { to: '/admin', label: 'Admin', icon: Shield },
  { to: '/admin/packages', label: 'Packages', icon: Package2 },
  { to: '/admin/features', label: 'Features', icon: Sparkles },
  { to: '/admin/transactions', label: 'All transactions', icon: CreditCard },
];

const navClass = ({ isActive }: { isActive: boolean }) =>
  `app-nav-link ${isActive ? 'app-nav-link-active' : ''}`;

const AppShell = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-frame">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/pricing" className="brand">
            <span className="brand-mark">CF</span>
            <span>
              <strong>CreditFlow</strong>
              <small>SaaS credits platform</small>
            </span>
          </Link>

          <nav className="desktop-nav">
            {userLinks.slice(0, user ? userLinks.length : 1).map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={navClass}>
                <Icon size={16} />
                {label}
              </NavLink>
            ))}
            {user?.role === 'ADMIN' &&
              adminLinks.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} className={navClass}>
                  <Icon size={16} />
                  {label}
                </NavLink>
              ))}
          </nav>

          <div className="account-cluster">
            {user ? (
              <>
                <Link to="/account" className="credit-pill">
                  <span>{user.current_credits.toLocaleString()}</span>
                  <small>credits</small>
                </Link>
                <div className="account-copy">
                  <strong>{user.full_name || user.email}</strong>
                  <small>{user.role}</small>
                </div>
                <button type="button" className="icon-button" onClick={handleLogout} aria-label="Log out">
                  <LogOut size={18} />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-link">
                  Log in
                </Link>
                <Link to="/register" className="primary-button compact">
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="page-shell">
        <Outlet />
      </main>
    </div>
  );
};

export default AppShell;
