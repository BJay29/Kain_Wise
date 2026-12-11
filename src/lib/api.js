// Central API helper: every request to the backend goes through here.

const PROD_URL = 'https://kainwise-backend.onrender.com';
const DEV_URL = 'http://localhost:3000';

// Priority: VITE_API_URL env var -> localhost (dev) -> Render URL (production)
const RAW_BASE = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? DEV_URL : PROD_URL);

// Remove trailing slashes so `${BASE}${path}` never produces "//"
const BASE = RAW_BASE.replace(/\/+$/, '');

const TOKEN_KEY = 'kw:token';
// Render free tier can take up to ~60s to wake up from sleep
const TIMEOUT_MS = 60000;

// ---------- token storage (safe if localStorage is blocked) ----------
export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setToken = (t) => {
  try {
    if (t) localStorage.setItem(TOKEN_KEY, t);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore storage errors */
  }
};

// ---------- core request helper ----------
export async function api(path, { method = 'GET', body } = {}) {
  const token = getToken();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (e) {
    if (e.name === 'AbortError') {
      throw new Error('The server is taking too long to respond. Please try again.');
    }
    throw new Error('Cannot reach the server. Please check your connection.');
  } finally {
    clearTimeout(timer);
  }

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    // Expired/invalid token: clear it so the app can send the user back to login
    if (res.status === 401 && token) {
      setToken(null);
      window.dispatchEvent(new Event('kw:unauthorized'));
    }
    const msg = Array.isArray(data?.message) ? data.message.join(', ') : data?.message;
    const err = new Error(msg || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }

  return data;
}

// ---------- auth ----------
export const authApi = {
  getMe: () => api('/auth/me'),
  login: (body) => api('/auth/login', { method: 'POST', body }),
  register: (body) => api('/auth/register', { method: 'POST', body }),
};

// ---------- recipes ----------
export const recipesApi = {
  getRecipes: () => api('/recipes'),
  getRecipe: (id) => api(`/recipes/${id}`),
  saveRecipe: (id, body) =>
    api(id ? `/recipes/${id}` : '/recipes', { method: id ? 'PUT' : 'POST', body }),
  deleteRecipe: (id) => api(`/recipes/${id}`, { method: 'DELETE' }),
};

// ---------- ingredients ----------
export const ingredientsApi = {
  getIngredients: () => api('/ingredients'),
  addIngredient: (body) => api('/ingredients', { method: 'POST', body }),
  updatePrice: (id, body) => api(`/ingredients/${id}/price`, { method: 'PUT', body }),
};

// ---------- merchants ----------
export const merchantsApi = {
  getMerchants: () => api('/merchants'),
  getMyStore: () => api('/merchants/me'),
  updateStore: (id, body) => api(`/merchants/${id}`, { method: 'PUT', body }),
  updateStatus: (id, status) =>
    api(`/merchants/${id}/status`, { method: 'PUT', body: { status } }),
};

// ---------- menu ----------
export const menuApi = {
  getMenu: () => api('/menu'),
  saveMenuItem: (id, body) =>
    api(id ? `/menu/${id}` : '/menu', { method: id ? 'PUT' : 'POST', body }),
  deleteMenuItem: (id) => api(`/menu/${id}`, { method: 'DELETE' }),
};

// ---------- favorites ----------
export const favoritesApi = {
  getFavorites: () => api('/favorites'),
  addFavorite: (body) => api('/favorites', { method: 'POST', body }),
  removeFavorite: (id) => api(`/favorites/${id}`, { method: 'DELETE' }),
};

// ---------- pantry ----------
export const pantryApi = {
  getPantry: () => api('/pantry'),
  savePantry: (items) => api('/pantry', { method: 'PUT', body: { items } }),
};

// ---------- feedback ----------
export const feedbackApi = {
  getFeedback: () => api('/feedback'),
  getReviews: (merchantId) =>
    api(`/feedback/reviews?merchantId=${encodeURIComponent(merchantId)}&limit=50`),
  sendFeedback: (body) => api('/feedback', { method: 'POST', body }),
  updateFeedback: (id, status) => api(`/feedback/${id}`, { method: 'PUT', body: { status } }),
};

// ---------- users ----------
export const usersApi = {
  getUsers: () => api('/users?limit=100'),
  updateRole: (id, role) => api(`/users/${id}/role`, { method: 'PUT', body: { role } }),
};

// ---------- activity ----------
export const activityApi = {
  getActivity: () => api('/activity'),
};