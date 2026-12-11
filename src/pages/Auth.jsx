import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { useApp } from '../context/AppContext.jsx';
import { AREAS } from '../data/merchants.js';
import { cx } from '../lib/format.js';

const homeFor = (u) => (u.role === 'admin' ? '/admin' : u.role === 'merchant' ? '/merchant' : '/finder');

function AuthShell({ title, subtitle, children }) {
  return (
    <div className="auth">
      <div className="auth__art" aria-hidden="true">
        <div className="auth__art-inner">
          <span className="auth__badge"><img src="/icons/logo-mark-256.png" alt="" /></span>
          <h2>Eat Smart.<br />Spend Wise.</h2>
          <p>Budget-aware Filipino meals — cooked at home or bought from your favorite carinderia.</p>
        </div>
      </div>
      <div className="auth__panel">
        <div className="auth__card">
          <Link to="/" className="auth__logo"><img src="/icons/logo-full-720.png" alt="KainWise — Eat Smart. Spend Wise." /></Link>
          <h1 className="page-title">{title}</h1>
          <p className="page-sub">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

export function Login() {
  const { login, toast } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const res = await login(email, password);
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast(`Welcome back, ${res.user.name.split(' ')[0]}!`);
    navigate(location.state?.from || homeFor(res.user), { replace: true });
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to save favorites, manage your menu, or administer KainWise.">
      <form onSubmit={submit} className="form" noValidate>
        {error && <p className="alert alert--error" role="alert"><Icon name="alert" size={16} /> {error}</p>}
        <label className="field">
          <span className="label">Email</span>
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
        </label>
        <label className="field">
          <span className="label">Password</span>
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" />
        </label>
        <button className="btn btn--primary btn--block btn--lg" type="submit" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
      </form>
      <p className="auth__switch">New to KainWise? <Link to="/register">Create an account</Link></p>
      <p className="auth__switch"><Link to="/finder">Continue as guest →</Link></p>
    </AuthShell>
  );
}

export function Register() {
  const { register, toast } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [role, setRole] = useState(params.get('role') === 'merchant' ? 'merchant' : 'user');
  const [form, setForm] = useState({ name: '', email: '', password: '', businessName: '', area: 'centro' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) return setError('Please enter your name and a valid email.');
    if (form.password.length < 8) return setError('Password must be at least 8 characters.');
    if (role === 'merchant' && !form.businessName.trim()) return setError('Please enter your carinderia name.');
    setBusy(true);
    setError('');
    const { name, email, password, businessName, area } = form;
    const res = await register({
      name, email, password, role,
      ...(role === 'merchant' && { storeName: businessName, area, barangay: AREAS.find((a) => a.id === area).label }),
    });
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast(role === 'merchant' ? 'Account created! Your carinderia is pending verification.' : 'Welcome to KainWise!');
    navigate(homeFor(res.user));
  };

  return (
    <AuthShell title="Create your account" subtitle="Searching is free without an account — sign up to save favorites or list your carinderia.">
      <div className="segmented segmented--block" role="radiogroup" aria-label="Account type">
        <button type="button" role="radio" aria-checked={role === 'user'} className={cx(role === 'user' && 'is-active')} onClick={() => setRole('user')}><Icon name="user" size={16} /> Meal seeker</button>
        <button type="button" role="radio" aria-checked={role === 'merchant'} className={cx(role === 'merchant' && 'is-active')} onClick={() => setRole('merchant')}><Icon name="store" size={16} /> Carinderia owner</button>
      </div>
      <form onSubmit={submit} className="form" noValidate>
        {error && <p className="alert alert--error" role="alert"><Icon name="alert" size={16} /> {error}</p>}
        <label className="field"><span className="label">Full name</span><input value={form.name} onChange={set('name')} autoComplete="name" required /></label>
        <label className="field"><span className="label">Email</span><input type="email" value={form.email} onChange={set('email')} autoComplete="email" required /></label>
        <label className="field"><span className="label">Password</span><input type="password" value={form.password} onChange={set('password')} autoComplete="new-password" minLength={8} required /><span className="caption">At least 8 characters.</span></label>
        {role === 'merchant' && (
          <>
            <label className="field"><span className="label">Carinderia name</span><input value={form.businessName} onChange={set('businessName')} required /></label>
            <label className="field">
              <span className="label">Location</span>
              <select value={form.area} onChange={set('area')}>
                {AREAS.filter((a) => a.id !== 'all').map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
              </select>
            </label>
            <p className="alert alert--info"><Icon name="info" size={16} /> An administrator will verify your carinderia before it appears in search results.</p>
          </>
        )}
        <button className="btn btn--primary btn--block btn--lg" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p className="auth__switch">Already have an account? <Link to="/login">Log in</Link></p>
    </AuthShell>
  );
}