import { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';

const navItems = [
  { to: '/dashboard', label: 'Overview', icon: 'grid' },
  { to: '/balance', label: 'My balance', icon: 'wallet' },
  { to: '/deposit', label: 'Deposit', icon: 'deposit' },
  { to: '/withdraw', label: 'Withdraw', icon: 'withdraw' },
  { to: '/transfer', label: 'Transfer', icon: 'transfer' },
  { to: '/transactions', label: 'Activity', icon: 'history' },
  { to: '/profile', label: 'Profile', icon: 'profile' },
];

const pageTitles = {
  '/dashboard': 'Overview',
  '/balance': 'My balance',
  '/deposit': 'Add money',
  '/withdraw': 'Withdraw',
  '/transfer': 'Transfer',
  '/transactions': 'Activity',
  '/profile': 'Your profile',
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const initials = (user?.fullName || 'SecureBank')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink to="/dashboard" className="brand">
          <span className="brand-mark">S</span>
          <span><strong>SecureBank</strong><small>PERSONAL BANKING</small></span>
        </NavLink>
        <div className="nav-caption">MENU</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              end={item.to === '/dashboard'}
            >
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
              {item.to === '/transactions' && <span className="nav-arrow">›</span>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="secure-note"><span className="secure-dot" />Your demo session is secure</div>
          <button className="nav-link logout-link" onClick={handleLogout}>
            <Icon name="logout" size={19} /><span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-title">
            <span className="eyebrow">PERSONAL BANKING</span>
            <h1>{pageTitles[location.pathname] || 'SecureBank'}</h1>
          </div>
          <div className="topbar-actions">
            <span className="today-date">{new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())}</span>
            <NavLink to="/transactions" className="icon-button notification-button" aria-label="View account activity">
              <Icon name="bell" size={19} /><i />
            </NavLink>
            <div className="profile-menu-wrap">
              <button
                type="button"
                className="profile-trigger"
                onClick={() => setDropdownOpen((open) => !open)}
                aria-expanded={dropdownOpen}
              >
                <span className="avatar">{initials}</span>
                <span className="profile-trigger-name">{user?.fullName}</span>
                <span className="chevron">⌄</span>
              </button>
              {dropdownOpen && (
                <>
                  <button className="menu-backdrop" aria-label="Close profile menu" onClick={() => setDropdownOpen(false)} />
                  <div className="profile-dropdown">
                    <strong>{user?.fullName}</strong>
                    <span>{user?.email}</span>
                    <NavLink to="/profile" onClick={() => setDropdownOpen(false)}>Account settings</NavLink>
                    <button onClick={handleLogout}>Sign out</button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>
        <main className="page-content"><Outlet /></main>
        <footer className="app-footer">SecureBank demo · Your money, made clearer.</footer>
      </div>
    </div>
  );
}
