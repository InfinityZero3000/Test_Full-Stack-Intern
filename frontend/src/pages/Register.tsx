import { LockKeyhole, Mail, UserRound } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/axios';
import BrandLogo from '../components/BrandLogo';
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
              <span className="field-shell">
                <UserRound size={19} />
                <input className="field field-with-icon" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
              </span>
            </label>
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
                <input className="field field-with-icon" type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required />
              </span>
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
      <aside className="auth-aside">
        <div style={{ position: 'relative', zIndex: 2 }}>
          <BrandLogo light />
        </div>
        <div style={{ position: 'relative', zIndex: 2 }}>
          <p className="eyebrow" style={{ color: 'rgba(255,255,255,.9)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '12px' }}>
            Join CreditFlow
          </p>
          <h1 style={{ margin: 0, fontSize: 44, lineHeight: 1.1, textShadow: '0 4px 24px rgba(0,0,0,0.2)' }}>
            Buy credits, unlock features, track every transaction.
          </h1>
        </div>
      </aside>
    </div>
  );
};

export default Register;
