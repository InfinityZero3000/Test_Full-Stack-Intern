import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/axios';
import { useAuth } from '../hooks/useAuth';
import { getApiErrorMessage } from '../lib/errors';

const Register = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/register', { email, password, full_name: fullName });
      toast.success('Account created. Please sign in.');
      navigate('/login');
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, 'Unable to create account'));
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
            Start clean
          </p>
          <h1 style={{ margin: 0, fontSize: 42 }}>Create the account behind your next credit purchase.</h1>
        </div>
      </aside>
      <main className="auth-panel">
        <section className="card auth-card page-stack">
          <div>
            <p className="eyebrow">Get started</p>
            <h1 className="auth-title">Create account</h1>
            <p className="page-copy">Use one account for pricing, tools, and transaction tracking.</p>
          </div>
          <form className="form-grid" onSubmit={handleSubmit}>
            <label className="form-label">
              Full name
              <input className="field" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </label>
            <label className="form-label">
              Email
              <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label className="form-label">
              Password
              <input className="field" type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required />
            </label>
            <button className="primary-button" disabled={loading}>
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>
          <p className="page-copy">
            Already have an account? <Link className="text-link" to="/login">Sign in</Link>
          </p>
        </section>
      </main>
    </div>
  );
};

export default Register;
