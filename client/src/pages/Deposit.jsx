import { useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Deposit() {
  const { updateUser } = useAuth();
  const notify = useToast();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (!amount || isNaN(num) || num <= 0) {
      notify('error', 'Please enter a valid amount greater than 0.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/transactions/deposit', { amount: num });
      updateUser({ balance: data.balance });
      notify('success', `Deposit of ₹ ${num.toFixed(2)} successful. New balance: ₹ ${data.balance.toFixed(2)}`);
      setAmount('');
    } catch (err) {
      notify('error', err.response?.data?.message || 'Deposit failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="money-page deposit-page">
      <p className="eyebrow">ADD TO YOUR ACCOUNT</p>
      <h2>Make a deposit.</h2>
      <p>Move money into your SecureBank account in just a few seconds.</p>
      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="deposit-amount">Amount (₹)</label>
            <input
              id="deposit-amount"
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
            {loading ? 'Processing...' : 'Deposit'}
          </button>
        </form>
      </div>
    </div>
  );
}
