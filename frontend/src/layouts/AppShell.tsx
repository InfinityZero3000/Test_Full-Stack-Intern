import { CreditCard, History, LayoutDashboard, LogOut, Package2, Receipt, Shield, Sparkles, UserRound, WalletCards } from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import NotificationMenu from '../components/NotificationMenu';
import BrandLogo from '../components/BrandLogo';

const userLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tools', label: 'Tools', icon: Sparkles },
  { to: '/transactions', label: 'Transactions', icon: Receipt },
  { to: '/wallet', label: 'Wallet', icon: WalletCards },
  { to: '/credit-logs', label: 'Credit Logs', icon: History },
];

const adminLinks = [
  { to: '/admin', label: 'Overview', icon: Shield },
  { to: '/admin/packages', label: 'Packages', icon: Package2 },
  { to: '/admin/features', label: 'Features', icon: Sparkles },
  { to: '/admin/transactions', label: 'All Transactions', icon: CreditCard },
];

const sidebarNavClass = ({ isActive }: { isActive: boolean }) =>
  `sidebar-nav-link${isActive ? ' sidebar-nav-link-active' : ''}`;

const AppShell = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-frame">
      {/* Sidebar */}
      <aside className="app-sidebar">
        <div className="sidebar-logo">
          <BrandLogo subtitle="Enterprise Credits" />
        </div>

        <nav className="sidebar-nav">
          {user && (
            <>
              {userLinks.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} className={sidebarNavClass} end={to === '/dashboard'}>
                  <Icon size={18} />
                  {label}
                </NavLink>
              ))}

              {user.role === 'ADMIN' && (
                <>
                  <div className="sidebar-divider" />
                  {adminLinks.map(({ to, label, icon: Icon }) => (
                    <NavLink key={to} to={to} className={sidebarNavClass} end={to === '/admin'}>
                      <Icon size={18} />
                      {label}
                    </NavLink>
                  ))}
                </>
              )}
            </>
          )}

        </nav>

        <div className="sidebar-footer">
          {user ? (
            <>
              <Link to="/pricing" className="sidebar-buy-credits-btn">Buy Credits</Link>
              <div className="sidebar-user-row">
                <Link to="/account" className="sidebar-user-card">
                  <div className="sidebar-avatar" aria-hidden="true">
                    <UserRound size={17} />
                  </div>
                  <div className="sidebar-user-info">
                    <div className="sidebar-user-name">{user.full_name || user.email}</div>
                  </div>
                </Link>
                <button type="button" className="sidebar-icon-logout" onClick={handleLogout} title="Sign out">
                  <LogOut size={15} />
                </button>
              </div>
            </>
          ) : (
            <Link to="/login" className="sidebar-buy-credits-btn">Log in</Link>
          )}
        </div>
      </aside>

      {/* Main */}
      <div className="app-main">
        <header className="app-topbar">
          <div />
          {user && (
            <div className="app-topbar-right">
              <div className="topbar-credits-pill">
                <CreditCard size={14} />
                <span>{user.current_credits.toLocaleString()} credits</span>
              </div>
              <NotificationMenu />
              <Link to="/wallet" className="topbar-icon-button" aria-label="Wallet">
                <WalletCards size={21} />
              </Link>
            </div>
          )}
        </header>
        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppShell;
