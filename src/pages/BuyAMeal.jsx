import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { MenuCard } from '../components/MealCards.jsx';
import { Badge, EmptyState, PageHeader } from '../components/ui.jsx';
import { useApp } from '../context/AppContext.jsx';
import { AREAS } from '../data/merchants.js';
import { cx, formatPeso } from '../lib/format.js';
import { FilterSidebar, useRecommendations } from './Finder.jsx';

export function MerchantCard({ m, items }) {
  const area = AREAS.find((a) => a.id === m.area)?.label;
  const avail = items.filter((i) => i.available);
  const min = avail.length ? Math.min(...avail.map((i) => i.price)) : null;
  return (
    <Link to={`/carinderia/${m.id}`} className="merchant-card">
      <div className="merchant-card__art" aria-hidden="true">{m.emoji}</div>
      <div className="merchant-card__body">
        <div className="merchant-card__top">
          <h3 className="card-title">{m.name}</h3>
          {m.status === 'verified' && <Badge tone="success" icon="shield">Verified</Badge>}
        </div>
        <p className="caption"><Icon name="pin" size={12} /> {area} · {m.address}</p>
        <div className="merchant-card__meta">
          <span><Icon name="star" size={14} fill="currentColor" className="text-gold" /> {m.rating || 'New'} {m.reviews ? <small>({m.reviews})</small> : null}</span>
          <span><Icon name="clock" size={14} /> {m.hours}</span>
          <span><Icon name="pin" size={14} /> {m.walkMinutes} min walk</span>
        </div>
        <p className="merchant-card__foot">
          <span>{avail.length} dishes available</span>
          {min != null && <span>from <b className="text-orange">{formatPeso(min)}</b></span>}
        </p>
      </div>
    </Link>
  );
}

export default function BuyAMeal() {
  const { prefs, updatePrefs, merchants, menuItems } = useApp();
  const { buy } = useRecommendations();
  const [view, setView] = useState('meals');

  const visibleMerchants = useMemo(() => merchants
    .filter((m) => m.status === 'verified' && (prefs.area === 'all' || m.area === prefs.area))
    .sort((a, b) => a.walkMinutes - b.walkMinutes), [merchants, prefs.area]);

  return (
    <div className="container section">
      <PageHeader eyebrow="Buy a Meal" title="Affordable ulam from nearby carinderias">
        Merchant-listed prices from participating carinderias in Naga City. Prices may change — check the update date.
      </PageHeader>

      <div className="area-tabs" role="tablist" aria-label="Location">
        {AREAS.map((a) => (
          <button key={a.id} role="tab" aria-selected={prefs.area === a.id} className={cx('area-tab', prefs.area === a.id && 'is-active')} onClick={() => updatePrefs({ area: a.id })}>
            <Icon name="pin" size={14} /> {a.label}
          </button>
        ))}
      </div>

      <div className="with-sidebar">
        <FilterSidebar showArea={false} showTime={false} />
        <div className="results">
          <div className="results__bar">
            <div className="segmented" role="tablist" aria-label="View">
              <button role="tab" aria-selected={view === 'meals'} className={cx(view === 'meals' && 'is-active')} onClick={() => setView('meals')}><Icon name="utensils" size={16} /> Meals</button>
              <button role="tab" aria-selected={view === 'places'} className={cx(view === 'places' && 'is-active')} onClick={() => setView('places')}><Icon name="store" size={16} /> Carinderias</button>
            </div>
            <span className="caption">
              {view === 'meals'
                ? <><b>{buy.results.length}</b> meals within {formatPeso(prefs.budget)}{buy.excluded.unavailable > 0 && <> · {buy.excluded.unavailable} sold out</>}</>
                : <><b>{visibleMerchants.length}</b> carinderias</>}
            </span>
          </div>

          {view === 'meals' ? (
            buy.results.length ? (
              <div className="card-grid">
                {buy.results.map((r, i) => <MenuCard key={r.id} rec={r} rank={i} />)}
              </div>
            ) : (
              <EmptyState
                icon="store" title="No matching meals available"
                action={<button className="btn btn--primary" onClick={() => updatePrefs({ area: 'all' })}>Search all areas</button>}
              >
                Try changing your budget, location, or preferences.
              </EmptyState>
            )
          ) : (
            <div className="merchant-list">
              {visibleMerchants.map((m) => <MerchantCard key={m.id} m={m} items={menuItems.filter((i) => i.merchantId === m.id)} />)}
              {!visibleMerchants.length && <EmptyState icon="store" title="No partner carinderias in this area yet" />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
