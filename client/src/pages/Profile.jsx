import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const IFSC_CODE = 'SBIN0001234';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ fullName: '', username: '', email: '', mobile: '', accountNumber: '', balance: '' });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        fullName: user.fullName ?? '',
        username: user.username ?? '',
        email: user.email ?? '',
        mobile: user.mobile ?? '',
        accountNumber: user.accountNumber ?? '—',
        balance: user.balance != null ? `₹ ${Number(user.balance).toFixed(2)}` : '—',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'fullName' || name === 'mobile') setForm((prev) => ({ ...prev, [name]: value }));
    setMessage({ type: '', text: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setLoading(true);
    try {
      const { data } = await api.patch('/users/profile', {
        fullName: form.fullName,
        mobile: form.mobile,
      });
      updateUser(data);
      setMessage({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Update failed.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">Profile</h2>
      <div className="card p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-500">Account Number</label>
            <p className="text-lg font-mono font-semibold text-slate-800">{form.accountNumber}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-500">Username</label>
            <p className="text-lg font-semibold text-slate-800">{form.username || '—'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-500">IFSC Code</label>
            <p className="text-lg font-mono font-semibold text-slate-800">{IFSC_CODE}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-500">Balance</label>
            <p className="text-lg font-semibold text-bank-primary">{form.balance}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 pt-4 border-t border-slate-200">
          {message.text && (
            <div
              className={`p-3 rounded-lg text-sm ${
                message.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
              }`}
            >
              {message.text}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
            <input
              type="text"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
            <input type="email" value={form.email} className="input-field bg-slate-50" readOnly disabled />
            <p className="text-xs text-slate-500 mt-1">Email cannot be changed.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Mobile</label>
            <input
              type="tel"
              name="mobile"
              value={form.mobile}
              onChange={handleChange}
              className="input-field"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saving...' : 'Save changes'}
          </button>
        </form>

        <div className="pt-6 mt-6 border-t border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Change Password</h3>
          <PasswordChangeForm setMessage={setMessage} />
        </div>
      </div>
    </div>
  );
}

function PasswordChangeForm({ setMessage }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setMessage({ type: '', text: '' });
    if (!currentPassword) {
      setLocalError('Enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      setLocalError('New password must be at least 8 characters.');
      return;
    }
    if (!/^(?=.*[a-zA-Z])(?=.*\d).+$/.test(newPassword)) {
      setLocalError('New password must contain at least one letter and one number.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setLocalError('New passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await api.patch('/users/password', {
        currentPassword,
        newPassword,
      });
      setMessage({ type: 'success', text: 'Password changed successfully.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setLocalError(err.response?.data?.message || 'Failed to change password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
      {localError && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{localError}</div>}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Current Password</label>
        <input
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="input-field"
          placeholder="••••••••"
          autoComplete="current-password"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">New Password</label>
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="input-field"
          placeholder="Min 8 chars, letter + number"
          autoComplete="new-password"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Confirm New Password</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="input-field"
          placeholder="••••••••"
          autoComplete="new-password"
        />
      </div>
      <button type="submit" disabled={loading} className="btn-secondary">
        {loading ? 'Updating...' : 'Change password'}
      </button>
    </form>
  );
}
