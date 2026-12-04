import { useState } from 'react';
import { Navigate, useNavigate, Link } from 'react-router-dom';
import { FaLock, FaArrowLeft } from 'react-icons/fa';
import { useAuth } from '../../hooks/useAuth';
import { isSupabaseConfigured } from '../../services/supabase';
import '../styles/admin.css';

export default function AdminLogin() {
  const { isAdmin, signIn, resetPassword } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);

    try {
      if (resetMode) {
        await resetPassword(email.trim());
        setNotice('Password reset link sent. Check your email inbox.');
      } else {
        await signIn(email.trim(), password);
        navigate('/admin', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-card__brand">
          <img src="/logo1.png" alt="RTC Logo" className="admin-login-card__logo" />
          <div>
            <h1 className="admin-login-card__title">RTC Admin</h1>
            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
              Raibag Taekwondo Center
            </p>
          </div>
        </div>

        <p className="admin-login-card__subtitle">
          {resetMode
            ? 'Enter your administrator email to receive a password reset link.'
            : 'Sign in with your authorized administrator credentials.'}
        </p>

        {!isSupabaseConfigured && (
          <div className="admin-alert">
            Supabase environment variables are not configured. See <code>SUPABASE_SETUP.md</code>.
          </div>
        )}

        {error && <div className="admin-alert">{error}</div>}
        {notice && (
          <div
            className="admin-alert"
            style={{ backgroundColor: '#DCFCE7', color: '#166534', borderLeftColor: '#16A34A' }}
          >
            {notice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="admin-form">
          <div className="admin-field">
            <label htmlFor="admin-email" className="admin-field__label">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@rtcacademy.com"
              className="admin-field__input"
              autoComplete="email"
            />
          </div>

          {!resetMode && (
            <div className="admin-field">
              <label htmlFor="admin-password" className="admin-field__label">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="admin-field__input"
                autoComplete="current-password"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="admin-btn admin-btn--primary"
            style={{ width: '100%', padding: '12px' }}
          >
            <FaLock size={13} />
            {submitting
              ? 'Please wait...'
              : resetMode
              ? 'Send Reset Link'
              : 'Sign In to Dashboard'}
          </button>

          <button
            type="button"
            onClick={() => {
              setResetMode((prev) => !prev);
              setError('');
              setNotice('');
            }}
            className="admin-login-card__link"
          >
            {resetMode ? 'Back to Sign In' : 'Forgot your password?'}
          </button>
        </form>

        <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--color-border-light)' }}>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.82rem',
              color: 'var(--color-text-muted)',
            }}
          >
            <FaArrowLeft size={12} />
            Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
