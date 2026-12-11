import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from './Icon.jsx';
import Dish3D from './Dish3D.jsx';
import { useApp } from '../context/AppContext.jsx';
import { cx, formatDate, isStale, relativeDate } from '../lib/format.js';
import { ALLERGENS, DIETS } from '../data/recipes.js';

export function Logo({ compact = false, light = false }) {
  return (
    <Link to="/" className={cx('logo', light && 'logo--light')} aria-label="KainWise home">
      <img src="/icons/logo-mark-256.png" alt="" className="logo__mark" width="56" height="44" />
      {!compact && (
        <span className="logo__text">
          <span className="logo__word"><b>Kain</b><i>Wise</i></span>
          <small>Eat Smart. Spend Wise.</small>
        </span>
      )}
    </Link>
  );
}

export function FoodArt({ emoji, hue = 30, size = 'md', className, dish }) {
  return (
    <div className={cx('food-art', `food-art--${size}`, dish && 'food-art--3d', className)} style={{ '--h': hue }} aria-hidden="true">
      {dish ? <Dish3D dish={dish} emoji={emoji} variant={size === 'md' ? 'wide' : 'square'} /> : <span>{emoji}</span>}
    </div>
  );
}

export function Chip({ active, onClick, children, icon }) {
  return (
    <button type="button" className={cx('chip', active && 'chip--active')} onClick={onClick} aria-pressed={!!active}>
      {active ? <Icon name="check" size={14} /> : icon ? <Icon name={icon} size={14} /> : null}
      {children}
    </button>
  );
}

export function Badge({ tone = 'neutral', children, icon }) {
  return <span className={cx('badge', `badge--${tone}`)}>{icon && <Icon name={icon} size={12} />}{children}</span>;
}

const DIET_LABEL = Object.fromEntries(DIETS.map((d) => [d.id, d.label]));
const ALLERGEN_LABEL = Object.fromEntries(ALLERGENS.map((d) => [d.id, d.label]));
export const dietLabel = (id) => DIET_LABEL[id] || id;
export const allergenLabel = (id) => ALLERGEN_LABEL[id] || id;

export function TagList({ tags = [], max = 3 }) {
  const shown = tags.slice(0, max);
  return (
    <div className="tag-list">
      {shown.map((t) => <Badge key={t} tone="leaf" icon="leaf">{dietLabel(t)}</Badge>)}
    </div>
  );
}

export function AllergenList({ allergens }) {
  if (allergens == null) return <Badge tone="warning" icon="alert">Allergen info not declared</Badge>;
  if (!allergens.length) return <Badge tone="success" icon="check">No common allergens listed</Badge>;
  return (
    <div className="tag-list">
      {allergens.map((a) => <Badge key={a} tone="error">Contains {allergenLabel(a)}</Badge>)}
    </div>
  );
}

/** Shows when and where a price came from — keeps price uncertainty visible. */
export function PriceSource({ updatedAt, source, location, kind = 'estimate' }) {
  const stale = isStale(updatedAt);
  return (
    <p className={cx('price-source', stale && 'price-source--stale')} title={formatDate(updatedAt)}>
      <Icon name={stale ? 'alert' : 'info'} size={13} />
      <span>
        {kind === 'estimate' ? 'Estimated' : 'Merchant-listed'} · updated {relativeDate(updatedAt)}
        {source && <> · {source}</>}
        {location && <> · {location}</>}
        {stale && <strong> · Price may be outdated</strong>}
      </span>
    </p>
  );
}

export function BudgetMeter({ spend, budget }) {
  const pct = Math.min(100, (spend / Math.max(budget, 1)) * 100);
  const tone = pct > 100 ? 'error' : pct > 85 ? 'warning' : 'success';
  return (
    <div className="budget-meter" aria-label={`Uses ${Math.round(pct)}% of budget`}>
      <div className={cx('budget-meter__bar', `budget-meter__bar--${tone}`)} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function NutritionPanel({ nutrition, note }) {
  if (!nutrition) {
    return (
      <div className="nutrition nutrition--empty">
        <Icon name="info" size={16} /> Verified nutrition information is not yet available for this item.
      </div>
    );
  }
  const items = [
    { k: 'calories', label: 'Calories', unit: 'kcal', max: 800 },
    { k: 'protein', label: 'Protein', unit: 'g', max: 50 },
    { k: 'carbs', label: 'Carbs', unit: 'g', max: 100 },
    { k: 'fat', label: 'Fat', unit: 'g', max: 50 },
  ];
  if (nutrition.fiber != null) items.push({ k: 'fiber', label: 'Fiber', unit: 'g', max: 15 });
  return (
    <div className="nutrition">
      <div className="nutrition__grid">
        {items.map((it) => (
          <div key={it.k} className={cx('nutrition__item', `nutrition__item--${it.k}`)}>
            <span className="nutrition__value">{nutrition[it.k]}<small>{it.unit}</small></span>
            <span className="nutrition__label">{it.label}</span>
            <span className="nutrition__bar"><i style={{ width: `${Math.min(100, (nutrition[it.k] / it.max) * 100)}%` }} /></span>
          </div>
        ))}
      </div>
      <p className="caption">{note || 'Approximate values per serving. Not intended as individualized medical advice.'}</p>
    </div>
  );
}

export function EmptyState({ icon = 'search', title, children, action }) {
  return (
    <div className="empty">
      <div className="empty__icon"><Icon name={icon} size={28} /></div>
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function FavoriteButton({ type, id, label = false }) {
  const { isFavorite, toggleFavorite, user, toast } = useApp();
  const navigate = useNavigate();
  const fav = isFavorite(type, id);
  const onClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast('Log in to save favorites', 'info');
      navigate('/login', { state: { from: window.location.pathname } });
      return;
    }
    toggleFavorite(type, id);
    toast(fav ? 'Removed from favorites' : 'Saved to favorites');
  };
  return (
    <button type="button" className={cx('fav-btn', fav && 'fav-btn--on', label && 'fav-btn--label')} onClick={onClick} aria-pressed={fav} aria-label={fav ? 'Remove from favorites' : 'Save to favorites'}>
      <Icon name="heart" size={18} fill={fav ? 'currentColor' : 'none'} />
      {label && <span>{fav ? 'Saved' : 'Save'}</span>}
    </button>
  );
}

export function Modal({ open, onClose, title, children, footer }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal__panel">
        <header className="modal__head">
          <h3>{title}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
        </header>
        <div className="modal__body">{children}</div>
        {footer && <footer className="modal__foot">{footer}</footer>}
      </div>
    </div>
  );
}

/** Feedback / price report form (US-10, FR-13). */
export function FeedbackButton({ targetType, targetId, label = 'Report price or give feedback' }) {
  const { submitFeedback, toast } = useApp();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState('review');
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    submitFeedback({ type, targetType, targetId, message: message.trim(), rating: type === 'review' ? rating : null });
    toast('Thank you! Your feedback was sent to the KainWise team.');
    setOpen(false);
    setMessage('');
  };
  return (
    <>
      <button type="button" className="btn btn--ghost btn--sm" onClick={() => setOpen(true)}>
        <Icon name="flag" size={16} /> {label}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Send feedback">
        <form onSubmit={submit} className="form">
          <div className="segmented" role="radiogroup" aria-label="Feedback type">
            {[['review', 'Review'], ['price', 'Wrong price'], ['info', 'Wrong info']].map(([v, l]) => (
              <button key={v} type="button" role="radio" aria-checked={type === v} className={cx(type === v && 'is-active')} onClick={() => setType(v)}>{l}</button>
            ))}
          </div>
          {type === 'review' && (
            <div className="field">
              <span className="label">Rating</span>
              <div className="stars" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star`} onClick={() => setRating(n)} className={cx(n <= rating && 'on')}>
                    <Icon name="star" size={24} fill={n <= rating ? 'currentColor' : 'none'} />
                  </button>
                ))}
              </div>
            </div>
          )}
          <label className="field">
            <span className="label">{type === 'price' ? 'What is the current price?' : 'Your message'}</span>
            <textarea rows={4} value={message} onChange={(e) => setMessage(e.target.value)} required placeholder={type === 'price' ? 'e.g. It is now ₱90 at this carinderia.' : 'Tell us what you think…'} />
          </label>
          <button className="btn btn--primary btn--block" type="submit">Send feedback</button>
        </form>
      </Modal>
    </>
  );
}

export function Stepper({ value, onChange, min = 1, max = 20, label }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} aria-label="Decrease" disabled={value <= min}><Icon name="minus" size={16} /></button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} aria-label="Increase" disabled={value >= max}><Icon name="plus" size={16} /></button>
    </div>
  );
}

export function PageHeader({ eyebrow, title, children, actions }) {
  return (
    <header className="page-head">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="page-title">{title}</h1>
        {children && <p className="page-sub">{children}</p>}
      </div>
      {actions && <div className="page-head__actions">{actions}</div>}
    </header>
  );
}
