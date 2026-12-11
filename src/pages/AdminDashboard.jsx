import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { Badge, EmptyState, FoodArt, Modal, PageHeader } from '../components/ui.jsx';
import RecipeManager from '../components/RecipeManager.jsx';
import { useApp } from '../context/AppContext.jsx';
import { AREAS } from '../data/merchants.js';
import { costRecipe } from '../lib/engine.js';
import { cx, formatDate, formatPeso, isStale, relativeDate } from '../lib/format.js';

const TABS = [
  ['overview', 'Overview', 'chart'],
  ['prices', 'Ingredient prices', 'wallet'],
  ['merchants', 'Merchants', 'store'],
  ['reports', 'Reports & feedback', 'flag'],
  ['recipes', 'Recipes', 'pot'],
  ['users', 'Users', 'users'],
  ['activity', 'Activity log', 'activity'],
];

function PriceForm({ ing, onSave, onCancel }) {
  const [price, setPrice] = useState(ing.price);
  const [source, setSource] = useState(ing.source);
  const [location, setLocation] = useState(ing.location);
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); if (Number(price) > 0) onSave({ price: Number(price), source, location }); }}>
      <p className="caption">Current: ₱{ing.price}/{ing.unit} · {ing.source} · updated {formatDate(ing.updatedAt)}</p>
      <label className="field"><span className="label">New price (₱ per {ing.unit})</span><input type="number" step="0.01" min="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required /></label>
      <label className="field"><span className="label">Source</span>
        <input list="sources" value={source} onChange={(e) => setSource(e.target.value)} required />
        <datalist id="sources"><option value="DA Bantay Presyo" /><option value="DTI SRP" /><option value="Admin survey" /><option value="Merchant survey" /></datalist>
      </label>
      <label className="field"><span className="label">Market / location</span><input value={location} onChange={(e) => setLocation(e.target.value)} required /></label>
      <p className="alert alert--info"><Icon name="info" size={16} /> Saving records today's date and automatically recalculates every recipe that uses this ingredient.</p>
      <div className="btn-row btn-row--end">
        <button type="button" className="btn btn--ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn--primary">Update price</button>
      </div>
    </form>
  );
}

export default function AdminDashboard() {
  const app = useApp();
  const { ingredients, ingMap, merchants, menuItems, feedback, users, activity, recipes, recipeMap, merchantMap, toast } = app;
  const [tab, setTab] = useState('overview');
  const [q, setQ] = useState('');
  const [editIng, setEditIng] = useState(null);
  const [reportFilter, setReportFilter] = useState('open');

  const staleIngs = ingredients.filter((i) => isStale(i.updatedAt));
  const pending = merchants.filter((m) => m.status === 'pending');
  const openReports = feedback.filter((f) => f.status === 'open');
  const filteredIngs = useMemo(() => ingredients.filter((i) => `${i.name} ${i.category} ${i.source}`.toLowerCase().includes(q.toLowerCase())), [ingredients, q]);

  const targetName = (f) => (f.targetType === 'menu' ? menuItems.find((i) => i.id === f.targetId)?.name
    : f.targetType === 'recipe' ? recipeMap[f.targetId]?.name : ingMap[f.targetId]?.name) || f.targetId;

  return (
    <div className="container section">
      <PageHeader eyebrow="Administrator" title="KainWise Admin Dashboard">
        Manage food data quality, verify merchants and review reports.
      </PageHeader>

      <div className="tabs tabs--scroll" role="tablist">
        {TABS.map(([k, l, ic]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={cx('tab', tab === k && 'is-active')} onClick={() => setTab(k)}>
            <Icon name={ic} size={16} /> {l}
            {k === 'reports' && openReports.length > 0 && <span className="tab__count">{openReports.length}</span>}
            {k === 'merchants' && pending.length > 0 && <span className="tab__count">{pending.length}</span>}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          <div className="stat-row">
            <div className="stat"><Icon name="pot" size={22} /><b>{recipes.length}</b><span>recipes</span></div>
            <div className="stat"><Icon name="basket" size={22} /><b>{ingredients.length}</b><span>ingredients priced</span></div>
            <div className="stat"><Icon name="store" size={22} /><b>{merchants.filter((m) => m.status === 'verified').length}</b><span>verified merchants</span></div>
          </div>
          <div className="admin-grid">
            <button className="todo-card" onClick={() => setTab('prices')}>
              <span className="todo-card__icon todo-card__icon--warning"><Icon name="alert" /></span>
              <b>{staleIngs.length} outdated prices</b><span className="caption">Older than 30 days</span>
            </button>
            <button className="todo-card" onClick={() => setTab('merchants')}>
              <span className="todo-card__icon todo-card__icon--info"><Icon name="shield" /></span>
              <b>{pending.length} merchants to verify</b><span className="caption">Awaiting review</span>
            </button>
            <button className="todo-card" onClick={() => setTab('reports')}>
              <span className="todo-card__icon todo-card__icon--error"><Icon name="flag" /></span>
              <b>{openReports.length} open reports</b><span className="caption">Feedback & price reports</span>
            </button>
          </div>
          <section className="card">
            <h2 className="section-heading">Recent activity</h2>
            {activity.length ? (
              <ul className="activity">{activity.slice(0, 6).map((a) => <li key={a.id}><Badge tone="neutral">{a.action}</Badge> {a.detail} <span className="caption">· {a.actor} · {relativeDate(a.at)}</span></li>)}</ul>
            ) : <p className="caption">No activity recorded yet. Changes made by admins and merchants will appear here.</p>}
          </section>
        </>
      )}

      {tab === 'prices' && (
        <>
          <div className="toolbar">
            <label className="search-input"><Icon name="search" size={16} /><input type="search" placeholder="Search ingredients, categories, sources" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search ingredients" /></label>
            <span className="caption">{staleIngs.length} outdated</span>
          </div>
          <div className="table-wrap card">
            <table className="table">
              <thead><tr><th>Ingredient</th><th>Price</th><th>Source</th><th>Location</th><th>Updated</th><th aria-label="Actions" /></tr></thead>
              <tbody>
                {filteredIngs.map((i) => (
                  <tr key={i.id}>
                    <td data-label="Ingredient"><b>{i.name}</b><br /><span className="caption">{i.category}</span></td>
                    <td data-label="Price"><b>₱{i.price < 1 ? i.price.toFixed(2) : i.price}</b><span className="caption">/{i.unit}</span></td>
                    <td data-label="Source">{i.source}</td>
                    <td data-label="Location"><span className="caption">{i.location}</span></td>
                    <td data-label="Updated">{isStale(i.updatedAt) ? <Badge tone="warning" icon="alert">{relativeDate(i.updatedAt)}</Badge> : <span className="caption">{relativeDate(i.updatedAt)}</span>}</td>
                    <td className="table-actions"><button className="btn btn--outline btn--sm" onClick={() => setEditIng(i)}><Icon name="edit" size={14} /> Update</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'merchants' && (
        <div className="table-wrap card">
          <table className="table">
            <thead><tr><th>Carinderia</th><th>Area</th><th>Menu</th><th>Status</th><th aria-label="Actions" /></tr></thead>
            <tbody>
              {merchants.map((m) => (
                <tr key={m.id}>
                  <td data-label="Carinderia"><b>{m.emoji} {m.name}</b><br /><span className="caption">{m.address}</span></td>
                  <td data-label="Area">{AREAS.find((a) => a.id === m.area)?.label}</td>
                  <td data-label="Menu">{menuItems.filter((i) => i.merchantId === m.id).length} items</td>
                  <td data-label="Status"><Badge tone={m.status === 'verified' ? 'success' : m.status === 'pending' ? 'warning' : 'error'}>{m.status}</Badge></td>
                  <td className="table-actions">
                    {m.status !== 'verified' && <button className="btn btn--primary btn--sm" onClick={() => { app.updateMerchant(m.id, { status: 'verified' }); toast(`${m.name} verified`); }}><Icon name="check" size={14} /> Verify</button>}
                    {m.status === 'verified' && <button className="btn btn--ghost btn--sm" onClick={() => { app.updateMerchant(m.id, { status: 'suspended' }); toast(`${m.name} suspended`, 'info'); }}>Suspend</button>}
                    {m.status === 'verified' && <Link className="icon-btn" to={`/carinderia/${m.id}`} aria-label="View public page"><Icon name="chevronRight" size={18} /></Link>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'reports' && (
        <>
          <div className="segmented" role="tablist">
            {['open', 'resolved', 'all'].map((s) => <button key={s} role="tab" aria-selected={reportFilter === s} className={cx(reportFilter === s && 'is-active')} onClick={() => setReportFilter(s)}>{s[0].toUpperCase() + s.slice(1)}</button>)}
          </div>
          <ul className="reviews" style={{ marginTop: 16 }}>
            {feedback.filter((f) => reportFilter === 'all' || f.status === reportFilter).map((f) => (
              <li key={f.id} className="card">
                <div className="review-head">
                  <div>
                    <Badge tone={f.type === 'price' ? 'warning' : f.type === 'info' ? 'info' : 'success'}>{f.type === 'price' ? 'Price report' : f.type === 'info' ? 'Info correction' : `${f.rating}★ review`}</Badge>
                    {' '}<b>{targetName(f)}</b> <span className="caption">({f.targetType === 'menu' ? merchantMap[menuItems.find((i) => i.id === f.targetId)?.merchantId]?.name : f.targetType})</span>
                  </div>
                  <Badge tone={f.status === 'open' ? 'error' : 'success'}>{f.status}</Badge>
                </div>
                <p>{f.message}</p>
                <div className="review-head">
                  <span className="caption">{f.user} · {relativeDate(f.createdAt)}</span>
                  <div className="btn-row">
                    {f.targetType === 'ingredient' && <button className="btn btn--outline btn--sm" onClick={() => setEditIng(ingMap[f.targetId])}>Update price</button>}
                    {f.status === 'open'
                      ? <button className="btn btn--primary btn--sm" onClick={() => { app.setFeedbackStatus(f.id, 'resolved'); toast('Report resolved'); }}><Icon name="check" size={14} /> Mark resolved</button>
                      : <button className="btn btn--ghost btn--sm" onClick={() => app.setFeedbackStatus(f.id, 'open')}>Reopen</button>}
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {!feedback.filter((f) => reportFilter === 'all' || f.status === reportFilter).length && <EmptyState icon="check" title="All caught up!" />}
        </>
      )}

      {tab === 'recipes' && <RecipeManager />}

      {tab === 'users' && (
        <div className="table-wrap card">
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.email}>
                  <td data-label="Name"><b>{u.name}</b></td>
                  <td data-label="Email">{u.email}</td>
                  <td data-label="Role">
                    <select value={u.role} onChange={(e) => { app.setUserRole(u.email, e.target.value); toast('Role updated'); }} disabled={u.email === app.user.email} aria-label={`Role of ${u.name}`}>
                      <option value="user">Meal seeker</option>
                      <option value="merchant">Merchant</option>
                      <option value="admin">Administrator</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'activity' && (
        activity.length ? (
          <div className="table-wrap card">
            <table className="table">
              <thead><tr><th>When</th><th>Who</th><th>Type</th><th>Details</th></tr></thead>
              <tbody>
                {activity.map((a) => (
                  <tr key={a.id}>
                    <td data-label="When"><span className="caption">{new Date(a.at).toLocaleString('en-PH')}</span></td>
                    <td data-label="Who">{a.actor}</td>
                    <td data-label="Type"><Badge tone="neutral">{a.action}</Badge></td>
                    <td data-label="Details">{a.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState icon="activity" title="No activity yet" />
      )}

      <Modal open={!!editIng} onClose={() => setEditIng(null)} title={`Update price — ${editIng?.name ?? ''}`}>
        {editIng && <PriceForm ing={editIng} onCancel={() => setEditIng(null)} onSave={(p) => { app.updateIngredientPrice(editIng.id, p); toast(`${editIng.name} price updated`); setEditIng(null); }} />}
      </Modal>
    </div>
  );
}
