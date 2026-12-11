// Which dishes have a 3D model (kept free of three.js so it can be imported eagerly).
export const DISH_3D_KEYS = new Set([
  'chicken-adobo', 'pork-sinigang', 'ginisang-monggo', 'tortang-talong', 'tinolang-manok', 'sinigang-bangus',
  'pancit-bihon', 'adobong-kangkong', 'ginataang-kalabasa', 'sardinas-pechay', 'pritong-tilapia', 'kare-kare',
  'sinangag-itlog', 'lumpiang-gulay', 'turon', 'pinakbet',
  'mi10', 'mi11', 'mi13', 'mi20', 'mi22', 'mi23',
]);

// Image cache shared with the lazy renderer (object URLs), keyed by `${dish}:${variant}`.
export const dishImageCache = new Map();
