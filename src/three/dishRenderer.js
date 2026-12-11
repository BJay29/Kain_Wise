// One shared WebGL renderer draws every dish thumbnail (browsers allow only a few live WebGL contexts).
// Thumbnails are rendered once, stored in the Cache API (works offline), and reused as <img>.
// Hovering a card animates its dish by rendering frames into a 2D canvas.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildDish } from './dishes.js';
import { dishImageCache } from './dishKeys.js';

const CACHE_NAME = 'kainwise-dish3d-v2';
export const VARIANTS = { wide: [640, 400], square: [420, 420] };

let ctx = null;
function setup() {
  if (ctx) return ctx;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  scene.add(new THREE.HemisphereLight('#fff8ec', '#cfe6d3', 0.75));
  const key = new THREE.DirectionalLight('#fff1dc', 2.4);
  key.position.set(3, 8, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 5;
  key.shadow.bias = -0.0005;
  Object.assign(key.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3.5, near: 1, far: 20 });
  scene.add(key);
  const rim = new THREE.DirectionalLight('#d8f0ff', 1.0);
  rim.position.set(-5, 3, -4);
  scene.add(rim);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.18 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.16;
  ground.receiveShadow = true;
  scene.add(ground);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  ctx = { renderer, scene, camera, dishes: new Map(), current: null };
  return ctx;
}

function getDish(key) {
  const c = setup();
  if (!c.dishes.has(key)) {
    const g = buildDish(key);
    if (!g) return null;
    g.userData.box = new THREE.Box3().setFromObject(g);
    g.userData.fits = {};
    c.dishes.set(key, g);
  }
  return c.dishes.get(key);
}

// Move the camera along a fixed 3/4 view direction until the dish's bounding box fills `margin` of the frame.
// The box is expanded to a cylinder footprint so the dish stays in frame while it spins on hover.
function fitCamera(camera, box, margin) {
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const r = Math.max(size.x, size.z) / 2;
  const pts = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    for (const y of [box.min.y, box.max.y]) pts.push(new THREE.Vector3(center.x + Math.cos(a) * r, y, center.z + Math.sin(a) * r));
  }
  const dir = new THREE.Vector3(0, 0.66, 0.75).normalize();
  const look = center.clone();
  const fits = (d) => {
    camera.position.copy(look).addScaledVector(dir, d);
    camera.lookAt(look);
    camera.updateMatrixWorld();
    let minY = Infinity, maxY = -Infinity, ok = true;
    for (const p of pts) {
      const v = p.clone().project(camera);
      if (Math.abs(v.x) > margin) ok = false;
      minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y);
    }
    // re-centre vertically
    return { ok: ok && maxY - minY < margin * 2, offset: (maxY + minY) / 2 };
  };
  let lo = 0.5, hi = 60;
  for (let i = 0; i < 28; i++) { const mid = (lo + hi) / 2; if (fits(mid).ok) hi = mid; else lo = mid; }
  // shift the look-at point so the dish is vertically centred
  for (let i = 0; i < 6; i++) {
    const { offset } = fits(hi);
    look.y += offset * size.y * 0.5 + offset * r * 0.6;
  }
  fits(hi);
  return { pos: camera.position.clone(), look };
}

function frame(key, variant, angle = 0) {
  const c = setup();
  const g = getDish(key);
  if (!g) return null;
  const [w, h] = VARIANTS[variant];
  c.renderer.setSize(w, h, false);
  if (c.current && c.current !== g) c.scene.remove(c.current);
  if (c.current !== g) c.scene.add(g);
  c.current = g;
  g.rotation.y = angle;

  c.camera.aspect = w / h;
  c.camera.updateProjectionMatrix();
  if (!g.userData.fits[variant]) g.userData.fits[variant] = fitCamera(c.camera, g.userData.box, variant === 'wide' ? 0.76 : 0.84);
  const { pos, look } = g.userData.fits[variant];
  c.camera.position.copy(pos);
  c.camera.lookAt(look);
  c.renderer.render(c.scene, c.camera);
  return c.renderer.domElement;
}

// --- cached stills ---------------------------------------------------------
const pending = new Map();
let queue = Promise.resolve();
const idle = () => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(() => r(), { timeout: 400 }) : setTimeout(r, 16)));

async function fromCache(id) {
  try {
    if (!('caches' in window)) return null;
    const res = await (await caches.open(CACHE_NAME)).match(`/__dish3d/${id}.webp`);
    return res ? await res.blob() : null;
  } catch { return null; }
}
async function toCache(id, blob) {
  try {
    if ('caches' in window) await (await caches.open(CACHE_NAME)).put(`/__dish3d/${id}.webp`, new Response(blob, { headers: { 'Content-Type': blob.type } }));
  } catch { /* ignore quota errors */ }
}

export function requestDishImage(key, variant) {
  const id = `${key}:${variant}`;
  if (dishImageCache.has(id)) return Promise.resolve(dishImageCache.get(id));
  if (pending.has(id)) return pending.get(id);
  const p = (async () => {
    let blob = await fromCache(id.replace(':', '-'));
    if (!blob) {
      // render one at a time, during idle time, so scrolling stays smooth
      blob = await (queue = queue.then(async () => {
        await idle();
        const canvas = frame(key, variant, -0.35);
        if (!canvas) return null;
        return new Promise((r) => canvas.toBlob(r, 'image/webp', 0.9));
      }));
      if (!blob) return null;
      toCache(id.replace(':', '-'), blob);
    }
    const url = URL.createObjectURL(blob);
    dishImageCache.set(id, url);
    return url;
  })();
  pending.set(id, p);
  return p;
}

// --- hover spin ------------------------------------------------------------
let spinning = null;
export function startSpin(key, variant, target) {
  stopSpin();
  const out = target.getContext('2d');
  const [w, h] = VARIANTS[variant];
  target.width = w;
  target.height = h;
  const t0 = performance.now();
  const state = { raf: 0 };
  const tick = (now) => {
    const t = (now - t0) / 1000;
    const canvas = frame(key, variant, -0.35 + t * 0.9);
    if (canvas) {
      out.clearRect(0, 0, w, h);
      out.drawImage(canvas, 0, 0, w, h);
    }
    state.raf = requestAnimationFrame(tick);
  };
  state.raf = requestAnimationFrame(tick);
  spinning = state;
  return () => { if (spinning === state) stopSpin(); };
}
export function stopSpin() {
  if (spinning) cancelAnimationFrame(spinning.raf);
  spinning = null;
}
