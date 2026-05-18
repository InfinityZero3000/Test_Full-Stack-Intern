import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { loginRequest } from '../api/auth';
import { useAuth } from '../hooks/useAuth';
import { getApiErrorMessage } from '../lib/errors';

const Login = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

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
      <aside className="auth-aside">
        <div className="brand">
          <span className="brand-mark">CF</span>
          <span>
            <strong>CreditFlow</strong>
            <small style={{ color: 'rgba(255,255,255,.72)' }}>Billing-ready SaaS credits</small>
          </span>
        </div>
        <div>
          <p className="eyebrow" style={{ color: 'rgba(255,255,255,.72)' }}>
            Workspace access
          </p>
          <h1 style={{ margin: 0, fontSize: 42 }}>Keep every credit, package, and transaction in view.</h1>
        </div>
      </aside>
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
              <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label className="form-label">
              Password
              <input className="field" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </label>
            <button className="primary-button" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
          <p className="page-copy">
            New here? <Link className="text-link" to="/register">Create an account</Link>
          </p>
        </section>
      </main>
    </div>
  );
};

export default Login;
