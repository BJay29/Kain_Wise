// Participating carinderias in Naga City, Camarines Sur (sample data).
// `status`: 'verified' | 'pending' | 'suspended'. Only verified merchants appear in results.

export const PILOT_AREA = 'Naga City, Camarines Sur';

export const AREAS = [
  { id: 'all', label: 'All of Naga City' },
  { id: 'centro', label: 'Centro' },
  { id: 'bagumbayan', label: 'Bagumbayan Sur' },
  { id: 'penafrancia', label: 'Peñafrancia' },
  { id: 'triangulo', label: 'Triangulo' },
  { id: 'concepcion', label: 'Concepcion Pequeña' },
];

export const MERCHANTS = [
  {
    id: 'm1', name: "Aling Nena's Carinderia", emoji: '🏠', area: 'centro',
    address: 'Gen. Luna St., near Plaza Rizal', hours: '6:00 AM – 8:00 PM',
    walkMinutes: 5, rating: 4.7, reviews: 128, status: 'verified', ownerEmail: 'merchant@kainwise.ph',
    description: 'Home-style ulam cooked fresh every morning since 1998.',
  },
  {
    id: 'm2', name: 'Kusina ni Mang Ben', emoji: '🍛', area: 'centro',
    address: "Beside the Naga City People's Mall (public market)", hours: '5:30 AM – 7:00 PM',
    walkMinutes: 8, rating: 4.5, reviews: 96, status: 'verified',
    description: 'Big servings, budget prices. Known for kare-kare and sinigang.',
  },
  {
    id: 'm3', name: 'Lutong Bahay sa Kanto', emoji: '🍲', area: 'bagumbayan',
    address: 'Near Ateneo de Naga University', hours: '10:00 AM – 9:00 PM',
    walkMinutes: 12, rating: 4.3, reviews: 54, status: 'verified',
    description: 'Silog meals and merienda for students and night-shift workers.',
  },
  {
    id: 'm4', name: "Tita Lorna's Gulayan Kitchen", emoji: '🥗', area: 'penafrancia',
    address: 'Peñafrancia Ave., near the Peñafrancia Shrine', hours: '7:00 AM – 3:00 PM',
    walkMinutes: 15, rating: 4.8, reviews: 73, status: 'verified',
    description: 'Vegetable-forward Filipino dishes. Many vegetarian options.',
  },
  {
    id: 'm5', name: 'Ihaw-Ihaw ni Kuya Jun', emoji: '🔥', area: 'triangulo',
    address: 'Triangulo covered court area', hours: '3:00 PM – 11:00 PM',
    walkMinutes: 18, rating: 4.4, reviews: 61, status: 'verified',
    description: 'Grilled favorites and seafood in the afternoon and evening.',
  },
  {
    id: 'm6', name: 'Bagong Luto Eatery', emoji: '🍚', area: 'concepcion',
    address: 'Near the Concepcion Pequeña barangay hall', hours: '6:00 AM – 6:00 PM',
    walkMinutes: 10, rating: 0, reviews: 0, status: 'pending',
    description: 'New eatery awaiting verification.',
  },
];

// allergens: null => merchant has not declared allergen info.
// nutrition: null => no verified nutrition data.
export const MENU_ITEMS = [
  // Aling Nena's
  { id: 'mi1', merchantId: 'm1', name: 'Chicken Adobo + Rice', dishId: 'chicken-adobo', emoji: '🍗', hue: 28, price: 85, available: true, limited: false, mealTypes: ['lunch', 'dinner'], tags: ['no-pork'], allergens: ['soy', 'gluten'], nutrition: { calories: 560, protein: 32, carbs: 55, fat: 22 }, daysAgo: 1 },
  { id: 'mi2', merchantId: 'm1', name: 'Sinigang na Baboy + Rice', dishId: 'pork-sinigang', emoji: '🍲', hue: 12, price: 95, available: true, limited: true, mealTypes: ['lunch', 'dinner'], tags: [], allergens: ['fish'], nutrition: { calories: 520, protein: 26, carbs: 56, fat: 20 }, daysAgo: 1 },
  { id: 'mi3', merchantId: 'm1', name: 'Ginisang Monggo + Rice', dishId: 'ginisang-monggo', emoji: '🫘', hue: 90, price: 60, available: true, limited: false, mealTypes: ['lunch', 'dinner'], tags: ['vegetarian', 'no-pork'], allergens: ['soy'], nutrition: { calories: 450, protein: 19, carbs: 70, fat: 10 }, daysAgo: 1 },
  { id: 'mi4', merchantId: 'm1', name: 'Tortang Talong + Rice', dishId: 'tortang-talong', emoji: '🍆', hue: 280, price: 55, available: false, limited: false, mealTypes: ['breakfast', 'lunch'], tags: ['vegetarian', 'no-pork', 'low-calorie'], allergens: ['egg'], nutrition: { calories: 400, protein: 13, carbs: 50, fat: 16 }, daysAgo: 1 },
  { id: 'mi5', merchantId: 'm1', name: 'Turon (2 pcs)', dishId: 'turon', emoji: '🍌', hue: 48, price: 25, available: true, limited: false, mealTypes: ['merienda'], tags: ['vegetarian', 'vegan', 'no-pork'], allergens: ['gluten'], nutrition: { calories: 280, protein: 2, carbs: 52, fat: 8 }, daysAgo: 1 },

  // Mang Ben
  { id: 'mi6', merchantId: 'm2', name: 'Beef Kare-Kare + Rice', dishId: 'kare-kare', emoji: '🥜', hue: 20, price: 150, available: true, limited: true, mealTypes: ['lunch', 'dinner'], tags: ['no-pork', 'high-protein'], allergens: ['peanut', 'shellfish'], nutrition: { calories: 690, protein: 36, carbs: 55, fat: 35 }, daysAgo: 4 },
  { id: 'mi7', merchantId: 'm2', name: 'Sinigang na Bangus + Rice', dishId: 'sinigang-bangus', emoji: '🐟', hue: 190, price: 100, available: true, limited: false, mealTypes: ['lunch', 'dinner'], tags: ['pescatarian', 'no-pork', 'low-calorie'], allergens: ['fish'], nutrition: { calories: 420, protein: 25, carbs: 54, fat: 11 }, daysAgo: 4 },
  { id: 'mi8', merchantId: 'm2', name: 'Pinakbet + Rice', dishId: 'pinakbet', emoji: '🥘', hue: 100, price: 75, available: true, limited: false, mealTypes: ['lunch', 'dinner'], tags: [], allergens: ['shellfish'], nutrition: null, daysAgo: 4 },
  { id: 'mi9', merchantId: 'm2', name: 'Pancit Bihon (solo)', dishId: 'pancit-bihon', emoji: '🍜', hue: 40, price: 50, available: true, limited: false, mealTypes: ['lunch', 'merienda'], tags: ['no-pork'], allergens: ['soy', 'gluten'], nutrition: { calories: 380, protein: 15, carbs: 58, fat: 9 }, daysAgo: 4 },

  // Lutong Bahay sa Kanto
  { id: 'mi10', merchantId: 'm3', name: 'Tapsilog', dishId: null, emoji: '🥩', hue: 10, price: 90, available: true, limited: false, mealTypes: ['breakfast', 'dinner'], tags: ['no-pork', 'high-protein'], allergens: ['egg', 'soy'], nutrition: { calories: 650, protein: 35, carbs: 62, fat: 28 }, daysAgo: 2 },
  { id: 'mi11', merchantId: 'm3', name: 'Longsilog', dishId: null, emoji: '🌭', hue: 0, price: 75, available: true, limited: false, mealTypes: ['breakfast', 'dinner'], tags: [], allergens: ['egg'], nutrition: { calories: 700, protein: 24, carbs: 65, fat: 36 }, daysAgo: 2 },
  { id: 'mi12', merchantId: 'm3', name: 'Sinangag at Itlog', dishId: 'sinangag-itlog', emoji: '🍳', hue: 45, price: 45, available: true, limited: false, mealTypes: ['breakfast'], tags: ['vegetarian', 'no-pork'], allergens: ['egg'], nutrition: { calories: 480, protein: 16, carbs: 62, fat: 18 }, daysAgo: 2 },
  { id: 'mi13', merchantId: 'm3', name: 'Lumpiang Shanghai (6 pcs) + Rice', dishId: null, emoji: '🥢', hue: 35, price: 70, available: true, limited: false, mealTypes: ['lunch', 'merienda'], tags: [], allergens: null, nutrition: null, daysAgo: 45 },
  { id: 'mi14', merchantId: 'm3', name: 'Ginisang Sardinas + Rice', dishId: 'sardinas-pechay', emoji: '🥫', hue: 200, price: 50, available: true, limited: false, mealTypes: ['breakfast', 'lunch', 'dinner'], tags: ['pescatarian', 'no-pork'], allergens: ['fish'], nutrition: { calories: 460, protein: 22, carbs: 54, fat: 16 }, daysAgo: 2 },

  // Tita Lorna's
  { id: 'mi15', merchantId: 'm4', name: 'Adobong Kangkong + Rice', dishId: 'adobong-kangkong', emoji: '🥬', hue: 120, price: 45, available: true, limited: false, mealTypes: ['lunch', 'dinner'], tags: ['vegetarian', 'vegan', 'no-pork', 'low-calorie'], allergens: ['soy', 'gluten'], nutrition: { calories: 320, protein: 8, carbs: 60, fat: 6 }, daysAgo: 3 },
  { id: 'mi16', merchantId: 'm4', name: 'Ginataang Kalabasa + Rice', dishId: 'ginataang-kalabasa', emoji: '🎃', hue: 32, price: 60, available: true, limited: false, mealTypes: ['lunch', 'dinner'], tags: ['vegetarian', 'vegan', 'no-pork'], allergens: [], nutrition: { calories: 430, protein: 8, carbs: 62, fat: 17 }, daysAgo: 3 },
  { id: 'mi17', merchantId: 'm4', name: 'Lumpiang Gulay (3 pcs)', dishId: 'lumpiang-gulay', emoji: '🥕', hue: 30, price: 40, available: true, limited: true, mealTypes: ['merienda', 'lunch'], tags: ['vegetarian', 'vegan', 'no-pork'], allergens: ['gluten', 'soy'], nutrition: { calories: 300, protein: 8, carbs: 38, fat: 14 }, daysAgo: 3 },
  { id: 'mi18', merchantId: 'm4', name: 'Tinolang Manok + Rice', dishId: 'tinolang-manok', emoji: '🥣', hue: 50, price: 80, available: true, limited: false, mealTypes: ['lunch', 'dinner'], tags: ['no-pork', 'low-calorie'], allergens: ['fish'], nutrition: { calories: 420, protein: 29, carbs: 48, fat: 11 }, daysAgo: 3 },
  { id: 'mi19', merchantId: 'm4', name: 'Tortang Talong + Rice', dishId: 'tortang-talong', emoji: '🍆', hue: 280, price: 50, available: true, limited: false, mealTypes: ['breakfast', 'lunch'], tags: ['vegetarian', 'no-pork', 'low-calorie'], allergens: ['egg'], nutrition: { calories: 390, protein: 13, carbs: 48, fat: 16 }, daysAgo: 3 },

  // Kuya Jun
  { id: 'mi20', merchantId: 'm5', name: 'Inihaw na Liempo + Rice', dishId: null, emoji: '🥓', hue: 15, price: 120, available: true, limited: false, mealTypes: ['dinner'], tags: ['high-protein'], allergens: ['soy'], nutrition: { calories: 780, protein: 30, carbs: 50, fat: 50 }, daysAgo: 6 },
  { id: 'mi21', merchantId: 'm5', name: 'Pritong Tilapia + Rice', dishId: 'pritong-tilapia', emoji: '🐠', hue: 210, price: 85, available: true, limited: false, mealTypes: ['lunch', 'dinner'], tags: ['pescatarian', 'no-pork', 'high-protein'], allergens: ['fish'], nutrition: { calories: 480, protein: 30, carbs: 50, fat: 17 }, daysAgo: 6 },
  { id: 'mi22', merchantId: 'm5', name: 'Chicken Inasal + Rice', dishId: null, emoji: '🍢', hue: 22, price: 110, available: true, limited: true, mealTypes: ['lunch', 'dinner'], tags: ['no-pork', 'high-protein'], allergens: [], nutrition: { calories: 590, protein: 38, carbs: 52, fat: 22 }, daysAgo: 6 },
  { id: 'mi23', merchantId: 'm5', name: 'Banana Cue (2 sticks)', dishId: null, emoji: '🍡', hue: 45, price: 30, available: true, limited: false, mealTypes: ['merienda'], tags: ['vegetarian', 'vegan', 'no-pork'], allergens: [], nutrition: null, daysAgo: 6 },

  // Pending merchant (hidden from results until verified)
  { id: 'mi24', merchantId: 'm6', name: 'Chicken Adobo + Rice', dishId: 'chicken-adobo', emoji: '🍗', hue: 28, price: 70, available: true, limited: false, mealTypes: ['lunch', 'dinner'], tags: ['no-pork'], allergens: ['soy'], nutrition: null, daysAgo: 1 },
];
