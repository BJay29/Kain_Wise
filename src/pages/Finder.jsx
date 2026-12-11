import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import PreferencePanel from '../components/PreferencePanel.jsx';
import { MenuCard, RecipeCard } from '../components/MealCards.jsx';
import { EmptyState, PageHeader } from '../components/ui.jsx';
import { useApp } from '../context/AppContext.jsx';
import { recommendBuy, recommendCook } from '../lib/engine.js';
import { cx, formatPeso } from '../lib/format.js';

const SORTS = {
  best: { label: 'Best match', fn: (a, b) => b.score - a.score },
  price: { label: 'Lowest price', fn: (a, b) => a.spend - b.spend },
  protein: { label: 'Most protein', fn: (a, b) => (b.recipe?.nutrition.protein ?? b.item?.nutrition?.protein ?? 0) - (a.recipe?.nutrition.protein ?? a.item?.nutrition?.protein ?? 0) },
};

export function useRecommendations() {
  const { recipes, ingMap, menuItems, merchants, prefs, pantry } = useApp();
  const cook = useMemo(() => recommendCook(recipes, ingMap, prefs, pantry), [recipes, ingMap, prefs, pantry]);
  const buy = useMemo(() => recommendBuy(menuItems, merchants, prefs), [menuItems, merchants, prefs]);
  return { cook, buy };
}

export function FilterSidebar({ showArea, showTime, children }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn btn--outline btn--block show-lg filter-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <Icon name="filter" size={16} /> {open ? 'Hide' : 'Show'} budget & filters
      </button>
      <aside className={cx('sidebar card', open && 'sidebar--open')}>
        <h2 className="sidebar__title"><Icon name="wallet" size={18} /> Budget & preferences</h2>
        <PreferencePanel showArea={showArea} showTime={showTime} />
        {children}
      </aside>
    </>
  );
}

export default function Finder() {
  const [params, setParams] = useSearchParams();
  const mode = params.get('mode') || 'both';
  const [sort, setSort] = useState('best');
  const { prefs, updatePrefs, pantry } = useApp();
  const { cook, buy } = useRecommendations();

  const results = useMemo(() => {
    let list = [];
    if (mode !== 'buy') list = list.concat(cook.results);
    if (mode !== 'cook') list = list.concat(buy.results);
    return [...list].sort(SORTS[sort].fn);
  }, [mode, cook, buy, sort]);

  const excluded = (mode !== 'buy' ? cook.excluded.budget : 0) + (mode !== 'cook' ? buy.excluded.budget : 0);
  const filtered = (mode !== 'buy' ? cook.excluded.filters : 0) + (mode !== 'cook' ? buy.excluded.filters : 0);
  const setMode = (m) => setParams({ mode: m }, { replace: true });

  const bestCook = cook.results[0];
  const bestBuy = buy.results[0];

  return (
    <div className="container section">
      <PageHeader eyebrow="Smart Meal Finder" title="What should I eat today?">
        Meals within <b>{formatPeso(prefs.budget)}</b> for {prefs.people} {prefs.people > 1 ? 'people' : 'person'}, filtered by your diet and allergies.
      </PageHeader>

      <div className="with-sidebar">
        <FilterSidebar showArea={mode !== 'cook'} showTime={mode !== 'buy'}>
          {mode !== 'buy' && (
            <div className="sidebar__note">
              <Icon name="basket" size={16} />
              <span>You have <b>{pantry.length}</b> pantry items. <Link to="/cook">Update pantry</Link></span>
            </div>
          )}
        </FilterSidebar>

        <div className="results">
          <div className="results__bar">
            <div className="segmented" role="tablist" aria-label="Meal option">
              {[['both', 'All options', 'sparkle'], ['cook', 'Cook at Home', 'pot'], ['buy', 'Buy a Meal', 'store']].map(([m, l, ic]) => (
                <button key={m} role="tab" aria-selected={mode === m} className={cx(mode === m && 'is-active')} onClick={() => setMode(m)}>
                  <Icon name={ic} size={16} /> <span>{l}</span>
                </button>
              ))}
            </div>
            <label className="sort">
              <span className="sr-only">Sort by</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
              </select>
            </label>
          </div>

          {mode === 'both' && bestCook && bestBuy && (
            <div className="quick-compare">
              <div>
                <span className="caption">Best to cook</span>
                <b>{bestCook.recipe.name}</b>
                <span className="price price--sm">{formatPeso(bestCook.spend)}</span>
              </div>
              <span className="quick-compare__vs">vs</span>
              <div>
                <span className="caption">Best to buy</span>
                <b>{bestBuy.item.name}</b>
                <span className="price price--sm">{formatPeso(bestBuy.spend)}</span>
              </div>
              <Link to="/compare" className="btn btn--sm btn--primary">Compare <Icon name="chevronRight" size={14} /></Link>
            </div>
          )}

          <p className="results__count" aria-live="polite">
            <b>{results.length}</b> meal{results.length !== 1 && 's'} found
            {excluded > 0 && <> · {excluded} over budget</>}
            {filtered > 0 && <> · {filtered} excluded by your filters</>}
          </p>

          {results.length ? (
            <div className="card-grid">
              {results.map((r, i) => (r.kind === 'recipe'
                ? <RecipeCard key={r.id} rec={r} rank={sort === 'best' ? i : -1} />
                : <MenuCard key={r.id} rec={r} rank={sort === 'best' ? i : -1} />))}
            </div>
          ) : (
            <EmptyState
              icon="search"
              title="No meals match your search"
              action={
                <div className="btn-row btn-row--center">
                  <button className="btn btn--primary" onClick={() => updatePrefs({ budget: prefs.budget + 50 })}>Increase budget to {formatPeso(prefs.budget + 50)}</button>
                  <button className="btn btn--ghost" onClick={() => updatePrefs({ diets: [], allergens: [], mealType: 'any', area: 'all', maxTime: 120 })}>Clear filters</button>
                </div>
              }
            >
              Try a higher budget, a different location, or fewer dietary filters.
            </EmptyState>
          )}
        </div>
      </div>
    </div>
  );
}
