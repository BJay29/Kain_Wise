import { useEffect, useRef, useState } from 'react';
import { DISH_3D_KEYS, dishImageCache } from '../three/dishKeys.js';
import { cx } from '../lib/format.js';

let webgl;
function hasWebGL() {
  if (webgl === undefined) {
    try {
      const c = document.createElement('canvas');
      webgl = !!(c.getContext('webgl2') || c.getContext('webgl'));
    } catch { webgl = false; }
  }
  return webgl;
}
const loadRenderer = () => import('../three/dishRenderer.js');
const HOVER_HOSTS = '.meal-card, .recipe-tile, .mini-card, .menu-row, .compare-row, .detail__hero';

/**
 * 3D dish picture. Renders lazily when scrolled into view; the emoji shows until the image is ready
 * (and permanently for dishes without a 3D model or browsers without WebGL). Hovering the card spins the dish.
 */
export default function Dish3D({ dish, emoji, variant = 'square' }) {
  const id = `${dish}:${variant}`;
  const supported = !!dish && DISH_3D_KEYS.has(dish) && hasWebGL();
  const [url, setUrl] = useState(() => dishImageCache.get(id) || null);
  const [spin, setSpin] = useState(false);
  const box = useRef(null);
  const canvas = useRef(null);

  useEffect(() => {
    if (!supported || url) return undefined;
    let alive = true;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      loadRenderer().then((m) => m.requestDishImage(dish, variant)).then((u) => { if (alive && u) setUrl(u); }).catch(() => {});
    }, { rootMargin: '200px' });
    io.observe(box.current);
    return () => { alive = false; io.disconnect(); };
  }, [supported, url, dish, variant]);

  useEffect(() => {
    if (!supported || !url) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce), (hover: none)').matches) return undefined;
    const host = box.current.closest(HOVER_HOSTS) || box.current;
    let stop = null;
    const enter = () => loadRenderer().then((m) => { if (canvas.current) { stop = m.startSpin(dish, variant, canvas.current); setSpin(true); } });
    const leave = () => { stop?.(); stop = null; setSpin(false); };
    host.addEventListener('pointerenter', enter);
    host.addEventListener('pointerleave', leave);
    return () => { host.removeEventListener('pointerenter', enter); host.removeEventListener('pointerleave', leave); leave(); };
  }, [supported, url, dish, variant]);

  return (
    <span ref={box} className={cx('dish3d', url && 'dish3d--ready', spin && 'dish3d--spin')}>
      <span className="dish3d__emoji">{emoji}</span>
      {url && <img className="dish3d__img" src={url} alt="" draggable="false" />}
      {supported && <canvas ref={canvas} className="dish3d__live" />}
    </span>
  );
}
