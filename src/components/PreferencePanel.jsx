import { useApp } from '../context/AppContext.jsx';
import { ALLERGENS, DIETS, MEAL_TYPES } from '../data/recipes.js';
import { AREAS } from '../data/merchants.js';
import { Chip, Stepper } from './ui.jsx';
import Icon from './Icon.jsx';
import { formatPeso } from '../lib/format.js';

const QUICK_BUDGETS = [50, 100, 150, 250, 500];

/** Shared budget + dietary preference form used by the Finder, Cook and Buy pages. */
export default function PreferencePanel({ showArea = true, showTime = true, compact = false }) {
  const { prefs, updatePrefs } = useApp();
  const toggle = (key, id) => updatePrefs({ [key]: prefs[key].includes(id) ? prefs[key].filter((x) => x !== id) : [...prefs[key], id] });

  return (
    <div className={compact ? 'prefs prefs--compact' : 'prefs'}>
      <div className="field">
        <label className="label" htmlFor="budget">Budget (₱)</label>
        <div className="budget-input">
          <span className="budget-input__peso" aria-hidden="true">₱</span>
          <input
            id="budget" type="number" inputMode="numeric" min="0" step="5"
            value={prefs.budget}
            onChange={(e) => updatePrefs({ budget: Math.max(0, Number(e.target.value) || 0) })}
          />
        </div>
        <input
          type="range" min="20" max="1000" step="5" value={Math.min(prefs.budget, 1000)}
          onChange={(e) => updatePrefs({ budget: Number(e.target.value) })}
          aria-label="Budget slider" className="range"
        />
        <div className="chip-row">
          {QUICK_BUDGETS.map((b) => <Chip key={b} active={prefs.budget === b} onClick={() => updatePrefs({ budget: b })}>{formatPeso(b)}</Chip>)}
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <span className="label">Number of people</span>
          <Stepper value={prefs.people} onChange={(v) => updatePrefs({ people: v })} label="Number of people" />
        </div>
        <label className="field">
          <span className="label">Meal type</span>
          <select value={prefs.mealType} onChange={(e) => updatePrefs({ mealType: e.target.value })}>
            {MEAL_TYPES.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
          </select>
        </label>
      </div>

      {(showArea || showTime) && (
        <div className="field-row">
          {showArea && (
            <label className="field">
              <span className="label"><Icon name="pin" size={14} /> Location</span>
              <select value={prefs.area} onChange={(e) => updatePrefs({ area: e.target.value })}>
                {AREAS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
              </select>
            </label>
          )}
          {showTime && (
            <label className="field">
              <span className="label"><Icon name="clock" size={14} /> Max cooking time</span>
              <select value={prefs.maxTime} onChange={(e) => updatePrefs({ maxTime: Number(e.target.value) })}>
                {[15, 30, 45, 60, 120].map((t) => <option key={t} value={t}>{t === 120 ? 'Any length' : `Up to ${t} min`}</option>)}
              </select>
            </label>
          )}
        </div>
      )}

      <fieldset className="field">
        <legend className="label">Dietary preferences</legend>
        <div className="chip-row">
          {DIETS.map((d) => <Chip key={d.id} active={prefs.diets.includes(d.id)} onClick={() => toggle('diets', d.id)}>{d.label}</Chip>)}
        </div>
      </fieldset>

      <fieldset className="field">
        <legend className="label">Allergies — exclude meals containing</legend>
        <div className="chip-row">
          {ALLERGENS.map((a) => <Chip key={a.id} active={prefs.allergens.includes(a.id)} onClick={() => toggle('allergens', a.id)}>{a.label}</Chip>)}
        </div>
      </fieldset>
    </div>
  );
}
