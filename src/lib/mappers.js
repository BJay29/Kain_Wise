// Converts API records into the shapes the UI already uses.
// Local data files only supply cosmetics (emoji, color, 3D image id), matched by name.
import { INGREDIENTS } from '../data/ingredients.js';
import { RECIPES } from '../data/recipes.js';
import { MERCHANTS, AREAS } from '../data/merchants.js';

const norm = (s = '') => s.toLowerCase().trim();
// "Toyo (soy sauce)" can be matched as "toyo" or "soy sauce"
const names = (s) => norm(s).split(/[()]/).map((x) => x.trim()).filter(Boolean);
const ALIASES = { 'pork sinigang': 'pork-sinigang', 'chicken tinola': 'tinolang-manok', 'ginataang kalabasa': 'ginataang-kalabasa' };
const FACTORS = { g: ['mass', 1], kg: ['mass', 1000], ml: ['vol', 1], l: ['vol', 1000], tsp: ['vol', 5], tbsp: ['vol', 15], cup: ['vol', 240] };
const uiUnit = (u) => (u === 'ml' ? 'mL' : u);

function convert(qty, from, to) {
  if (from === to) return qty;
  const a = FACTORS[from], b = FACTORS[to];
  return a && b && a[0] === b[0] ? (qty * a[1]) / b[1] : null;
}

export function toIngredient(i) {
  const local = INGREDIENTS.find((x) => names(x.name).some((n) => names(i.name).includes(n)));
  const p = i.currentPrice;
  return {
    id: local?.id || String(i.id), apiId: i.id, name: i.name,
    category: local?.category || i.category || 'Pantry & Condiments',
    apiUnit: p?.unit || i.defaultUnit, unit: uiUnit(p?.unit || i.defaultUnit),
    price: p?.price, source: p?.source || '', location: p?.location || '',
    updatedAt: p?.updatedAt || i.updatedAt, allergens: i.allergens || [],
  };
}

export function toRecipe(r, ingByApiId) {
  const local = RECIPES.find((x) => x.id === ALIASES[norm(r.name)] || norm(x.name) === norm(r.name));
  return {
    emoji: local?.emoji || '🍽️', hue: local?.hue ?? 30,
    difficulty: r.difficulty || 'easy', tags: r.tags || [],
    mealTypes: r.mealTypes?.length ? r.mealTypes : ['lunch', 'dinner'],
    nutrition: r.nutrition || { protein: 0, fiber: 0 },
    id: local?.id || String(r.id), apiId: r.id, name: r.name,
    description: r.description || local?.description || '',
    servings: r.servings,
    time: (r.prepTimeMin || 0) + (r.cookTimeMin || 0),
    steps: r.instructions || [],
    ingredients: r.ingredients.map((ri) => {
      const ing = ingByApiId[ri.ingredientId];
      const qty = ing ? convert(ri.quantity, ri.unit, ing.apiUnit) : null;
      // Units that cannot be converted show as "Price unavailable"
      return qty == null ? { id: ri.name, qty: ri.quantity } : { id: ing.id, qty };
    }),
  };
}

export function toMerchant(m) {
  const local = MERCHANTS.find((x) => norm(x.name) === norm(m.name));
  const area = AREAS.find((a) => [norm(a.id), norm(a.label)].includes(norm(m.area)));
  return {
    id: String(m.id), name: m.name, status: m.status,
    area: area?.id || 'all', address: m.address || m.barangay || '', description: m.description || '',
    emoji: local?.emoji || '🍛', hours: m.hours || '', walkMinutes: local?.walkMinutes || 10,
    rating: 0, reviews: 0,
  };
}

export function toMenuItem(i, recipes) {
  const r = recipes.find((x) => x.apiId === i.recipeId);
  return {
    id: String(i.id), merchantId: String(i.merchantId), dishId: r?.id || null, name: i.name,
    price: i.price, available: i.isAvailable, limited: i.isLimited, updatedAt: i.updatedAt,
    emoji: r?.emoji || '🍛', hue: r?.hue || 30, mealTypes: i.mealTypes?.length ? i.mealTypes : r?.mealTypes || ['lunch', 'dinner'],
    tags: i.tags || [], allergens: i.allergens ?? null, nutrition: i.nutrition ?? null,
  };
}