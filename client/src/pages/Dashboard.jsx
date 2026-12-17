import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';

const money = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const dateTime = (date) => new Date(date).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function Dashboard() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({ deposited: 0, withdrawn: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/transactions?limit=5'), api.get('/transactions/summary')])
      .then(([activity, totals]) => {
        setTransactions(activity.data.slice(0, 5));
        setSummary(totals.data);
      })
      .catch(() => setError('We couldn’t load your latest account activity. Please refresh to try again.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="dashboard-page">
      <section className="welcome-row">
        <div>
          <p className="eyebrow">YOUR FINANCES AT A GLANCE</p>
          <h2>Good day, {user?.fullName?.split(' ')[0] || 'there'} <span className="wave">✦</span></h2>
          <p className="muted">Here’s what’s happening with your account today.</p>
        </div>
        <Link to="/deposit" className="button button-primary"><Icon name="deposit" size={18} /> Add money</Link>
      </section>

      {error && <div className="notice notice-error" role="alert">{error}</div>}

      <section className="overview-grid" aria-label="Account overview">
        <article className="balance-card">
          <div className="balance-card-top"><span className="balance-label">TOTAL AVAILABLE BALANCE</span><span className="balance-card-icon"><Icon name="wallet" size={19} /></span></div>
          <p className="balance-value">{money(user?.balance)}</p>
          <div className="balance-card-bottom">
            <span>Account number <strong>{user?.accountNumber || '—'}</strong></span>
            <Link to="/balance">View details <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="card-orbit orbit-one" /><div className="card-orbit orbit-two" />
        </article>
        <article className="stat-card">
          <div className="stat-icon stat-deposit"><Icon name="arrowDown" size={19} /></div>
          <div><p>Total deposited</p><strong>{money(summary.deposited)}</strong><span className="stat-footnote">All-time deposits</span></div>
          <span className="stat-chart chart-teal">⌁</span>
        </article>
        <article className="stat-card">
          <div className="stat-icon stat-withdraw"><Icon name="arrowUp" size={19} /></div>
          <div><p>Total withdrawn</p><strong>{money(summary.withdrawn)}</strong><span className="stat-footnote">All-time withdrawals</span></div>
          <span className="stat-chart chart-coral">⌁</span>
        </article>
      </section>

      <section className="quick-actions">
        <div><p className="section-kicker">SHORTCUTS</p><h3>What would you like to do?</h3></div>
        <div className="action-list">
          <Link to="/deposit" className="action-tile"><span className="action-icon action-teal"><Icon name="deposit" /></span><span><strong>Deposit</strong><small>Add funds to your account</small></span><b>↗</b></Link>
          <Link to="/withdraw" className="action-tile"><span className="action-icon action-orange"><Icon name="withdraw" /></span><span><strong>Withdraw</strong><small>Move money out</small></span><b>↗</b></Link>
          <Link to="/transfer" className="action-tile"><span className="action-icon action-blue"><Icon name="transfer" /></span><span><strong>Transfer</strong><small>Send money securely</small></span><b>↗</b></Link>
        </div>
      </section>

      <section className="activity-panel">
        <div className="section-heading">
          <div><p className="section-kicker">YOUR ACCOUNT</p><h3>Recent activity</h3></div>
          <Link to="/transactions" className="text-link">View all activity <span aria-hidden="true">→</span></Link>
        </div>
        {loading ? <div className="empty-state">Loading your latest activity…</div> : transactions.length === 0 ? (
          <div className="empty-state"><span className="empty-icon"><Icon name="history" size={22} /></span><strong>No transactions yet</strong><span>Your deposits, withdrawals, and transfers will appear here.</span></div>
        ) : (
          <div className="activity-list">
            {transactions.map((tx) => {
              const incoming = tx.type === 'deposit' || (tx.type === 'transfer' && tx.description?.includes('from'));
              return <div className="activity-row" key={tx._id}>
                <span className={`transaction-icon ${incoming ? 'incoming' : 'outgoing'}`}><Icon name={incoming ? 'arrowDown' : 'arrowUp'} size={18} /></span>
                <span className="activity-description"><strong>{tx.type === 'transfer' ? 'Bank transfer' : tx.type === 'deposit' ? 'Money deposited' : 'Cash withdrawal'}</strong><small>{tx.description || 'Account activity'} · {dateTime(tx.createdAt)}</small></span>
                <span className={`activity-amount ${incoming ? 'amount-positive' : 'amount-negative'}`}>{incoming ? '+' : '−'}{money(tx.amount)}</span>
              </div>;
            })}
          </div>
        )}
      </section>
    </div>
  );
}
