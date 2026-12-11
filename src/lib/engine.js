// KainWise recommendation engine (client-side mock of the backend service).
// 1) Apply mandatory filters (budget, diet, allergens, meal type, time, availability)
// 2) Rank eligible meals by affordability, pantry match, nutrition and convenience
// 3) Explain each recommendation with human-readable reasons

import { formatPeso, isStale } from './format.js';

export const DEFAULT_PREFS = {
  budget: 150,
  people: 1,
  mealType: 'any',
  diets: [],
  allergens: [],
  maxTime: 120,
  area: 'all',
};

const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));

export function recipeAllergens(recipe, ingMap) {
  const set = new Set();
  recipe.ingredients.forEach((ri) => (ingMap[ri.id]?.allergens || []).forEach((a) => set.add(a)));
  return [...set];
}

export function recipeTags(recipe) {
  const tags = new Set(recipe.tags);
  if (recipe.nutrition?.protein >= 25) tags.add('high-protein');
  if (recipe.nutrition?.calories <= 420) tags.add('low-calorie');
  if (tags.has('vegan')) tags.add('vegetarian');
  if (tags.has('vegetarian')) tags.add('pescatarian');
  return [...tags];
}

export function itemTags(item) {
  const tags = new Set(item.tags);
  if (tags.has('vegan')) tags.add('vegetarian');
  if (tags.has('vegetarian')) tags.add('pescatarian');
  return [...tags];
}

/**
 * Calculate recipe cost for `people`, given pantry items the user already has.
 * Returns per-line breakdown so the UI can show missing ingredients.
 */
export function costRecipe(recipe, ingMap, pantry = [], people = recipe.servings) {
  const scale = people / recipe.servings;
  const have = new Set(pantry);
  let total = 0;
  let missingCost = 0;
  let unknownPrices = 0;
  let stalePrices = 0;
  const lines = recipe.ingredients.map((ri) => {
    const ing = ingMap[ri.id];
    const qty = ri.qty * scale;
    const priced = ing && typeof ing.price === 'number';
    const cost = priced ? ing.price * qty : null;
    const owned = have.has(ri.id);
    if (!priced) unknownPrices++;
    else {
      total += cost;
      if (!owned) missingCost += cost;
      if (isStale(ing.updatedAt)) stalePrices++;
    }
    return { ...ri, qty, ingredient: ing, cost, owned };
  });
  const ownedCount = lines.filter((l) => l.owned).length;
  return {
    lines,
    scale,
    total,
    missingCost,
    perServing: total / people,
    missing: lines.filter((l) => !l.owned),
    ownedCount,
    matchRatio: ownedCount / lines.length,
    unknownPrices,
    stalePrices,
  };
}

function matchesFilters(prefs, { mealTypes, tags, allergens, time }) {
  const reasons = [];
  if (prefs.mealType !== 'any' && !mealTypes.includes(prefs.mealType)) reasons.push('meal type');
  const missingDiet = prefs.diets.filter((d) => !tags.includes(d));
  if (missingDiet.length) reasons.push('dietary preference');
  if (prefs.allergens.length) {
    if (allergens == null) reasons.push('allergen info not declared');
    else if (allergens.some((a) => prefs.allergens.includes(a))) reasons.push('contains allergen');
  }
  if (time != null && time > prefs.maxTime) reasons.push('prep time');
  return reasons;
}

export function recommendCook(recipes, ingMap, prefs, pantry) {
  const results = [];
  const excluded = { budget: 0, filters: 0 };
  for (const recipe of recipes) {
    const tags = recipeTags(recipe);
    const allergens = recipeAllergens(recipe, ingMap);
    const fail = matchesFilters(prefs, { mealTypes: recipe.mealTypes, tags, allergens, time: recipe.time });
    if (fail.length) { excluded.filters++; continue; }
    const cost = costRecipe(recipe, ingMap, pantry, prefs.people);
    const spend = cost.missingCost;
    if (spend > prefs.budget) { excluded.budget++; continue; }

    const n = recipe.nutrition;
    const affordability = 1 - spend / Math.max(prefs.budget, 1);
    const nutrition = clamp((n.protein / 35) * 0.6 + (n.fiber / 8) * 0.4);
    const convenience = 1 - clamp(recipe.time / 120);
    const score = affordability * 0.4 + cost.matchRatio * 0.25 + nutrition * 0.2 + convenience * 0.15;

    const reasons = [];
    reasons.push(`${formatPeso(prefs.budget - spend)} under your budget`);
    if (cost.ownedCount) reasons.push(`Uses ${cost.ownedCount} of ${cost.lines.length} ingredients you have`);
    if (n.protein >= 25) reasons.push(`High in protein (${n.protein}g)`);
    else if (n.fiber >= 5) reasons.push(`Good source of fiber (${n.fiber}g)`);
    if (recipe.time <= 20) reasons.push(`Quick — ready in ${recipe.time} min`);

    results.push({ kind: 'recipe', id: recipe.id, recipe, tags, allergens, cost, spend, score, reasons });
  }
  results.sort((a, b) => b.score - a.score);
  return { results, excluded };
}

export function recommendBuy(menuItems, merchants, prefs) {
  const mMap = Object.fromEntries(merchants.map((m) => [m.id, m]));
  const results = [];
  const excluded = { budget: 0, filters: 0, unavailable: 0 };
  for (const item of menuItems) {
    const merchant = mMap[item.merchantId];
    if (!merchant || merchant.status !== 'verified') continue;
    if (prefs.area !== 'all' && merchant.area !== prefs.area) continue;
    if (!item.available) { excluded.unavailable++; continue; }
    const tags = itemTags(item);
    const fail = matchesFilters(prefs, { mealTypes: item.mealTypes, tags, allergens: item.allergens, time: null });
    if (fail.length) { excluded.filters++; continue; }
    const spend = item.price * prefs.people;
    if (spend > prefs.budget) { excluded.budget++; continue; }

    const stale = isStale(item.updatedAt);
    const affordability = 1 - spend / Math.max(prefs.budget, 1);
    const nutrition = item.nutrition ? clamp(item.nutrition.protein / 35) : 0.3;
    const convenience = 1 - clamp(merchant.walkMinutes / 30);
    const rating = merchant.rating ? merchant.rating / 5 : 0.5;
    const score = affordability * 0.4 + convenience * 0.25 + nutrition * 0.2 + rating * 0.15 - (stale ? 0.1 : 0);

    const reasons = [`${formatPeso(prefs.budget - spend)} under your budget`];
    reasons.push(`${merchant.walkMinutes}-min walk · ${merchant.name}`);
    if (item.nutrition?.protein >= 25) reasons.push(`High in protein (${item.nutrition.protein}g)`);
    if (merchant.rating >= 4.6) reasons.push(`Top-rated (${merchant.rating}★)`);
    if (item.limited) reasons.push('Limited servings left — go early');

    results.push({ kind: 'menu', id: item.id, item, merchant, tags, spend, score, reasons, stale });
  }
  results.sort((a, b) => b.score - a.score);
  return { results, excluded };
}

/** Pairs each dish that can be both cooked and bought, for the comparison view. */
export function compareDishes(recipes, ingMap, menuItems, merchants, prefs, pantry) {
  const verified = new Set(merchants.filter((m) => m.status === 'verified').map((m) => m.id));
  const mMap = Object.fromEntries(merchants.map((m) => [m.id, m]));
  return recipes
    .map((recipe) => {
      const offers = menuItems
        .filter((i) => i.dishId === recipe.id && i.available && verified.has(i.merchantId))
        .filter((i) => prefs.area === 'all' || mMap[i.merchantId].area === prefs.area)
        .sort((a, b) => a.price - b.price);
      if (!offers.length) return null;
      const cost = costRecipe(recipe, ingMap, pantry, prefs.people);
      const best = offers[0];
      const buyTotal = best.price * prefs.people;
      const cookTotal = cost.missingCost;
      const merchant = mMap[best.merchantId];
      return {
        recipe, cost, offer: best, merchant, cookTotal, buyTotal,
        savings: buyTotal - cookTotal,
        cookTime: recipe.time,
        buyTime: merchant.walkMinutes * 2,
        winner: cookTotal <= buyTotal ? 'cook' : 'buy',
      };
    })
    .filter(Boolean)
    .sort((a, b) => Math.abs(b.savings) - Math.abs(a.savings));
}
