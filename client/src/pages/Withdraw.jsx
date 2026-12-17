import { useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Withdraw() {
  const { user, updateUser } = useAuth();
  const notify = useToast();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const balance = user?.balance ?? 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (!amount || isNaN(num) || num <= 0) {
      notify('error', 'Please enter a valid amount greater than 0.');
      return;
    }
    if (num > balance) {
      notify('error', 'Insufficient balance.');
      return;
    }
    if (!window.confirm(`Confirm withdrawal of ₹${num.toFixed(2)}?`)) return;
    setLoading(true);
    try {
      const { data } = await api.post('/transactions/withdraw', { amount: num });
      updateUser({ balance: data.balance });
      notify('success', `Withdrawal of ₹ ${num.toFixed(2)} successful. New balance: ₹ ${data.balance.toFixed(2)}`);
      setAmount('');
    } catch (err) {
      notify('error', err.response?.data?.message || 'Withdrawal failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="money-page withdraw-page">
      <p className="eyebrow">MOVE MONEY OUT</p>
      <h2>Withdraw funds.</h2>
      <p>Withdraw funds safely, with your available balance always in view.</p>
      <div className="card balance-summary">
        <p>Available balance</p>
        <strong>₹ {Number(balance).toFixed(2)}</strong>
      </div>
      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="withdraw-amount">Amount (₹)</label>
            <input
              id="withdraw-amount"
              type="number"
              step="0.01"
              min="0"
              max={balance}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="input-field"
              placeholder="0.00"
            />
          </div>
          <button type="submit" disabled={loading} className="button button-primary">
            {loading ? 'Processing...' : 'Withdraw'}
          </button>
        </form>
      </div>
    </div>
  );
}
