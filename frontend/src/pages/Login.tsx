import { Copy, Info, LockKeyhole, Mail } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getDemoAccounts, loginRequest } from '../api/auth';
import BrandLogo from '../components/BrandLogo';
import { useAuth } from '../hooks/useAuth';
import { getApiErrorMessage } from '../lib/errors';
import type { DemoAccount } from '../types';

const Login = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoAccounts, setDemoAccounts] = useState<DemoAccount[]>([]);

  useEffect(() => {
    void getDemoAccounts()
      .then((response) => setDemoAccounts(response.data))
      .catch(() => setDemoAccounts([]));
  }, []);

  if (user) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await loginRequest(email, password);
      await login(response.data.access_token);
      toast.success('Logged in successfully');
      navigate('/dashboard');
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, 'Unable to sign in'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <main className="auth-panel">
        <section className="card auth-card page-stack">
          <div>
            <p className="eyebrow">Welcome back</p>
            <h1 className="auth-title">Sign in</h1>
            <p className="page-copy">Manage credits, unlocked features, and billing history.</p>
          </div>
          <form className="form-grid" onSubmit={handleSubmit}>
            <label className="form-label">
              Email
              <span className="field-shell">
                <Mail size={19} />
                <input className="field field-with-icon" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </span>
            </label>
            <label className="form-label">
              Password
              <span className="field-shell">
                <LockKeyhole size={19} />
                <input className="field field-with-icon" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </span>
            </label>
            <button className="primary-button" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
          {demoAccounts.length > 0 && <section className="demo-access">
            <div className="demo-access-title">
              <Info size={18} />
              <h2>Demo access</h2>
            </div>
            <div className="demo-access-list">
              {demoAccounts.map((account) => (
                <button
                  className="demo-account"
                  key={account.email}
                  type="button"
                  onClick={() => {
                    setEmail(account.email);
                    setPassword(account.password);
                  }}
                >
                  <span>
                    <small>{account.label}</small>
                    <strong>{account.email}</strong>
                  </span>
                  <Copy size={18} />
                </button>
              ))}
            </div>
          </section>}
          <p className="page-copy">
            New here? <Link className="text-link" to="/register">Create an account</Link>
          </p>
        </section>
      </main>
      <aside className="auth-aside">
        <div style={{ position: 'relative', zIndex: 2 }}>
          <BrandLogo light />
        </div>
        <div style={{ position: 'relative', zIndex: 2 }}>
          <p className="eyebrow" style={{ color: 'rgba(255,255,255,.9)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '12px' }}>
            Workspace access
          </p>
          <h1 style={{ margin: 0, fontSize: 44, lineHeight: 1.1, textShadow: '0 4px 24px rgba(0,0,0,0.2)' }}>
            Keep every credit, package, and transaction in view.
          </h1>
        </div>
      </aside>
    </div>
  );
};

export default Login;
