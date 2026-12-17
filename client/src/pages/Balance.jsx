import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';

const money = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function Balance() {
  const { user } = useAuth();
  const [visible, setVisible] = useState(true);
  const [summary, setSummary] = useState({ deposited: 0, withdrawn: 0 });
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/transactions/summary')
      .then(({ data }) => setSummary(data))
      .catch(() => setError('We couldn’t load your account totals. Please try again.'));
  }, []);

  const displayedBalance = visible ? money(user?.balance) : '₹ ••••••';
  return (
    <div className="balance-page">
      <section className="page-intro"><p className="eyebrow">ACCOUNT SNAPSHOT</p><h2>Your money, in one place.</h2><p>Review your available funds and lifetime account activity.</p></section>
      {error && <div className="notice notice-error" role="alert">{error}</div>}
      <section className="balance-feature">
        <div className="balance-feature-head"><span className="balance-label">AVAILABLE BALANCE</span><button className="visibility-button" onClick={() => setVisible((value) => !value)} aria-label={visible ? 'Hide balance' : 'Show balance'}><Icon name={visible ? 'eyeOff' : 'eye'} size={18} />{visible ? 'Hide balance' : 'Show balance'}</button></div>
        <strong className="balance-feature-value">{displayedBalance}</strong>
        <div className="balance-feature-account"><span>SecureBank current account</span><span className="account-number">•••• •••• {(user?.accountNumber || '—').slice(-4)}</span></div>
      </section>
      <section className="balance-stats">
        <article className="balance-stat"><span className="stat-icon stat-deposit"><Icon name="arrowDown" /></span><div><span>Total deposits</span><strong>{money(summary.deposited)}</strong><small>Across all deposits</small></div></article>
        <article className="balance-stat"><span className="stat-icon stat-withdraw"><Icon name="arrowUp" /></span><div><span>Total withdrawals</span><strong>{money(summary.withdrawn)}</strong><small>Across all withdrawals</small></div></article>
      </section>
      <div className="balance-cta"><div><strong>Need to move some money?</strong><span>Make a deposit or withdraw funds from your account.</span></div><div className="balance-cta-actions"><Link to="/deposit" className="button button-primary">Deposit funds</Link><Link to="/withdraw" className="button button-outline">Withdraw</Link></div></div>
    </div>
  );
}
