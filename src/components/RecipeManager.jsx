import { useState } from 'react';
import Icon from './Icon.jsx';
import { Modal } from './ui.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import { useApp } from '../context/AppContext.jsx';
import { recipesApi, ingredientsApi } from '../lib/api.js';
import { formatPeso } from '../lib/format.js';
import { costRecipe } from '../lib/engine.js';

const UNITS = ['g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup', 'pc', 'pack', 'bundle', 'can', 'clove'];
const ALLERGENS = ['fish', 'shellfish', 'egg', 'soy', 'peanut', 'gluten', 'dairy'];
const TAGS = ['vegetarian', 'vegan', 'pescatarian', 'no-pork', 'high-protein', 'low-calorie'];
const MEALS = ['breakfast', 'lunch', 'dinner', 'merienda'];
const NUTRIENTS = ['calories', 'protein', 'carbs', 'fat', 'fiber'];
const BLANK = { tags: [], mealTypes: ['lunch', 'dinner'], nutrition: {}, name: '', description: '', servings: 4, prepTimeMin: 10, cookTimeMin: 30, instructions: '', ingredients: [{ ingredientId: '', quantity: 1, unit: 'kg' }] };

/** Admin: add, edit and delete recipes, and add new ingredients. */
export default function RecipeManager() {
  const { recipes, ingredients, ingMap, resetDemo: reload, toast } = useApp();
  const [form, setForm] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [ing, setIng] = useState({ name: '', defaultUnit: 'kg', price: '', allergens: [] });
  const [error, setError] = useState('');
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setLine = (i, patch) => set('ingredients', form.ingredients.map((l, n) => (n === i ? { ...l, ...patch } : l)));

  // Run an API change, then reload the data
  const run = async (task, message) => {
    setError('');
    try {
      await task();
      await reload();
      toast(message);
      return true;
    } catch (e) {
      setError(e.message);
      toast(e.message, 'error');
      return false;
    }
  };

  const edit = async (r) => {
    try {
      const d = await recipesApi.getRecipe(r.apiId);
      setError('');
      setForm({
        apiId: d.id, tags: d.tags || [], mealTypes: d.mealTypes || [], nutrition: d.nutrition || {}, name: d.name, description: d.description || '', servings: d.servings,
        prepTimeMin: d.prepTimeMin || 0, cookTimeMin: d.cookTimeMin || 0,
        instructions: d.instructions.join('\n'),
        ingredients: d.ingredients.map(({ ingredientId, quantity, unit, isOptional }) => ({ ingredientId, quantity, unit, isOptional })),
      });
    } catch (e) { toast(e.message, 'error'); }
  };

  const save = async (e) => {
    e.preventDefault();
    const { apiId, ...f } = form;
    const body = {
      ...f,
      nutrition: Object.fromEntries(NUTRIENTS.filter((k) => f.nutrition[k] !== undefined && f.nutrition[k] !== '').map((k) => [k, Number(f.nutrition[k])])),
      servings: Number(f.servings), prepTimeMin: Number(f.prepTimeMin), cookTimeMin: Number(f.cookTimeMin),
      instructions: f.instructions.split('\n').filter(Boolean),
      ingredients: f.ingredients.map((l) => ({ ...l, ingredientId: Number(l.ingredientId), quantity: Number(l.quantity) })),
    };
    const ok = await run(() => recipesApi.saveRecipe(apiId, body), 'Recipe saved');
    if (ok) setForm(null);
  };

  const remove = () => {
    const r = removing;
    setRemoving(null);
    run(() => recipesApi.deleteRecipe(r.apiId), 'Recipe deleted');
  };

  const addIngredient = async (e) => {
    e.preventDefault();
    const ok = await run(() => ingredientsApi.addIngredient({ ...ing, price: Number(ing.price) }), 'Ingredient added');
    if (ok) setIng({ name: '', defaultUnit: 'kg', price: '', allergens: [] });
  };

  const unitSelect = (value, onChange) => (
    <select value={value} onChange={(e) => onChange(e.target.value)} aria-label="Unit">{UNITS.map((u) => <option key={u}>{u}</option>)}</select>
  );

  const chips = (list, picked, onChange) => (
    <div className="chip-row">
      {list.map((x) => <button key={x} type="button" className={`chip ${picked.includes(x) ? 'chip--active' : ''}`} onClick={() => onChange(picked.includes(x) ? picked.filter((p) => p !== x) : [...picked, x])}>{x}</button>)}
    </div>
  );

  return (
    <>
      <form className="card form" onSubmit={addIngredient}>
        <div className="field-row">
          <label className="field"><span className="label">New ingredient</span><input value={ing.name} onChange={(e) => setIng({ ...ing, name: e.target.value })} required /></label>
          <label className="field"><span className="label">Price (₱)</span><input type="number" min="0" step="0.01" value={ing.price} onChange={(e) => setIng({ ...ing, price: e.target.value })} required /></label>
          <label className="field"><span className="label">Unit</span>{unitSelect(ing.defaultUnit, (v) => setIng({ ...ing, defaultUnit: v }))}</label>
        </div>
        <span className="label">Allergens (check carefully)</span>
        {chips(ALLERGENS, ing.allergens, (v) => setIng({ ...ing, allergens: v }))}
        <div className="btn-row btn-row--end"><button className="btn btn--outline btn--sm" type="submit">Add ingredient</button></div>
      </form>

      <div className="btn-row btn-row--end">
        <button type="button" className="btn btn--primary btn--sm" onClick={() => { setError(''); setForm(BLANK); }}><Icon name="plus" size={16} /> Add recipe</button>
      </div>
      <div className="table-wrap card">
        <table className="table">
          <thead><tr><th>Recipe</th><th>Servings</th><th>Est. cost</th><th aria-label="Actions" /></tr></thead>
          <tbody>
            {recipes.map((r) => (
              <tr key={r.id}>
                <td data-label="Recipe"><b>{r.name}</b></td>
                <td data-label="Servings">{r.servings}</td>
                <td data-label="Est. cost">{formatPeso(costRecipe(r, ingMap, [], r.servings).total)}</td>
                <td className="table-actions">
                  <button type="button" className="icon-btn" aria-label={`Edit ${r.name}`} onClick={() => edit(r)}><Icon name="edit" size={18} /></button>
                  <button type="button" className="icon-btn icon-btn--danger" aria-label={`Delete ${r.name}`} onClick={() => setRemoving(r)}><Icon name="trash" size={18} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog open={!!removing} title="Delete recipe" message={`Delete "${removing?.name}"?`} onCancel={() => setRemoving(null)} onConfirm={remove} />

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.apiId ? 'Edit recipe' : 'Add recipe'}>
        {form && (
          <form className="form" onSubmit={save}>
            {error && <p className="alert alert--error">{error}</p>}
            <label className="field"><span className="label">Name</span><input value={form.name} onChange={(e) => set('name', e.target.value)} required /></label>
            <label className="field"><span className="label">Description</span><input value={form.description} onChange={(e) => set('description', e.target.value)} /></label>
            <div className="field-row">
              {[['servings', 'Servings', 1], ['prepTimeMin', 'Prep (min)', 0], ['cookTimeMin', 'Cook (min)', 0]].map(([k, l, min]) => (
                <label key={k} className="field"><span className="label">{l}</span><input type="number" min={min} value={form[k]} onChange={(e) => set(k, e.target.value)} required /></label>
              ))}
            </div>
            <span className="label">Meal types</span>
            {chips(MEALS, form.mealTypes, (v) => set('mealTypes', v))}
            <span className="label">Dietary tags</span>
            {chips(TAGS, form.tags, (v) => set('tags', v))}
            <div className="field-row">
              {NUTRIENTS.map((k) => (
                <label key={k} className="field"><span className="label">{k}</span><input type="number" min="0" value={form.nutrition[k] ?? ''} onChange={(e) => set('nutrition', { ...form.nutrition, [k]: e.target.value })} /></label>
              ))}
            </div>
            <span className="label">Ingredients</span>
            {form.ingredients.map((l, i) => (
              <div className="field-row" key={i}>
                <select value={l.ingredientId} onChange={(e) => setLine(i, { ingredientId: e.target.value })} aria-label="Ingredient" required>
                  <option value="">Select ingredient</option>
                  {ingredients.map((x) => <option key={x.apiId} value={x.apiId}>{x.name}</option>)}
                </select>
                <input type="number" min="0.001" step="0.001" value={l.quantity} onChange={(e) => setLine(i, { quantity: e.target.value })} aria-label="Quantity" required />
                {unitSelect(l.unit, (v) => setLine(i, { unit: v }))}
                <button type="button" className="icon-btn" aria-label="Remove ingredient" disabled={form.ingredients.length === 1} onClick={() => set('ingredients', form.ingredients.filter((_, n) => n !== i))}><Icon name="x" size={16} /></button>
              </div>
            ))}
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => set('ingredients', [...form.ingredients, { ingredientId: '', quantity: 1, unit: 'kg' }])}>Add line</button>
            <label className="field"><span className="label">Steps (one per line)</span><textarea rows={4} value={form.instructions} onChange={(e) => set('instructions', e.target.value)} /></label>
            <button className="btn btn--primary btn--block" type="submit">Save recipe</button>
          </form>
        )}
      </Modal>
    </>
  );
}