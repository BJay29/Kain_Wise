import { useMemo, useState } from 'react';
import Icon from '../components/Icon.jsx';
import { RecipeCard } from '../components/MealCards.jsx';
import { EmptyState, PageHeader } from '../components/ui.jsx';
import { useApp } from '../context/AppContext.jsx';
import { INGREDIENT_CATEGORIES } from '../data/ingredients.js';
import { formatPeso, cx } from '../lib/format.js';
import { FilterSidebar, useRecommendations } from './Finder.jsx';
import { DEFAULT_PANTRY } from '../data/ingredients.js';

const CAT_ICON = { Grains: '🌾', 'Meat & Poultry': '🍖', Seafood: '🐟', 'Eggs & Tofu': '🥚', Vegetables: '🥬', Aromatics: '🧄', 'Pantry & Condiments': '🧂' };

function PantryManager() {
  const { ingredients, pantry, togglePantry, setPantry } = useApp();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const list = useMemo(() => ingredients.filter((i) =>
    (cat === 'all' || i.category === cat) && i.name.toLowerCase().includes(q.toLowerCase())), [ingredients, q, cat]);

  return (
    <section className="card pantry" aria-labelledby="pantry-title">
      <div className="pantry__head">
        <div>
          <h2 id="pantry-title" className="section-heading"><Icon name="basket" size={20} /> My pantry</h2>
          <p className="caption">Select what's already in your kitchen. We'll only count the cost of what you still need to buy.</p>
        </div>
        <div className="btn-row">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setPantry(DEFAULT_PANTRY)}>Basics only</button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setPantry([])}>Clear</button>
        </div>
      </div>

      <div className="pantry__tools">
        <label className="search-input">
          <Icon name="search" size={16} />
          <input type="search" placeholder="Search ingredients (e.g. itlog, kangkong)" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search ingredients" />
        </label>
        <div className="chip-row chip-row--scroll">
          <button type="button" className={cx('chip', cat === 'all' && 'chip--active')} onClick={() => setCat('all')}>All</button>
          {INGREDIENT_CATEGORIES.map((c) => (
            <button key={c} type="button" className={cx('chip', cat === c && 'chip--active')} onClick={() => setCat(c)}>{CAT_ICON[c]} {c}</button>
          ))}
        </div>
      </div>

      <div className="pantry__grid">
        {list.map((i) => {
          const on = pantry.includes(i.id);
          return (
            <label key={i.id} className={cx('pantry-item', on && 'pantry-item--on')}>
              <input type="checkbox" checked={on} onChange={() => togglePantry(i.id)} />
              <span className="pantry-item__check"><Icon name="check" size={14} /></span>
              <span className="pantry-item__name">{i.name}</span>
              <span className="pantry-item__price">₱{i.price < 1 ? i.price.toFixed(2) : i.price}/{i.unit}</span>
            </label>
          );
        })}
        {!list.length && <p className="caption">No ingredients match “{q}”.</p>}
      </div>
      <p className="pantry__summary"><b>{pantry.length}</b> ingredient{pantry.length !== 1 && 's'} selected</p>
    </section>
  );
}

export default function CookAtHome() {
  const { prefs } = useApp();
  const { cook } = useRecommendations();
  const [showPantry, setShowPantry] = useState(true);
  const cheapest = cook.results.reduce((m, r) => (m == null || r.spend < m ? r.spend : m), null);

  return (
    <div className="container section">
      <PageHeader eyebrow="Cook at Home" title="Lutong bahay within your budget">
        Match Filipino recipes with what's in your kitchen and see exactly how much the missing ingredients will cost.
      </PageHeader>

      <div className="with-sidebar">
        <FilterSidebar showArea={false} showTime />
        <div className="results">
          <button type="button" className="collapse-toggle" onClick={() => setShowPantry((s) => !s)} aria-expanded={showPantry}>
            <Icon name="basket" size={18} /> {showPantry ? 'Hide pantry' : 'Show pantry'}
            <Icon name="chevronRight" size={16} className={cx('rot', showPantry && 'rot--90')} />
          </button>
          {showPantry && <PantryManager />}

          <div className="results__bar">
            <h2 className="section-heading">Recommended recipes</h2>
            {cheapest != null && <span className="caption">From <b className="text-orange">{formatPeso(cheapest)}</b> for {prefs.people} {prefs.people > 1 ? 'people' : 'person'}</span>}
          </div>
          <p className="results__count">
            <b>{cook.results.length}</b> recipe{cook.results.length !== 1 && 's'} within {formatPeso(prefs.budget)}
            {cook.excluded.budget > 0 && <> · {cook.excluded.budget} over budget</>}
            {cook.excluded.filters > 0 && <> · {cook.excluded.filters} excluded by your filters</>}
          </p>
          {cook.results.length ? (
            <div className="card-grid">
              {cook.results.map((r, i) => <RecipeCard key={r.id} rec={r} rank={i} />)}
            </div>
          ) : (
            <EmptyState icon="pot" title="No recipes fit yet">
              Add more pantry items, raise your budget, or loosen your dietary filters to see more recipes.
            </EmptyState>
          )}
        </div>
      </div>
    </div>
  );
}
