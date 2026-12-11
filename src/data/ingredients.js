// Ingredient reference prices for Naga City, Camarines Sur.
// `price` is in PHP per `unit`. `daysAgo` is converted to a real date at load time
// so the demo always shows realistic "last updated" labels.
// Allergen keys: fish, shellfish, egg, soy, peanut, gluten, dairy

export const INGREDIENT_CATEGORIES = ['Grains', 'Meat & Poultry', 'Seafood', 'Eggs & Tofu', 'Vegetables', 'Aromatics', 'Pantry & Condiments'];

export const INGREDIENTS = [
  // Grains
  { id: 'rice', name: 'Rice (bigas)', category: 'Grains', unit: 'kg', price: 52, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 3 },
  { id: 'bihon', name: 'Bihon noodles', category: 'Grains', unit: 'pack', price: 38, source: 'Merchant survey', location: "Naga City People's Mall", daysAgo: 6, allergens: [] },
  { id: 'misua', name: 'Misua noodles', category: 'Grains', unit: 'pack', price: 22, source: 'Merchant survey', location: "Naga City People's Mall", daysAgo: 6, allergens: ['gluten'] },
  { id: 'wrapper', name: 'Lumpia wrapper', category: 'Grains', unit: 'pack', price: 35, source: 'Merchant survey', location: 'Triangulo Talipapa', daysAgo: 9, allergens: ['gluten'] },

  // Meat & Poultry
  { id: 'chicken', name: 'Chicken (cut-ups)', category: 'Meat & Poultry', unit: 'kg', price: 210, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 2 },
  { id: 'pork', name: 'Pork kasim', category: 'Meat & Poultry', unit: 'kg', price: 340, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 2 },
  { id: 'liempo', name: 'Pork liempo', category: 'Meat & Poultry', unit: 'kg', price: 385, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 2 },
  { id: 'beef', name: 'Beef brisket', category: 'Meat & Poultry', unit: 'kg', price: 480, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 12 },
  { id: 'groundpork', name: 'Ground pork', category: 'Meat & Poultry', unit: 'kg', price: 320, source: 'Admin survey', location: 'Triangulo Talipapa', daysAgo: 5 },

  // Seafood
  { id: 'bangus', name: 'Bangus (milkfish)', category: 'Seafood', unit: 'kg', price: 220, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 4, allergens: ['fish'] },
  { id: 'tilapia', name: 'Tilapia', category: 'Seafood', unit: 'kg', price: 140, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 4, allergens: ['fish'] },
  { id: 'shrimp', name: 'Shrimp (suahe)', category: 'Seafood', unit: 'kg', price: 420, source: 'Admin survey', location: "Naga City People's Mall", daysAgo: 38, allergens: ['shellfish'] },
  { id: 'sardines', name: 'Canned sardines', category: 'Seafood', unit: 'can', price: 26, source: 'DTI SRP', location: 'Sari-sari stores', daysAgo: 20, allergens: ['fish'] },
  { id: 'bagoong', name: 'Bagoong alamang', category: 'Seafood', unit: 'jar', price: 65, source: 'Merchant survey', location: "Naga City People's Mall", daysAgo: 15, allergens: ['shellfish'] },

  // Eggs & Tofu
  { id: 'egg', name: 'Egg', category: 'Eggs & Tofu', unit: 'pc', price: 8.5, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 2, allergens: ['egg'] },
  { id: 'tokwa', name: 'Tokwa (firm tofu)', category: 'Eggs & Tofu', unit: 'pc', price: 15, source: 'Merchant survey', location: 'Triangulo Talipapa', daysAgo: 7, allergens: ['soy'] },

  // Vegetables
  { id: 'kangkong', name: 'Kangkong', category: 'Vegetables', unit: 'bundle', price: 15, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 1 },
  { id: 'sitaw', name: 'Sitaw (string beans)', category: 'Vegetables', unit: 'bundle', price: 25, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 1 },
  { id: 'kalabasa', name: 'Kalabasa (squash)', category: 'Vegetables', unit: 'kg', price: 50, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 1 },
  { id: 'ampalaya', name: 'Ampalaya', category: 'Vegetables', unit: 'kg', price: 120, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 1 },
  { id: 'talong', name: 'Talong (eggplant)', category: 'Vegetables', unit: 'kg', price: 90, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 1 },
  { id: 'okra', name: 'Okra', category: 'Vegetables', unit: 'kg', price: 80, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 1 },
  { id: 'malunggay', name: 'Malunggay', category: 'Vegetables', unit: 'bundle', price: 10, source: 'Merchant survey', location: 'Triangulo Talipapa', daysAgo: 3 },
  { id: 'pechay', name: 'Pechay', category: 'Vegetables', unit: 'bundle', price: 20, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 1 },
  { id: 'sayote', name: 'Sayote (chayote)', category: 'Vegetables', unit: 'pc', price: 20, source: 'Merchant survey', location: 'Triangulo Talipapa', daysAgo: 3 },
  { id: 'cabbage', name: 'Repolyo (cabbage)', category: 'Vegetables', unit: 'kg', price: 80, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 1 },
  { id: 'carrot', name: 'Carrot', category: 'Vegetables', unit: 'kg', price: 100, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 1 },
  { id: 'potato', name: 'Patatas (potato)', category: 'Vegetables', unit: 'kg', price: 90, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 1 },
  { id: 'gabi', name: 'Gabi (taro)', category: 'Vegetables', unit: 'kg', price: 70, source: 'Merchant survey', location: 'Triangulo Talipapa', daysAgo: 4 },
  { id: 'monggo', name: 'Monggo (mung beans)', category: 'Vegetables', unit: 'kg', price: 120, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 6 },
  { id: 'banana', name: 'Saging na saba', category: 'Vegetables', unit: 'kg', price: 60, source: 'Merchant survey', location: 'Triangulo Talipapa', daysAgo: 4 },

  // Aromatics
  { id: 'garlic', name: 'Bawang (garlic)', category: 'Aromatics', unit: 'kg', price: 140, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 2 },
  { id: 'onion', name: 'Sibuyas (onion)', category: 'Aromatics', unit: 'kg', price: 120, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 2 },
  { id: 'tomato', name: 'Kamatis (tomato)', category: 'Aromatics', unit: 'kg', price: 80, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 2 },
  { id: 'ginger', name: 'Luya (ginger)', category: 'Aromatics', unit: 'kg', price: 120, source: 'DA Bantay Presyo', location: "Naga City People's Mall", daysAgo: 2 },
  { id: 'chili', name: 'Siling haba', category: 'Aromatics', unit: 'pc', price: 2, source: 'Merchant survey', location: 'Triangulo Talipapa', daysAgo: 5 },

  // Pantry & Condiments
  { id: 'oil', name: 'Cooking oil', category: 'Pantry & Condiments', unit: 'mL', price: 0.12, source: 'DTI SRP', location: 'Sari-sari stores', daysAgo: 25 },
  { id: 'salt', name: 'Salt', category: 'Pantry & Condiments', unit: 'g', price: 0.03, source: 'DTI SRP', location: 'Sari-sari stores', daysAgo: 25 },
  { id: 'pepper', name: 'Black pepper', category: 'Pantry & Condiments', unit: 'g', price: 0.8, source: 'DTI SRP', location: 'Sari-sari stores', daysAgo: 25 },
  { id: 'soy', name: 'Toyo (soy sauce)', category: 'Pantry & Condiments', unit: 'mL', price: 0.08, source: 'DTI SRP', location: 'Sari-sari stores', daysAgo: 25, allergens: ['soy', 'gluten'] },
  { id: 'vinegar', name: 'Suka (vinegar)', category: 'Pantry & Condiments', unit: 'mL', price: 0.06, source: 'DTI SRP', location: 'Sari-sari stores', daysAgo: 25 },
  { id: 'patis', name: 'Patis (fish sauce)', category: 'Pantry & Condiments', unit: 'mL', price: 0.1, source: 'DTI SRP', location: 'Sari-sari stores', daysAgo: 25, allergens: ['fish'] },
  { id: 'gata', name: 'Gata (coconut milk)', category: 'Pantry & Condiments', unit: 'mL', price: 0.14, source: 'Merchant survey', location: "Naga City People's Mall", daysAgo: 8 },
  { id: 'sinigangmix', name: 'Sinigang mix (sampaloc)', category: 'Pantry & Condiments', unit: 'pack', price: 22, source: 'DTI SRP', location: 'Sari-sari stores', daysAgo: 25 },
  { id: 'bayleaf', name: 'Laurel (bay leaf)', category: 'Pantry & Condiments', unit: 'pack', price: 10, source: 'DTI SRP', location: 'Sari-sari stores', daysAgo: 25 },
  { id: 'sugar', name: 'Brown sugar', category: 'Pantry & Condiments', unit: 'g', price: 0.085, source: 'DTI SRP', location: 'Sari-sari stores', daysAgo: 25 },
  { id: 'peanutsauce', name: 'Peanut butter (kare-kare)', category: 'Pantry & Condiments', unit: 'jar', price: 95, source: 'Merchant survey', location: "Naga City People's Mall", daysAgo: 14, allergens: ['peanut'] },
  { id: 'cornstarch', name: 'Cornstarch', category: 'Pantry & Condiments', unit: 'g', price: 0.12, source: 'DTI SRP', location: 'Sari-sari stores', daysAgo: 25 },
];

// Default pantry for a typical Filipino kitchen.
export const DEFAULT_PANTRY = ['oil', 'salt', 'pepper', 'soy', 'vinegar', 'garlic', 'onion'];
