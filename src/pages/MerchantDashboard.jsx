import { useState } from 'react';
import Icon from '../components/Icon.jsx';
import { Badge, EmptyState, FoodArt, Modal, PageHeader } from '../components/ui.jsx';
import { useApp } from '../context/AppContext.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { ALLERGENS, DIETS, MEAL_TYPES } from '../data/recipes.js';
import { AREAS } from '../data/merchants.js';
import { cx, formatPeso, isStale, relativeDate } from '../lib/format.js';

const EMOJIS = ['🍛', '🍗', '🍲', '🐟', '🥬', '🍳', '🍜', '🥘', '🍆', '🥩', '🍌', '🥕', '🍢', '🫘'];
const blankItem = (merchantId) => ({
  merchantId, name: '', emoji: '🍛', hue: 30, price: 60, available: true, limited: false, dishId: null,
  mealTypes: ['lunch', 'dinner'], tags: [], allergens: [], nutrition: null,
});

function MenuItemForm({ initial, onSave, onCancel, recipes }) {
  const [f, setF] = useState(initial);
  const [declared, setDeclared] = useState(initial.allergens != null);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const toggleIn = (k, v) => set(k, (f[k] || []).includes(v) ? f[k].filter((x) => x !== v) : [...(f[k] || []), v]);
  const [err, setErr] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr('Please enter a dish name.');
    if (!(Number(f.price) > 0)) return setErr('Price must be greater than ₱0.');
    onSave({ ...f, name: f.name.trim(), price: Number(f.price), allergens: declared ? f.allergens || [] : null });
  };

  return (
    <form className="form" onSubmit={submit}>
      {err && <p className="alert alert--error"><Icon name="alert" size={16} /> {err}</p>}
      <div className="field">
        <span className="label">Icon</span>
        <div className="emoji-pick">
          {EMOJIS.map((em) => <button key={em} type="button" className={cx(f.emoji === em && 'is-active')} onClick={() => set('emoji', em)} aria-label={`Use ${em}`}>{em}</button>)}
        </div>
      </div>
      <div className="field-row">
        <label className="field"><span className="label">Dish name</span><input value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Pork Adobo + Rice" required /></label>
        <label className="field"><span className="label">Price (₱)</span><input type="number" min="1" step="1" value={f.price} onChange={(e) => set('price', e.target.value)} required /></label>
      </div>
      <label className="field">
        <span className="label">Matches KainWise recipe (for Cook vs Buy)</span>
        <select value={f.dishId || ''} onChange={(e) => set('dishId', e.target.value || null)}>
          <option value="">— None —</option>
          {recipes.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </label>
      <fieldset className="field">
        <legend className="label">Served for</legend>
        <div className="chip-row">
          {MEAL_TYPES.filter((m) => m.id !== 'any').map((m) => <button key={m.id} type="button" className={cx('chip', f.mealTypes.includes(m.id) && 'chip--active')} onClick={() => toggleIn('mealTypes', m.id)}>{m.label.split(' (')[0]}</button>)}
        </div>
      </fieldset>
      <fieldset className="field">
        <legend className="label">Dietary tags</legend>
        <div className="chip-row">
          {DIETS.map((d) => <button key={d.id} type="button" className={cx('chip', f.tags.includes(d.id) && 'chip--active')} onClick={() => toggleIn('tags', d.id)}>{d.label}</button>)}
        </div>
      </fieldset>
      <fieldset className="field">
        <legend className="label">Allergens</legend>
        <label className="switch-row"><input type="checkbox" checked={declared} onChange={(e) => setDeclared(e.target.checked)} /> I have declared allergen information</label>
        {declared && (
          <div className="chip-row">
            {ALLERGENS.map((a) => <button key={a.id} type="button" className={cx('chip', (f.allergens || []).includes(a.id) && 'chip--active chip--danger')} onClick={() => toggleIn('allergens', a.id)}>{a.label}</button>)}
          </div>
        )}
        {!declared && <span className="caption">Meals without allergen info are hidden from users who declared allergies.</span>}
      </fieldset>
      <div className="field-row">
        <label className="switch-row"><input type="checkbox" checked={f.available} onChange={(e) => set('available', e.target.checked)} /> Available today</label>
        <label className="switch-row"><input type="checkbox" checked={f.limited} onChange={(e) => set('limited', e.target.checked)} /> Limited servings</label>
      </div>
      <div className="btn-row btn-row--end">
        <button type="button" className="btn btn--ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn--primary">Save menu item</button>
      </div>
    </form>
  );
}

export default function MerchantDashboard() {
  const { user, merchantMap, menuItems, upsertMenuItem, deleteMenuItem, updateMerchant, feedback, recipes, toast } = useApp();
  const merchant = merchantMap[user.merchantId];
  const [tab, setTab] = useState('menu');
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [profile, setProfile] = useState(merchant);
  if (!merchant) return <div className="container section"><EmptyState icon="store" title="No carinderia linked to this account" /></div>;

  const items = menuItems.filter((i) => i.merchantId === merchant.id);
  const reviews = feedback.filter((f) => f.targetType === 'menu' && items.some((i) => i.id === f.targetId));
  const avail = items.filter((i) => i.available).length;
  const stale = items.filter((i) => isStale(i.updatedAt)).length;
  const quick = (item, patch, msg) => { upsertMenuItem({ ...item, ...patch }); toast(msg); };

  return (
    <div className="container section">
      <PageHeader eyebrow="Merchant Dashboard" title={merchant.name}
        actions={<button className="btn btn--primary" onClick={() => setEditing(blankItem(merchant.id))}><Icon name="plus" size={18} /> Add menu item</button>}>
        Keep your menu, prices and availability up to date so customers see accurate information.
      </PageHeader>

      {merchant.status !== 'verified' && (
        <p className="alert alert--warning"><Icon name="alert" size={18} /> Your carinderia is <b>{merchant.status}</b>. It will appear in search results once an administrator verifies it.</p>
      )}

      <div className="stat-row">
        <div className="stat"><Icon name="utensils" size={22} /><b>{items.length}</b><span>menu items</span></div>
        <div className="stat"><Icon name="check" size={22} /><b>{avail}</b><span>available today</span></div>
        <div className="stat stat--gold"><span className="stat__peso">₱</span><b>{items.length ? formatPeso(items.reduce((s, i) => s + i.price, 0) / items.length) : '—'}</b><span>average price</span></div>
        <div className={cx('stat', stale ? 'stat--warning' : '')}><Icon name="alert" size={22} /><b>{stale}</b><span>prices need updating</span></div>
      </div>

      <div className="tabs" role="tablist">
        {[['menu', 'Menu & prices', 'utensils'], ['profile', 'Store profile', 'store'], ['feedback', `Feedback (${reviews.length})`, 'message']].map(([k, l, ic]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={cx('tab', tab === k && 'is-active')} onClick={() => setTab(k)}><Icon name={ic} size={16} /> {l}</button>
        ))}
      </div>

      {tab === 'menu' && (
        items.length ? (
          <div className="table-wrap card">
            <table className="table">
              <thead><tr><th>Dish</th><th>Price</th><th>Available</th><th>Limited</th><th>Updated</th><th aria-label="Actions" /></tr></thead>
              <tbody>
                {items.map((i) => (
                  <tr key={i.id}>
                    <td data-label="Dish"><div className="table-dish"><FoodArt dish={i.dishId || i.id} emoji={i.emoji} hue={i.hue} size="xs" /><b>{i.name}</b></div></td>
                    <td data-label="Price">
                      <div className="price-edit">
                        <span>₱</span>
                        <input type="number" min="1" defaultValue={i.price} aria-label={`Price of ${i.name}`}
                          onBlur={(e) => { const v = Number(e.target.value); if (v > 0 && v !== i.price) quick(i, { price: v }, `Price updated to ${formatPeso(v)}`); }}
                          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
                      </div>
                    </td>
                    <td data-label="Available">
                      <button type="button" className={cx('toggle', i.available && 'toggle--on')} role="switch" aria-checked={i.available} aria-label={`${i.name} available`}
                        onClick={() => quick(i, { available: !i.available }, i.available ? 'Marked as sold out' : 'Marked as available')}><span /></button>
                    </td>
                    <td data-label="Limited">
                      <button type="button" className={cx('toggle toggle--warn', i.limited && 'toggle--on')} role="switch" aria-checked={i.limited} aria-label={`${i.name} limited`}
                        onClick={() => quick(i, { limited: !i.limited }, 'Availability updated')}><span /></button>
                    </td>
                    <td data-label="Updated"><span className={cx('caption', isStale(i.updatedAt) && 'text-warning')}>{relativeDate(i.updatedAt)}</span></td>
                    <td className="table-actions">
                      <button type="button" className="icon-btn" aria-label={`Edit ${i.name}`} onClick={() => setEditing(i)}><Icon name="edit" size={18} /></button>
                      <button type="button" className="icon-btn icon-btn--danger" aria-label={`Delete ${i.name}`} onClick={() => setRemoving(i)}><Icon name="trash" size={18} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState icon="utensils" title="Your menu is empty" action={<button className="btn btn--primary" onClick={() => setEditing(blankItem(merchant.id))}>Add your first dish</button>} />
      )}

      {tab === 'profile' && (
        <form className="card form form--narrow" onSubmit={(e) => { e.preventDefault(); updateMerchant(merchant.id, { name: profile.name, address: profile.address, hours: profile.hours, area: profile.area, description: profile.description }); toast('Store profile saved'); }}>
          <label className="field"><span className="label">Carinderia name</span><input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} required /></label>
          <div className="field-row">
            <label className="field"><span className="label">Location</span>
              <select value={profile.area} onChange={(e) => setProfile({ ...profile, area: e.target.value })}>
                {AREAS.filter((a) => a.id !== 'all').map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
              </select>
            </label>
            <label className="field"><span className="label">Operating hours</span><input value={profile.hours} onChange={(e) => setProfile({ ...profile, hours: e.target.value })} /></label>
          </div>
          <label className="field"><span className="label">Address</span><input value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} /></label>
          <label className="field"><span className="label">Description</span><textarea rows={3} value={profile.description} onChange={(e) => setProfile({ ...profile, description: e.target.value })} /></label>
          <button className="btn btn--primary" type="submit">Save profile</button>
        </form>
      )}

      {tab === 'feedback' && (
        reviews.length ? (
          <ul className="reviews">
            {reviews.map((r) => (
              <li key={r.id} className="card">
                <div className="review-head">
                  <b>{items.find((i) => i.id === r.targetId)?.name}</b>
                  <Badge tone={r.type === 'review' ? 'success' : 'warning'}>{r.type === 'review' ? `${r.rating}★ review` : 'Price report'}</Badge>
                </div>
                <p>{r.message}</p>
                <p className="caption">{relativeDate(r.createdAt)}</p>
              </li>
            ))}
          </ul>
        ) : <EmptyState icon="message" title="No feedback yet" />
      )}

      <ConfirmDialog open={!!removing} title="Remove menu item"
        message={`Remove "${removing?.name}" from your menu?`} confirmLabel="Remove"
        onCancel={() => setRemoving(null)}
        onConfirm={() => { deleteMenuItem(removing.id); toast('Menu item removed', 'info'); setRemoving(null); }} />

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? 'Edit menu item' : 'Add menu item'}>
        {editing && (
          <MenuItemForm initial={editing} recipes={recipes} onCancel={() => setEditing(null)}
            onSave={(item) => { upsertMenuItem(item); toast(editing.id ? 'Menu item updated' : 'Menu item added'); setEditing(null); }} />
        )}
      </Modal>
    </div>
  );
}
