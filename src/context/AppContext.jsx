import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_PANTRY } from '../data/ingredients.js';
import { DEFAULT_PREFS } from '../lib/engine.js';
import {
  getToken, setToken, authApi, recipesApi, ingredientsApi, merchantsApi, menuApi, favoritesApi, pantryApi, feedbackApi, activityApi, usersApi,
} from '../lib/api.js';
import { clearPrivateCache } from '../lib/offline.js';
import { toIngredient, toMenuItem, toMerchant, toRecipe } from '../lib/mappers.js';

const AppContext = createContext(null);
const EMPTY = { recipes: [], ingredients: [], merchants: [], menuItems: [], favorites: [], feedback: [], activity: [], users: [], user: null };

// Per-device settings (also used by guests). Safe if localStorage is blocked.
function useLocal(key, initial) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? initial; } catch { return initial; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore storage errors */ }
  }, [key, value]);
  return [value, setValue];
}

async function fetchAll() {
  let user = null;
  if (getToken()) {
    try {
      const me = await authApi.getMe();
      user = { ...me.user, merchantId: me.merchant ? String(me.merchant.id) : undefined };
    } catch (e) {
      if (e.status !== 401) throw e;
      setToken(null); // expired token
    }
  }
  const [ings, recs, stores, menu] = await Promise.all([ingredientsApi.getIngredients(), recipesApi.getRecipes(), merchantsApi.getMerchants(), menuApi.getMenu()]);
  const ingredients = ings.map(toIngredient);
  const byApiId = Object.fromEntries(ingredients.map((i) => [i.apiId, i]));
  const recipes = recs.map((r) => toRecipe(r, byApiId));
  let merchants = stores;
  let items = menu;
  if (user?.role === 'merchant' && user.merchantId) {
    // Own store, including pending status and sold-out items
    const mine = await merchantsApi.getMyStore();
    merchants = [...stores.filter((m) => m.id !== mine.id), mine];
    items = [...menu.filter((i) => i.merchantId !== mine.id), ...mine.menuItems];
  }

  let favorites = [], pantry = null, feedback = [], activity = [], users = [];

  // Public reviews, which also give each store its rating
  const reviewSets = await Promise.all(merchants.map((m) => feedbackApi.getReviews(m.id).catch(() => null)));
  const ratings = {};
  reviewSets.forEach((set, n) => {
    if (!set) return;
    ratings[merchants[n].id] = { rating: Number((set.averageRating || 0).toFixed?.(1) ?? set.averageRating), reviews: set.count };
    feedback.push(...set.reviews.map((r) => ({
      id: r.id, type: 'review', targetType: 'menu', targetId: String(r.menuItem.id), message: r.message,
      rating: r.rating, user: r.user?.name || 'guest', createdAt: r.createdAt, status: 'open',
    })));
  });
  if (user) {
    const [favs, pan] = await Promise.all([favoritesApi.getFavorites(), pantryApi.getPantry()]);
    favorites = favs.map((f) => (f.recipeId
      ? { favId: f.id, type: 'recipe', id: recipes.find((r) => r.apiId === f.recipeId)?.id }
      : { favId: f.id, type: 'menu', id: String(f.menuItemId) }));
    pantry = pan.map((p) => byApiId[p.ingredientId]?.id).filter(Boolean);
  }
  if (user?.role === 'admin') {
    const [fb, log] = await Promise.all([feedbackApi.getFeedback(), activityApi.getActivity()]);
    const targetId = (f) => {
      if (f.targetType === 'recipe') return recipes.find((r) => r.apiId === f.targetId)?.id;
      if (f.targetType === 'ingredient') return byApiId[f.targetId]?.id;
      return f.targetType === 'menu' ? String(f.targetId) : f.subject;
    };
    feedback = fb.map((f) => ({
      id: f.id, type: f.type === 'price_report' ? 'price' : f.rating ? 'review' : 'info',
      targetType: f.targetType || 'general', targetId: targetId(f), message: f.message, rating: f.rating,
      user: f.user?.email || 'guest', createdAt: f.createdAt,
      status: ['resolved', 'dismissed'].includes(f.status) ? 'resolved' : 'open',
    }));
    users = (await usersApi.getUsers()).data;
    activity = log.data.map((a) => ({ id: a.id, action: a.action, detail: `${a.entityType} #${a.entityId}`, actor: a.actor?.email, at: a.createdAt }));
  }
  return { user, ingredients, recipes, merchants: merchants.map((m) => ({ ...toMerchant(m), ...ratings[m.id] })), menuItems: items.map((i) => toMenuItem(i, recipes)), favorites, feedback, activity, users, pantry };
}

// Shown while the first data loads (a pulsing logo, no text).
function LoadingScreen() {
  return (
    <div role="status" aria-label="Loading" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
      <style>{'@keyframes kw-pulse{0%,100%{opacity:.5;transform:scale(.95)}50%{opacity:1;transform:scale(1)}}'}</style>
      <img src="/icons/logo-mark-256.png" alt="" width="96" height="96" style={{ animation: 'kw-pulse 1.2s ease-in-out infinite' }} />
    </div>
  );
}

export function AppProvider({ children }) {
  const [data, setData] = useState(EMPTY);
  const [status, setStatus] = useState({ loading: true, error: '' });
  const [prefs, setPrefs] = useLocal('kw:prefs', DEFAULT_PREFS);
  const [pantry, setLocalPantry] = useLocal('kw:pantry', DEFAULT_PANTRY);
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((message, tone = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  // Token expired or invalid (api.js already cleared it): log the user out locally.
  // RequireRole sees user === null and redirects protected pages to /login.
  useEffect(() => {
    const onUnauthorized = () => {
      clearPrivateCache();
      setData((d) => (d.user ? { ...d, user: null, favorites: [], feedback: [], activity: [], users: [] } : d));
      setLocalPantry(DEFAULT_PANTRY);
      toast('Your session has expired. Please log in again.', 'error');
    };
    window.addEventListener('kw:unauthorized', onUnauthorized);
    return () => window.removeEventListener('kw:unauthorized', onUnauthorized);
  }, [setLocalPantry, toast]);

  const load = useCallback(async () => {
    const { pantry: saved, ...next } = await fetchAll();
    setData(next);
    if (saved) setLocalPantry(saved);
    return next;
  }, [setLocalPantry]);

  const start = useCallback(() => {
    setStatus({ loading: true, error: '' });
    load().then(() => setStatus({ loading: false, error: '' }))
      .catch((e) => setStatus({ loading: false, error: e.message }));
  }, [load]);
  useEffect(start, [start]);

  const { recipes, ingredients, merchants, menuItems, favorites, user } = data;
  const recipeMap = useMemo(() => Object.fromEntries(recipes.map((r) => [r.id, r])), [recipes]);
  const ingMap = useMemo(() => Object.fromEntries(ingredients.map((i) => [i.id, i])), [ingredients]);
  const merchantMap = useMemo(() => Object.fromEntries(merchants.map((m) => [m.id, m])), [merchants]);

  // Send a change, then reload so the screen matches the database
  const send = async (request) => {
    try {
      await request();
      await load();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  // ---------- auth ----------
  const signIn = async (request, body) => {
    try {
      const res = await request(body);
      clearPrivateCache(); // never reuse saved data from a previous account
      setToken(res.accessToken);
      const next = await load();
      return { ok: true, user: next.user };
    } catch (e) {
      return { ok: false, error: e.message };
    }
  };
  const login = (email, password) => signIn(authApi.login, { email, password });
  const register = (body) => signIn(authApi.register, body);
  const logout = () => {
    setToken(null);
    clearPrivateCache();
    setData((d) => ({ ...d, user: null, favorites: [], feedback: [], activity: [], users: [] }));
    setLocalPantry(DEFAULT_PANTRY);
  };

  // ---------- user features ----------
  const isFavorite = (type, id) => favorites.some((f) => f.type === type && f.id === id);
  const toggleFavorite = (type, id) => {
    if (!user) return false;
    const found = favorites.find((f) => f.type === type && f.id === id);
    if (found) send(() => favoritesApi.removeFavorite(found.favId));
    else send(() => favoritesApi.addFavorite(type === 'recipe' ? { recipeId: recipeMap[id].apiId } : { menuItemId: Number(id) }));
    return true;
  };
  const setPantry = (ids) => {
    setLocalPantry(ids);
    if (!user) return;
    const items = ids.filter((id) => ingMap[id]).map((id) => ({ ingredientId: ingMap[id].apiId }));
    pantryApi.savePantry(items).catch((e) => toast(e.message, 'error'));
  };
  const togglePantry = (id) => setPantry(pantry.includes(id) ? pantry.filter((x) => x !== id) : [...pantry, id]);
  const updatePrefs = (patch) => setPrefs((p) => ({ ...p, ...patch }));
  const submitFeedback = ({ type, targetType, targetId, message, rating }) => {
    const target = recipeMap[targetId] || ingMap[targetId] || menuItems.find((i) => i.id === targetId);
    send(() => feedbackApi.sendFeedback({
      type: type === 'price' ? 'price_report' : type === 'info' ? 'other' : 'suggestion',
      subject: `${targetType}: ${target?.name || targetId}`.slice(0, 150),
      message, ...(rating && { rating }),
      ...(target && { targetType, targetId: targetType === 'menu' ? Number(targetId) : target.apiId }),
    }));
  };

  // ---------- merchant (send only the fields the API accepts) ----------
  const upsertMenuItem = (i) => send(() => menuApi.saveMenuItem(i.id, {
    name: i.name, price: i.price, isAvailable: i.available, recipeId: recipeMap[i.dishId]?.apiId ?? null,
    isLimited: i.limited, allergens: i.allergens, tags: i.tags, mealTypes: i.mealTypes, nutrition: i.nutrition,
  }));
  const deleteMenuItem = (id) => send(() => menuApi.deleteMenuItem(id));
  const updateMerchant = (id, { status: next, name, address, area, description, hours }) => (next
    ? send(() => merchantsApi.updateStatus(id, next))
    : send(() => merchantsApi.updateStore(id, { name, address, area, description, hours })));

  // ---------- admin ----------
  const updateIngredientPrice = (id, { price, source, location }) =>
    send(() => ingredientsApi.updatePrice(ingMap[id].apiId, { price, source, location }));
  const setFeedbackStatus = (id, s) => send(() => feedbackApi.updateFeedback(id, s));
  const setUserRole = (email, role) => {
    const target = data.users.find((u) => u.email === email);
    if (target) send(() => usersApi.updateRole(target.id, role));
  };

  if (status.loading) return <LoadingScreen />;
  if (status.error) {
    return (
      <div className="container section" role="status">
        <p>{status.error}</p>
        <button type="button" className="btn btn--primary" onClick={start}>Retry</button>
      </div>
    );
  }

  const value = {
    ...data, recipeMap, ingMap, merchantMap,
    pantry, setPantry, togglePantry, isFavorite, toggleFavorite, prefs, updatePrefs,
    login, logout, register, submitFeedback, setFeedbackStatus, upsertMenuItem, deleteMenuItem,
    updateMerchant, updateIngredientPrice, setUserRole, resetDemo: load, toast, toasts,
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);