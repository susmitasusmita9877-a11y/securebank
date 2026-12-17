import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import Icon from '../components/Icon';

function formatDate(d) {
  return new Date(d).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function isIncoming(tx) {
  return tx.type === 'deposit' || (tx.type === 'transfer' && tx.description?.toLowerCase().includes('from'));
}

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const fetchTransactions = useCallback(() => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (typeFilter) params.set('type', typeFilter);
    if (dateFrom) params.set('dateFrom', dateFrom);
    if (dateTo) params.set('dateTo', dateTo);
    api
      .get(`/transactions?${params.toString()}`)
      .then((res) => setTransactions(res.data))
      .catch(() => setError('We couldn’t load your transactions. Please try again.'))
      .finally(() => setLoading(false));
  }, [typeFilter, dateFrom, dateTo]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const filteredTransactions = transactions.filter((tx) =>
    `${tx.type} ${tx.description || ''} ${tx.status}`.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="transactions-page">
      <section className="page-intro"><p className="eyebrow">YOUR ACCOUNT</p><h2>Every move, accounted for.</h2><p>Search and filter the latest activity across your account.</p></section>
      {error && <div className="notice notice-error" role="alert">{error}</div>}
      <div className="card overflow-hidden">
        <div className="transaction-toolbar">
          <div><p className="section-kicker">ACCOUNT ACTIVITY</p><h3>Transactions <span className="result-count">{filteredTransactions.length}</span></h3></div>
          <label className="search-field"><Icon name="search" size={18} /><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search activity…" aria-label="Search transactions" /></label>
          <div className="transaction-filters">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="filter-control"
            >
              <option value="">All types</option>
              <option value="deposit">Deposit</option>
              <option value="withdraw">Withdraw</option>
              <option value="transfer">Transfer</option>
            </select>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="filter-control"
              title="From date"
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="filter-control"
              title="To date"
            />
            <button
              type="button"
              onClick={() => {
                setTypeFilter('');
                setDateFrom('');
                setDateTo('');
              }}
              className="button button-outline filter-clear"
            >
              Clear filters
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-slate-500">Loading...</div>
          ) : filteredTransactions.length === 0 ? (
            <div className="empty-state">{transactions.length ? 'No transactions match your search and filters.' : 'No transactions yet. Your account activity will appear here.'}</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 text-left text-sm text-slate-600">
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Description</th>
                  <th className="px-6 py-3 font-medium">Type</th>
                  <th className="px-6 py-3 font-medium">Amount</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((tx) => (
                  <tr key={tx._id} className="border-t border-slate-100 hover:bg-slate-50/50">
                    <td className="px-6 py-4 text-slate-700">{formatDate(tx.createdAt)}</td>
                    <td className="px-6 py-4 text-slate-700">{tx.description || '—'}</td>
                    <td className="px-6 py-4 capitalize text-slate-700">{tx.type}</td>
                    <td className={`px-6 py-4 font-medium ${isIncoming(tx) ? 'text-emerald-600' : 'text-red-600'}`}>
                      {isIncoming(tx) ? '+' : '−'} ₹{Number(tx.amount).toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                          tx.status === 'completed'
                            ? 'bg-emerald-100 text-emerald-700'
                            : tx.status === 'failed'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
