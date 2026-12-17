import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim()) {
      setError('Please enter your username or email.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { identifier: identifier.trim(), password });
      login(data.user, data.token);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid username/email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-layout">
        <aside className="auth-story">
          <Link to="/login" className="brand auth-brand"><span className="brand-mark">S</span><span><strong>SecureBank</strong><small>PERSONAL BANKING</small></span></Link>
          <div className="auth-story-copy"><span className="auth-kicker">BANKING, WITH CLARITY</span><h1>Your money.<br /><em>Your momentum.</em></h1><p>A calmer way to manage everyday banking. Take control of your balance, one smart move at a time.</p><div className="auth-proof"><span className="proof-check">✓</span> A secure simulation built for you</div></div>
          <div className="auth-story-foot">Designed for the way you bank today.</div>
          <div className="auth-decoration auth-decoration-a" /><div className="auth-decoration auth-decoration-b" />
        </aside>
        <div className="auth-card">
          <div className="auth-card-heading"><span className="auth-mobile-brand">SECUREBANK</span><p className="eyebrow">WELCOME BACK</p>
          <h2 className="text-xl font-semibold text-slate-800 mb-6">Sign in to your account</h2>
          <p>Access your account and pick up right where you left off.</p></div>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="notice notice-error" role="alert">{error}</div>
            )}
            <div>
              <label className="form-label" htmlFor="login-identifier">Username or email</label>
              <input
                id="login-identifier"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="input-field auth-input"
                placeholder="Your username or email"
                autoComplete="username"
              />
            </div>
            <div>
              <label className="form-label" htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field auth-input"
                placeholder="••••••••"
                autoComplete="current-password"
              />
              <button type="button" className="password-toggle" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <button type="submit" disabled={loading} className="button button-primary auth-submit">
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
          <p className="mt-6 text-center text-slate-600 text-sm">
            Don't have an account?{' '}
            <Link to="/signup" className="auth-link">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
