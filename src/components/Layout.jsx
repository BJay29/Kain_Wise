import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Icon from './Icon.jsx';
import { Logo, Modal } from './ui.jsx';
import { useApp } from '../context/AppContext.jsx';
import { cx } from '../lib/format.js';

const NAV = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/finder', label: 'Meal Finder', icon: 'search' },
  { to: '/cook', label: 'Cook at Home', icon: 'pot' },
  { to: '/buy', label: 'Buy a Meal', icon: 'store' },
  { to: '/compare', label: 'Compare', icon: 'scale' },
];

function useInstallPrompt() {
  const [evt, setEvt] = useState(null);
  useEffect(() => {
    const onPrompt = (e) => { e.preventDefault(); setEvt(e); };
    const onInstalled = () => setEvt(null);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => { window.removeEventListener('beforeinstallprompt', onPrompt); window.removeEventListener('appinstalled', onInstalled); };
  }, []);
  const install = async () => { if (!evt) return; evt.prompt(); await evt.userChoice; setEvt(null); };
  return [!!evt, install];
}

function useOnline() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true); const off = () => setOnline(false);
    window.addEventListener('online', on); window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  return online;
}

function UserMenu({ onNavigate, onLogout }) {
  const { user } = useApp();
  if (!user) {
    return (
      <div className="nav-auth">
        <Link to="/login" className="btn btn--ghost btn--sm" onClick={onNavigate}>Log in</Link>
        <Link to="/register" className="btn btn--primary btn--sm" onClick={onNavigate}>Sign up</Link>
      </div>
    );
  }
  return (
    <div className="nav-auth">
      {user.role === 'merchant' && <NavLink to="/merchant" className="nav-link" onClick={onNavigate}><Icon name="store" size={18} /> <span className="nav-label">My Carinderia</span></NavLink>}
      {user.role === 'admin' && <NavLink to="/admin" className="nav-link" onClick={onNavigate}><Icon name="shield" size={18} /> <span className="nav-label">Admin</span></NavLink>}
      <NavLink to="/favorites" className="nav-link" onClick={onNavigate}><Icon name="heart" size={18} /> <span className="nav-label">Favorites</span></NavLink>
      <span className="avatar" title={`${user.name} (${user.role})`}>{user.name.split(' ').map((p) => p[0]).slice(0, 2).join('')}</span>
      <button type="button" className="icon-btn" aria-label="Log out" title="Log out" onClick={onLogout}>
        <Icon name="logout" size={18} />
      </button>
    </div>
  );
}

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [askLogout, setAskLogout] = useState(false);
  const [canInstall, install] = useInstallPrompt();
  const online = useOnline();
  const { toasts, user, logout, toast } = useApp();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => { setOpen(false); window.scrollTo({ top: 0 }); }, [pathname]);

  const requestLogout = () => { setOpen(false); setAskLogout(true); };
  const confirmLogout = () => {
    setAskLogout(false);
    navigate('/'); // leave protected pages before clearing the user
    logout();
    toast('You have been logged out', 'info');
  };

  return (
    <div className="app">
      <a href="#main" className="skip-link">Skip to content</a>
      {!online && (
        <div className="offline-bar" role="status"><Icon name="wifiOff" size={16} /> You're offline — showing saved data. Prices may not be current.</div>
      )}
      <header className="topbar">
        <div className="container topbar__inner">
          <Logo />
          <nav className="topbar__nav" aria-label="Main">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className="nav-link">{n.label}</NavLink>
            ))}
          </nav>
          <div className="topbar__right">
            {canInstall && (
              <button type="button" className="btn btn--gold btn--sm hide-sm" onClick={install}><Icon name="download" size={16} /> <span className="nav-label">Install app</span></button>
            )}
            <div className="hide-md"><UserMenu onLogout={requestLogout} /></div>
            <button type="button" className="icon-btn show-md" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}><Icon name="menu" /></button>
          </div>
        </div>
      </header>

      <div className={cx('drawer', open && 'drawer--open')} aria-hidden={!open}>
        <div className="drawer__scrim" onClick={() => setOpen(false)} />
        <aside className="drawer__panel" aria-label="Menu">
          <div className="drawer__head">
            <Logo />
            <button type="button" className="icon-btn" aria-label="Close menu" onClick={() => setOpen(false)}><Icon name="x" /></button>
          </div>
          <nav className="drawer__nav">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className="drawer__link"><Icon name={n.icon} /> {n.label}</NavLink>
            ))}
            {user && <NavLink to="/favorites" className="drawer__link"><Icon name="heart" /> Favorites</NavLink>}
            {user?.role === 'merchant' && <NavLink to="/merchant" className="drawer__link"><Icon name="store" /> Merchant Dashboard</NavLink>}
            {user?.role === 'admin' && <NavLink to="/admin" className="drawer__link"><Icon name="shield" /> Admin Dashboard</NavLink>}
          </nav>
          {canInstall && <button type="button" className="btn btn--gold btn--block" onClick={install}><Icon name="download" size={16} /> Install KainWise</button>}
          <div className="drawer__foot"><UserMenu onNavigate={() => setOpen(false)} onLogout={requestLogout} /></div>
        </aside>
      </div>

      <main id="main" className="main">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="container footer__inner">
          <div className="footer__brand">
            <Logo light />
            <p>Budget-aware and nutrition-informed Filipino meal recommendations for students, workers and families.</p>
          </div>
          <div>
            <h4>Explore</h4>
            <Link to="/finder">Smart Meal Finder</Link>
            <Link to="/cook">Cook at Home</Link>
            <Link to="/buy">Buy a Meal</Link>
            <Link to="/compare">Cook vs Buy</Link>
          </div>
          <div>
            <h4>For partners</h4>
            <Link to="/register?role=merchant">List your carinderia</Link>
            <Link to="/merchant">Merchant dashboard</Link>
            <Link to="/admin">Admin dashboard</Link>
          </div>
          <div className="footer__note">
            <h4>Good to know</h4>
            <p>Ingredient costs are estimates and merchant prices may change without notice. Nutrition values are approximate and not medical advice.</p>
          </div>
        </div>
        <p className="container footer__copy">© {new Date().getFullYear()} KainWise · Eat Smart. Spend Wise.</p>
      </footer>

      <nav className="bottom-nav" aria-label="Quick navigation">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className="bottom-nav__item">
            <Icon name={n.icon} size={22} />
            <span>{n.label.replace('Cook at Home', 'Cook').replace('Buy a Meal', 'Buy').replace('Meal Finder', 'Finder')}</span>
          </NavLink>
        ))}
      </nav>

      <Modal open={askLogout} onClose={() => setAskLogout(false)} title="Log out">
        <p>Are you sure you want to log out?</p>
        <div className="btn-row btn-row--end">
          <button type="button" className="btn btn--ghost" onClick={() => setAskLogout(false)}>Cancel</button>
          <button type="button" className="btn btn--primary" onClick={confirmLogout}>Log out</button>
        </div>
      </Modal>

      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={cx('toast', `toast--${t.tone}`)}>
            <Icon name={t.tone === 'error' ? 'alert' : t.tone === 'info' ? 'info' : 'check'} size={18} /> {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}