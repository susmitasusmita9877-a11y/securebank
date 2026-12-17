import { useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Transfer() {
  const { user, updateUser } = useAuth();
  const notify = useToast();
  const [accountNumber, setAccountNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const balance = user?.balance ?? 0;
  const myAccount = user?.accountNumber ?? '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    const num = parseFloat(amount);
    const acc = accountNumber.trim();
    if (!acc) {
      notify('error', 'Please enter receiver account number.');
      return;
    }
    if (acc === myAccount) {
      notify('error', 'You cannot transfer to your own account.');
      return;
    }
    if (!amount || isNaN(num) || num <= 0) {
      notify('error', 'Please enter a valid amount greater than 0.');
      return;
    }
    if (num > balance) {
      notify('error', 'Insufficient balance.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/transactions/transfer', {
        accountNumber: acc,
        amount: num,
      });
      updateUser({ balance: data.balance });
      notify('success', `Transfer of ₹ ${num.toFixed(2)} successful. New balance: ₹ ${data.balance.toFixed(2)}`);
      setAccountNumber('');
      setAmount('');
    } catch (err) {
      notify('error', err.response?.data?.message || 'Transfer failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="money-page transfer-page">
      <p className="eyebrow">SECURE ACCOUNT-TO-ACCOUNT</p>
      <h2>Send money.</h2>
      <p>Transfer funds to another SecureBank demo account.</p>
      <div className="card p-6 mb-6">
        <p className="text-slate-600">Your account</p>
        <p className="text-xl font-mono font-semibold text-slate-800">{myAccount}</p>
        <p className="text-slate-600 mt-2">Available balance</p>
        <p className="text-2xl font-bold text-bank-primary">₹ {Number(balance).toFixed(2)}</p>
      </div>
      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5" htmlFor="transfer-account">
              Receiver Account Number (12 digits)
            </label>
            <input
              id="transfer-account"
              type="text"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, '').slice(0, 12))}
              className="input-field font-mono"
              placeholder="Enter 12-digit account number"
              maxLength={12}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5" htmlFor="transfer-amount">Amount (₹)</label>
            <input
              id="transfer-amount"
              type="number"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="input-field"
              placeholder="0.00"
            />
          </div>
          <button type="submit" disabled={loading} className="button button-primary">
            {loading ? 'Processing...' : 'Transfer'}
          </button>
        </form>
      </div>
    </div>
  );
}
