// Filipino recipe database. Quantities are for the full recipe (`servings` people)
// and use the same unit as the ingredient price record.
// Nutrition is an approximate estimate per serving (with rice where listed).

export const MEAL_TYPES = [
  { id: 'any', label: 'Any meal' },
  { id: 'breakfast', label: 'Almusal (Breakfast)' },
  { id: 'lunch', label: 'Tanghalian (Lunch)' },
  { id: 'dinner', label: 'Hapunan (Dinner)' },
  { id: 'merienda', label: 'Merienda (Snack)' },
];

export const DIETS = [
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'pescatarian', label: 'Pescatarian' },
  { id: 'no-pork', label: 'No pork' },
  { id: 'high-protein', label: 'High protein' },
  { id: 'low-calorie', label: 'Low calorie' },
];

export const ALLERGENS = [
  { id: 'fish', label: 'Fish' },
  { id: 'shellfish', label: 'Shellfish' },
  { id: 'egg', label: 'Egg' },
  { id: 'soy', label: 'Soy' },
  { id: 'peanut', label: 'Peanut' },
  { id: 'gluten', label: 'Gluten / wheat' },
  { id: 'dairy', label: 'Dairy' },
];

export const RECIPES = [
  {
    id: 'chicken-adobo', name: 'Chicken Adobo', emoji: '🍗', hue: 28,
    description: 'The national favorite — chicken braised in soy sauce, vinegar, garlic and bay leaf.',
    mealTypes: ['lunch', 'dinner'], time: 45, servings: 4, difficulty: 'Easy',
    tags: ['no-pork'],
    ingredients: [
      { id: 'chicken', qty: 1 }, { id: 'soy', qty: 120 }, { id: 'vinegar', qty: 100 },
      { id: 'garlic', qty: 0.05 }, { id: 'bayleaf', qty: 0.25 }, { id: 'pepper', qty: 3 },
      { id: 'oil', qty: 30 }, { id: 'rice', qty: 0.5 },
    ],
    nutrition: { calories: 520, protein: 34, carbs: 48, fat: 20, fiber: 1 },
    steps: [
      'Marinate chicken in soy sauce, crushed garlic and pepper for 15 minutes.',
      'Sear the chicken in oil until lightly browned.',
      'Add the marinade, vinegar and bay leaves. Do not stir until it boils.',
      'Simmer covered for 25–30 minutes until tender and the sauce thickens.',
      'Serve hot with steamed rice.',
    ],
  },
  {
    id: 'pork-sinigang', name: 'Sinigang na Baboy', emoji: '🍲', hue: 12,
    description: 'Sour tamarind soup with pork and fresh vegetables — comfort in a bowl.',
    mealTypes: ['lunch', 'dinner'], time: 60, servings: 4, difficulty: 'Easy',
    tags: [],
    ingredients: [
      { id: 'pork', qty: 0.75 }, { id: 'sinigangmix', qty: 1 }, { id: 'kangkong', qty: 1 },
      { id: 'sitaw', qty: 0.5 }, { id: 'talong', qty: 0.25 }, { id: 'tomato', qty: 0.2 },
      { id: 'onion', qty: 0.1 }, { id: 'gabi', qty: 0.2 }, { id: 'chili', qty: 2 },
      { id: 'patis', qty: 20 }, { id: 'rice', qty: 0.5 },
    ],
    nutrition: { calories: 480, protein: 27, carbs: 52, fat: 18, fiber: 4 },
    steps: [
      'Boil pork with onion and tomato until tender (about 40 minutes).',
      'Add gabi and cook until soft to thicken the broth.',
      'Stir in sinigang mix and season with patis.',
      'Add sitaw, talong and chili; cook 5 minutes.',
      'Add kangkong last, turn off the heat and serve with rice.',
    ],
  },
  {
    id: 'ginisang-monggo', name: 'Ginisang Monggo', emoji: '🫘', hue: 90,
    description: 'Hearty sautéed mung bean stew with malunggay and crispy tokwa. Budget-friendly protein.',
    mealTypes: ['lunch', 'dinner'], time: 50, servings: 4, difficulty: 'Easy',
    tags: ['vegetarian', 'no-pork'],
    ingredients: [
      { id: 'monggo', qty: 0.25 }, { id: 'tokwa', qty: 2 }, { id: 'malunggay', qty: 1 },
      { id: 'garlic', qty: 0.03 }, { id: 'onion', qty: 0.08 }, { id: 'tomato', qty: 0.15 },
      { id: 'salt', qty: 6 }, { id: 'oil', qty: 30 }, { id: 'rice', qty: 0.5 },
    ],
    nutrition: { calories: 430, protein: 21, carbs: 66, fat: 9, fiber: 9 },
    steps: [
      'Boil monggo in 5 cups of water until soft and split (about 30 minutes).',
      'Fry cubed tokwa until golden; set aside.',
      'Sauté garlic, onion and tomato, then add the cooked monggo.',
      'Season with salt, simmer 5 minutes, then add malunggay leaves and tokwa.',
    ],
  },
  {
    id: 'tortang-talong', name: 'Tortang Talong', emoji: '🍆', hue: 280,
    description: 'Grilled eggplant dipped in beaten egg and pan-fried into a golden omelette.',
    mealTypes: ['breakfast', 'lunch', 'dinner'], time: 25, servings: 2, difficulty: 'Easy',
    tags: ['vegetarian', 'no-pork', 'low-calorie'],
    ingredients: [
      { id: 'talong', qty: 0.3 }, { id: 'egg', qty: 3 }, { id: 'salt', qty: 3 },
      { id: 'pepper', qty: 1 }, { id: 'oil', qty: 30 }, { id: 'rice', qty: 0.25 },
    ],
    nutrition: { calories: 390, protein: 14, carbs: 46, fat: 16, fiber: 5 },
    steps: [
      'Grill or broil eggplants until the skin is charred; peel.',
      'Flatten each eggplant with a fork, keeping the stem.',
      'Dip in beaten egg seasoned with salt and pepper.',
      'Pan-fry each side until golden. Serve with rice and banana ketchup.',
    ],
  },
  {
    id: 'tinolang-manok', name: 'Tinolang Manok', emoji: '🥣', hue: 50,
    description: 'Gingery chicken soup with sayote and malunggay — light, nourishing and warming.',
    mealTypes: ['lunch', 'dinner'], time: 45, servings: 4, difficulty: 'Easy',
    tags: ['no-pork', 'low-calorie'],
    ingredients: [
      { id: 'chicken', qty: 0.75 }, { id: 'ginger', qty: 0.05 }, { id: 'sayote', qty: 2 },
      { id: 'malunggay', qty: 1 }, { id: 'garlic', qty: 0.02 }, { id: 'onion', qty: 0.08 },
      { id: 'patis', qty: 30 }, { id: 'oil', qty: 15 }, { id: 'rice', qty: 0.5 },
    ],
    nutrition: { calories: 410, protein: 30, carbs: 46, fat: 11, fiber: 3 },
    steps: [
      'Sauté ginger, garlic and onion in oil until fragrant.',
      'Add chicken and patis; cook until the chicken turns opaque.',
      'Pour in 6 cups water and simmer for 25 minutes.',
      'Add sayote and cook until tender; finish with malunggay leaves.',
    ],
  },
  {
    id: 'sinigang-bangus', name: 'Sinigang na Bangus', emoji: '🐟', hue: 190,
    description: 'Milkfish in a tangy tamarind broth with vegetables. A lighter sinigang.',
    mealTypes: ['lunch', 'dinner'], time: 35, servings: 4, difficulty: 'Easy',
    tags: ['pescatarian', 'no-pork', 'low-calorie'],
    ingredients: [
      { id: 'bangus', qty: 0.6 }, { id: 'sinigangmix', qty: 1 }, { id: 'kangkong', qty: 1 },
      { id: 'okra', qty: 0.15 }, { id: 'tomato', qty: 0.2 }, { id: 'onion', qty: 0.1 },
      { id: 'chili', qty: 2 }, { id: 'patis', qty: 20 }, { id: 'rice', qty: 0.5 },
    ],
    nutrition: { calories: 400, protein: 26, carbs: 50, fat: 10, fiber: 3 },
    steps: [
      'Boil water with tomato and onion for 5 minutes.',
      'Add sinigang mix and okra, then the bangus slices.',
      'Simmer gently for 10 minutes; season with patis.',
      'Add kangkong and chili, turn off the heat and serve.',
    ],
  },
  {
    id: 'pancit-bihon', name: 'Pancit Bihon', emoji: '🍜', hue: 40,
    description: 'Stir-fried rice noodles with chicken and vegetables — perfect for sharing.',
    mealTypes: ['lunch', 'merienda'], time: 35, servings: 5, difficulty: 'Medium',
    tags: ['no-pork'],
    ingredients: [
      { id: 'bihon', qty: 1 }, { id: 'chicken', qty: 0.3 }, { id: 'cabbage', qty: 0.25 },
      { id: 'carrot', qty: 0.15 }, { id: 'sitaw', qty: 0.25 }, { id: 'garlic', qty: 0.02 },
      { id: 'onion', qty: 0.08 }, { id: 'soy', qty: 60 }, { id: 'oil', qty: 30 },
    ],
    nutrition: { calories: 360, protein: 17, carbs: 55, fat: 8, fiber: 3 },
    steps: [
      'Soak bihon in water for 10 minutes; drain.',
      'Boil the chicken, shred, and keep 2 cups of the broth.',
      'Sauté garlic and onion, add chicken and vegetables.',
      'Pour in broth and soy sauce, add noodles and toss until absorbed.',
      'Serve with calamansi.',
    ],
  },
  {
    id: 'adobong-kangkong', name: 'Adobong Kangkong', emoji: '🥬', hue: 120,
    description: 'Water spinach cooked adobo-style. Ready in 15 minutes and costs very little.',
    mealTypes: ['lunch', 'dinner'], time: 15, servings: 3, difficulty: 'Easy',
    tags: ['vegetarian', 'vegan', 'no-pork', 'low-calorie'],
    ingredients: [
      { id: 'kangkong', qty: 2 }, { id: 'garlic', qty: 0.03 }, { id: 'soy', qty: 45 },
      { id: 'vinegar', qty: 30 }, { id: 'pepper', qty: 1 }, { id: 'oil', qty: 20 },
      { id: 'rice', qty: 0.4 },
    ],
    nutrition: { calories: 310, protein: 8, carbs: 58, fat: 6, fiber: 4 },
    steps: [
      'Sauté plenty of garlic in oil until golden.',
      'Add the kangkong stalks first, then the leaves.',
      'Pour in soy sauce and vinegar; let it boil without stirring.',
      'Season with pepper and cook 2–3 minutes. Serve with rice.',
    ],
  },
  {
    id: 'ginataang-kalabasa', name: 'Ginataang Kalabasa at Sitaw', emoji: '🎃', hue: 32,
    description: 'Squash and string beans simmered in creamy coconut milk.',
    mealTypes: ['lunch', 'dinner'], time: 30, servings: 4, difficulty: 'Easy',
    tags: ['vegetarian', 'vegan', 'no-pork'],
    ingredients: [
      { id: 'kalabasa', qty: 0.5 }, { id: 'sitaw', qty: 1 }, { id: 'gata', qty: 400 },
      { id: 'garlic', qty: 0.02 }, { id: 'onion', qty: 0.08 }, { id: 'salt', qty: 5 },
      { id: 'oil', qty: 15 }, { id: 'rice', qty: 0.5 },
    ],
    nutrition: { calories: 420, protein: 8, carbs: 60, fat: 17, fiber: 6 },
    steps: [
      'Sauté garlic and onion.',
      'Add cubed kalabasa and coconut milk; simmer 10 minutes.',
      'Add sitaw and cook until tender. Season with salt.',
    ],
  },
  {
    id: 'sardinas-pechay', name: 'Ginisang Sardinas at Pechay', emoji: '🥫', hue: 200,
    description: 'Canned sardines sautéed with tomato and pechay — the ultimate student ulam.',
    mealTypes: ['breakfast', 'lunch', 'dinner'], time: 15, servings: 2, difficulty: 'Easy',
    tags: ['pescatarian', 'no-pork'],
    ingredients: [
      { id: 'sardines', qty: 2 }, { id: 'pechay', qty: 1 }, { id: 'tomato', qty: 0.1 },
      { id: 'garlic', qty: 0.01 }, { id: 'onion', qty: 0.05 }, { id: 'oil', qty: 15 },
      { id: 'rice', qty: 0.25 },
    ],
    nutrition: { calories: 450, protein: 24, carbs: 50, fat: 16, fiber: 3 },
    steps: [
      'Sauté garlic, onion and tomato.',
      'Add sardines with sauce and ½ cup water; simmer 3 minutes.',
      'Add pechay and cook until just wilted.',
    ],
  },
  {
    id: 'pritong-tilapia', name: 'Pritong Tilapia', emoji: '🐠', hue: 210,
    description: 'Crispy fried tilapia served with tomato-onion salad.',
    mealTypes: ['lunch', 'dinner'], time: 25, servings: 3, difficulty: 'Easy',
    tags: ['pescatarian', 'no-pork', 'high-protein'],
    ingredients: [
      { id: 'tilapia', qty: 0.6 }, { id: 'salt', qty: 6 }, { id: 'tomato', qty: 0.15 },
      { id: 'onion', qty: 0.05 }, { id: 'oil', qty: 120 }, { id: 'rice', qty: 0.4 },
    ],
    nutrition: { calories: 470, protein: 31, carbs: 47, fat: 17, fiber: 1 },
    steps: [
      'Clean the tilapia, score the sides and rub with salt.',
      'Fry in hot oil 6–7 minutes per side until crisp.',
      'Toss sliced tomato and onion for the side salad.',
    ],
  },
  {
    id: 'kare-kare', name: 'Beef Kare-Kare', emoji: '🥜', hue: 20,
    description: 'Rich peanut stew with beef and vegetables, served with bagoong. A special-occasion dish.',
    mealTypes: ['lunch', 'dinner'], time: 120, servings: 6, difficulty: 'Hard',
    tags: ['no-pork', 'high-protein'],
    ingredients: [
      { id: 'beef', qty: 1 }, { id: 'peanutsauce', qty: 1 }, { id: 'talong', qty: 0.3 },
      { id: 'sitaw', qty: 1 }, { id: 'pechay', qty: 2 }, { id: 'garlic', qty: 0.03 },
      { id: 'onion', qty: 0.1 }, { id: 'bagoong', qty: 0.5 }, { id: 'oil', qty: 30 },
      { id: 'rice', qty: 0.75 },
    ],
    nutrition: { calories: 640, protein: 38, carbs: 50, fat: 32, fiber: 5 },
    steps: [
      'Boil beef until very tender (about 1½ hours). Reserve broth.',
      'Sauté garlic and onion, add beef and broth.',
      'Stir in peanut butter and simmer until thick.',
      'Blanch the vegetables separately and arrange on top.',
      'Serve with bagoong on the side.',
    ],
  },
  {
    id: 'sinangag-itlog', name: 'Sinangag at Itlog', emoji: '🍳', hue: 45,
    description: 'Garlic fried rice with sunny-side-up eggs. The classic Filipino almusal.',
    mealTypes: ['breakfast'], time: 15, servings: 2, difficulty: 'Easy',
    tags: ['vegetarian', 'no-pork'],
    ingredients: [
      { id: 'rice', qty: 0.3 }, { id: 'egg', qty: 4 }, { id: 'garlic', qty: 0.03 },
      { id: 'salt', qty: 3 }, { id: 'oil', qty: 30 },
    ],
    nutrition: { calories: 480, protein: 17, carbs: 62, fat: 18, fiber: 1 },
    steps: [
      'Fry minced garlic in oil until golden; remove half for topping.',
      'Add day-old rice and salt; stir-fry until heated through.',
      'Fry the eggs sunny side up. Top rice with toasted garlic.',
    ],
  },
  {
    id: 'lumpiang-gulay', name: 'Lumpiang Gulay', emoji: '🥕', hue: 30,
    description: 'Crispy vegetable spring rolls with tokwa. Great for merienda.',
    mealTypes: ['merienda', 'lunch'], time: 40, servings: 4, difficulty: 'Medium',
    tags: ['vegetarian', 'vegan', 'no-pork'],
    ingredients: [
      { id: 'wrapper', qty: 1 }, { id: 'cabbage', qty: 0.25 }, { id: 'carrot', qty: 0.15 },
      { id: 'sitaw', qty: 0.5 }, { id: 'potato', qty: 0.2 }, { id: 'tokwa', qty: 1 },
      { id: 'garlic', qty: 0.02 }, { id: 'onion', qty: 0.05 }, { id: 'soy', qty: 20 },
      { id: 'oil', qty: 200 },
    ],
    nutrition: { calories: 330, protein: 9, carbs: 40, fat: 15, fiber: 5 },
    steps: [
      'Sauté garlic, onion, tokwa and julienned vegetables; season with soy sauce.',
      'Cool the filling, then wrap tightly in lumpia wrappers.',
      'Deep-fry until golden. Serve with vinegar-garlic dip.',
    ],
  },
  {
    id: 'turon', name: 'Turon', emoji: '🍌', hue: 48,
    description: 'Caramelized banana spring rolls — the favorite street merienda.',
    mealTypes: ['merienda'], time: 25, servings: 4, difficulty: 'Easy',
    tags: ['vegetarian', 'vegan', 'no-pork'],
    ingredients: [
      { id: 'banana', qty: 0.5 }, { id: 'wrapper', qty: 0.5 }, { id: 'sugar', qty: 100 },
      { id: 'oil', qty: 200 },
    ],
    nutrition: { calories: 280, protein: 2, carbs: 52, fat: 8, fiber: 3 },
    steps: [
      'Slice saba lengthwise and roll in brown sugar.',
      'Wrap in lumpia wrapper and seal with water.',
      'Fry, sprinkling sugar into the oil so it caramelizes onto the rolls.',
    ],
  },
  {
    id: 'pinakbet', name: 'Pinakbet', emoji: '🥘', hue: 100,
    description: 'Ilocano vegetable medley with bagoong and a little pork.',
    mealTypes: ['lunch', 'dinner'], time: 35, servings: 4, difficulty: 'Medium',
    tags: [],
    ingredients: [
      { id: 'kalabasa', qty: 0.25 }, { id: 'ampalaya', qty: 0.2 }, { id: 'talong', qty: 0.25 },
      { id: 'okra', qty: 0.15 }, { id: 'sitaw', qty: 0.5 }, { id: 'liempo', qty: 0.2 },
      { id: 'bagoong', qty: 0.3 }, { id: 'garlic', qty: 0.02 }, { id: 'onion', qty: 0.08 },
      { id: 'tomato', qty: 0.15 }, { id: 'rice', qty: 0.5 },
    ],
    nutrition: { calories: 440, protein: 16, carbs: 54, fat: 18, fiber: 7 },
    steps: [
      'Render the pork until crisp, then sauté garlic, onion and tomato.',
      'Add bagoong and a cup of water.',
      'Add kalabasa first, then the remaining vegetables.',
      'Cover and simmer until vegetables are just tender. Avoid over-stirring.',
    ],
  },
];
