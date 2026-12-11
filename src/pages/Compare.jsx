import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { EmptyState, FoodArt, PageHeader, Stepper } from '../components/ui.jsx';
import { useApp } from '../context/AppContext.jsx';
import { AREAS } from '../data/merchants.js';
import { compareDishes } from '../lib/engine.js';
import { cx, formatPeso } from '../lib/format.js';

export default function Compare() {
  const { recipes, ingMap, menuItems, merchants, prefs, updatePrefs, pantry } = useApp();
  const rows = useMemo(() => compareDishes(recipes, ingMap, menuItems, merchants, prefs, pantry), [recipes, ingMap, menuItems, merchants, prefs, pantry]);
  const cookWins = rows.filter((r) => r.winner === 'cook').length;
  const totalSavings = rows.filter((r) => r.savings > 0).reduce((s, r) => s + r.savings, 0);
  const maxCost = Math.max(1, ...rows.flatMap((r) => [r.cookTotal, r.buyTotal]));

  return (
    <div className="container section">
      <PageHeader eyebrow="Cook vs Buy" title="Which is more practical today?">
        Compare the estimated cost of cooking with your current pantry against the cheapest carinderia price for the same dish.
      </PageHeader>

      <div className="compare-controls card">
        <div className="field">
          <span className="label">People eating</span>
          <Stepper value={prefs.people} onChange={(v) => updatePrefs({ people: v })} label="People" />
        </div>
        <label className="field">
          <span className="label">Location</span>
          <select value={prefs.area} onChange={(e) => updatePrefs({ area: e.target.value })}>
            {AREAS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
          </select>
        </label>
        <p className="caption">Cooking costs only count ingredients <Link to="/cook">not in your pantry</Link>. Buying time assumes a round-trip walk.</p>
      </div>

      {rows.length > 0 && (
        <div className="stat-row">
          <div className="stat"><Icon name="pot" size={22} /><b>{cookWins}/{rows.length}</b><span>dishes cheaper to cook</span></div>
          <div className="stat stat--gold"><span className="stat__peso">₱</span><b>{formatPeso(totalSavings / Math.max(1, rows.filter((r) => r.savings > 0).length))}</b><span>average savings by cooking</span></div>
          <div className="stat stat--orange"><Icon name="clock" size={22} /><b>{Math.round(rows.reduce((s, r) => s + r.cookTime - r.buyTime, 0) / rows.length)} min</b><span>extra time to cook (avg)</span></div>
        </div>
      )}

      {rows.length ? (
        <div className="compare-list">
          {rows.map((r) => (
            <article key={r.recipe.id} className="compare-row card">
              <div className="compare-row__dish">
                <FoodArt dish={r.recipe.id} emoji={r.recipe.emoji} hue={r.recipe.hue} size="sm" />
                <div>
                  <h3 className="card-title">{r.recipe.name}</h3>
                  <span className={cx('verdict', `verdict--${r.winner}`)}>
                    <Icon name={r.winner === 'cook' ? 'pot' : 'store'} size={14} />
                    {r.winner === 'cook' ? `Cook & save ${formatPeso(r.savings)}` : `Buy & save ${formatPeso(-r.savings)}`}
                  </span>
                </div>
              </div>
              <div className="compare-row__bars">
                <Link to={`/recipe/${r.recipe.id}`} className="bar-line">
                  <span className="bar-line__label"><Icon name="pot" size={14} /> Cook</span>
                  <span className="bar-line__track"><i className="bar-line__fill bar-line__fill--cook" style={{ width: `${(r.cookTotal / maxCost) * 100}%` }} /></span>
                  <b>{formatPeso(r.cookTotal)}</b>
                  <span className="caption">{r.cookTime} min</span>
                </Link>
                <Link to={`/meal/${r.offer.id}`} className="bar-line">
                  <span className="bar-line__label"><Icon name="store" size={14} /> Buy</span>
                  <span className="bar-line__track"><i className="bar-line__fill bar-line__fill--buy" style={{ width: `${(r.buyTotal / maxCost) * 100}%` }} /></span>
                  <b>{formatPeso(r.buyTotal)}</b>
                  <span className="caption">{r.buyTime} min</span>
                </Link>
                <p className="caption">Cheapest at {r.merchant.name} · {r.cost.missing.length} ingredient{r.cost.missing.length !== 1 && 's'} to buy</p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState icon="scale" title="Nothing to compare in this area" action={<button className="btn btn--primary" onClick={() => updatePrefs({ area: 'all' })}>Show all areas</button>}>
          None of the carinderias here currently sell a dish from our recipe database.
        </EmptyState>
      )}
    </div>
  );
}
