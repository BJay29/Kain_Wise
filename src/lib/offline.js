// Helpers for the service worker (public/sw.js).
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

// Ask the service worker to delete saved data that belongs to a logged-in user.
export function clearPrivateCache() {
  navigator.serviceWorker?.controller?.postMessage({ type: 'CLEAR_PRIVATE' });
}