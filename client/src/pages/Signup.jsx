import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[0-9]{10,15}$/;
const PASSWORD_HAS_LETTER = /[a-zA-Z]/;
const PASSWORD_HAS_NUMBER = /\d/;

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    mobile: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'mobile') {
      setForm((prev) => ({ ...prev, [name]: value.replace(/\D/g, '').slice(0, 15) }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = form.fullName.trim();
    if (!trimmedName) {
      setError('Full name is required.');
      return;
    }
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      setError('Full name must be between 2 and 100 characters.');
      return;
    }
    if (!/^[a-zA-Z0-9._-]{3,30}$/.test(form.username.trim())) {
      setError('Username must be 3–30 characters and use letters, numbers, dots, underscores, or hyphens.');
      return;
    }
    if (!form.email.trim()) {
      setError('Email is required.');
      return;
    }
    if (!EMAIL_REGEX.test(form.email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (!PASSWORD_HAS_LETTER.test(form.password)) {
      setError('Password must contain at least one letter.');
      return;
    }
    if (!PASSWORD_HAS_NUMBER.test(form.password)) {
      setError('Password must contain at least one number.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!form.mobile.trim()) {
      setError('Mobile number is required.');
      return;
    }
    if (!MOBILE_REGEX.test(form.mobile)) {
      setError('Mobile must be 10–15 digits only.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/signup', {
        fullName: form.fullName.trim(),
        username: form.username.trim().toLowerCase(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        confirmPassword: form.confirmPassword,
        mobile: form.mobile.trim(),
      });
      navigate('/login', { replace: true });
    } catch (err) {
      if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.request || err.code === 'ERR_NETWORK') {
        setError('SecureBank could not reach the API. Make sure the backend is running, then try again.');
      } else {
        setError('We could not create your account right now. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <div className="auth-layout">
        <aside className="auth-story">
          <Link to="/login" className="brand auth-brand"><span className="brand-mark">S</span><span><strong>SecureBank</strong><small>PERSONAL BANKING</small></span></Link>
          <div className="auth-story-copy"><span className="auth-kicker">A BETTER BANKING HABIT</span><h1>Make room<br /><em>for more.</em></h1><p>Build your own little corner of confident banking. Your demo account is just a few details away.</p><div className="auth-proof"><span className="proof-check">✓</span> No real money. Just a smarter way to learn.</div></div>
          <div className="auth-story-foot">Simple tools. Thoughtful design. Your pace.</div>
          <div className="auth-decoration auth-decoration-a" /><div className="auth-decoration auth-decoration-b" />
        </aside>
        <div className="auth-card signup-card">
          <div className="auth-card-heading"><span className="auth-mobile-brand">SECUREBANK</span><p className="eyebrow">GET STARTED</p><h2>Create your account</h2><p>Set up your SecureBank demo profile in a minute.</p></div>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="notice notice-error" role="alert">{error}</div>
            )}
            <div>
              <label className="form-label" htmlFor="signup-full-name">Full Name</label>
              <input
                id="signup-full-name"
                type="text"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                className="input-field auth-input"
                placeholder="John Doe"
              />
            </div>
            <div>
              <label className="form-label" htmlFor="signup-username">Username</label>
              <input
                id="signup-username"
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                className="input-field auth-input"
                placeholder="e.g. alex.morgan"
                autoComplete="username"
                maxLength={30}
              />
            </div>
            <div>
              <label className="form-label" htmlFor="signup-email">Email</label>
              <input
                id="signup-email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="input-field auth-input"
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
            <div>
              <label className="form-label" htmlFor="signup-password">Password</label>
              <input
                id="signup-password"
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                className="input-field auth-input"
                placeholder="Min 8 chars, one letter + one number"
                autoComplete="new-password"
              />
              <p className="text-xs text-slate-500 mt-1">At least 8 characters, one letter and one number.</p>
            </div>
            <div>
              <label className="form-label" htmlFor="signup-confirm-password">
                Confirm Password
              </label>
              <input
                id="signup-confirm-password"
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                className="input-field auth-input"
                placeholder="••••••••"
                autoComplete="new-password"
              />
            </div>
            <div className="signup-mobile">
              <label className="form-label" htmlFor="signup-mobile">
                Mobile Number
              </label>
              <input
                id="signup-mobile"
                type="tel"
                name="mobile"
                value={form.mobile}
                onChange={handleChange}
                className="input-field auth-input"
                placeholder="10–15 digits only"
              />
              <p className="text-xs text-slate-500 mt-1">Digits only, 10–15 characters.</p>
            </div>
            <button type="submit" disabled={loading} className="button button-primary auth-submit">
              {loading ? 'Creating account...' : 'Sign up'}
            </button>
          </form>
          <p className="mt-6 text-center text-slate-600 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="auth-link">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
