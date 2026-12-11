// Writes the frontend data in the backend's seed format.
// Run from the frontend root: node scripts/export-seed.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { INGREDIENTS } from '../src/data/ingredients.js';
import { RECIPES } from '../src/data/recipes.js';
import { MERCHANTS, MENU_ITEMS, AREAS } from '../src/data/merchants.js';

const unit = (u) => (u === 'jar' ? 'pack' : u.toLowerCase()); // the API has no "jar" unit
const ing = Object.fromEntries(INGREDIENTS.map((i) => [i.id, i]));
const recipeName = Object.fromEntries(RECIPES.map((r) => [r.id, r.name]));

const out = {
  ingredients: INGREDIENTS.map(({ name, category, unit: u, price, source, location }) => ({ name, category, unit: unit(u), price, source, location })),
  recipes: RECIPES.map((r) => ({
    name: r.name, description: r.description, category: 'ulam', servings: r.servings, prepTime: 0, cookTime: r.time,
    instructions: r.steps,
    ingredients: r.ingredients.map((x) => ({ name: ing[x.id].name, quantity: x.qty, unit: unit(ing[x.id].unit) })),
  })),
  merchants: MERCHANTS.map((m) => ({
    name: m.name, description: m.description, area: m.area, barangay: AREAS.find((a) => a.id === m.area).label,
    address: m.address, status: m.status,
    owner: { name: `${m.name} Owner`, email: m.id === 'm1' ? 'nena@kainwise.test' : `${m.id}@kainwise.test` },
    menu: MENU_ITEMS.filter((i) => i.merchantId === m.id).map((i) => ({ name: i.name, price: i.price, recipe: recipeName[i.dishId] })),
  })),
};

mkdirSync('seed-export', { recursive: true });
for (const [name, rows] of Object.entries(out)) writeFileSync(`seed-export/${name}.json`, JSON.stringify(rows, null, 2));
console.log('Saved to seed-export/. Copy the files into the backend database/seed-data/ folder.');