import { useEffect, useRef, useState } from 'react';
import { cx } from '../lib/format.js';

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

/** Interactive 3D Filipino meal. Shows the logo emblem until three.js has loaded (or if WebGL is unavailable). */
export default function HeroMeal3D() {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!hasWebGL()) return undefined;
    let dispose;
    let cancelled = false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    import('../three/mealScene.js')
      .then(({ createMealScene }) => {
        if (cancelled || !ref.current) return;
        dispose = createMealScene(ref.current, { reducedMotion });
        requestAnimationFrame(() => setReady(true));
      })
      .catch((err) => console.warn('3D scene unavailable', err));
    return () => { cancelled = true; dispose?.(); };
  }, []);

  return (
    <div className={cx('meal3d', ready && 'meal3d--ready')}>
      <div className="meal3d__backdrop" aria-hidden="true" />
      <img className="meal3d__fallback" src="/icons/logo-mark-512.png" alt="" />
      <div className="meal3d__canvas" ref={ref} role="img" aria-label="3D illustration of a Filipino meal: garlic rice, chicken adobo, fried egg, tomatoes and kangkong" />
    </div>
  );
}
