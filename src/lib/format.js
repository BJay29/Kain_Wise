const peso = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 0, maximumFractionDigits: 0 });
const pesoExact = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatPeso = (n) => (n == null || Number.isNaN(n) ? '—' : peso.format(Math.round(n)));
export const formatPesoExact = (n) => (n == null || Number.isNaN(n) ? '—' : pesoExact.format(n));

export const STALE_AFTER_DAYS = 30;

export function daysSince(iso) {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
}

export function isStale(iso) {
  return daysSince(iso) > STALE_AFTER_DAYS;
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function relativeDate(iso) {
  const d = daysSince(iso);
  if (d <= 0) return 'today';
  if (d === 1) return 'yesterday';
  if (d < 30) return `${d} days ago`;
  const m = Math.floor(d / 30);
  return `${m} month${m > 1 ? 's' : ''} ago`;
}

export const isoDaysAgo = (days) => new Date(Date.now() - days * 86400000).toISOString();

const FRACTIONS = { 0.25: '¼', 0.5: '½', 0.75: '¾', 0.33: '⅓' };

export function formatQty(qty, unit) {
  if (unit === 'kg' && qty < 1) return `${Math.round(qty * 1000)} g`;
  if (unit === 'mL' && qty >= 1000) return `${(qty / 1000).toFixed(1)} L`;
  if (unit === 'mL' || unit === 'g') return `${Math.round(qty)} ${unit}`;
  const whole = Math.floor(qty);
  const frac = Math.round((qty - whole) * 100) / 100;
  const fracStr = FRACTIONS[frac];
  const num = fracStr ? (whole ? `${whole} ${fracStr}` : fracStr) : String(+qty.toFixed(2));
  const plural = qty > 1 && ['pc', 'bundle', 'pack', 'can', 'jar'].includes(unit) ? (unit === 'pc' ? 'pcs' : unit + 's') : unit;
  return `${num} ${plural}`;
}

export const cx = (...c) => c.filter(Boolean).join(' ');
