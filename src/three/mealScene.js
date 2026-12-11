// KainWise hero — a 3D Filipino "sinangag + adobo + itlog" meal, built procedurally with three.js.
// Loaded lazily (dynamic import) so it never blocks the first paint of the page.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  makeAdobo, makeCoin, makeEgg, makeGreens, makeLeaf, makePlate, makeRice, makeTomatoSlice, makeWholeTomato, rand, steamTexture,
} from './parts.js';

// ---------- scene ----------
export function createMealScene(container, { reducedMotion = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 6.4, 9.9);
  camera.lookAt(0, 0.55, 0);

  scene.add(new THREE.HemisphereLight('#fff8ec', '#cfe6d3', 0.7));
  const key = new THREE.DirectionalLight('#fff1dc', 2.4);
  key.position.set(3.5, 8, 4.5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 6;
  key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 });
  scene.add(key);
  const rim = new THREE.DirectionalLight('#d8f0ff', 1.1);
  rim.position.set(-5, 3, -4);
  scene.add(rim);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.16 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.15;
  ground.receiveShadow = true;
  scene.add(ground);

  // the meal
  const meal = new THREE.Group();
  meal.add(makePlate());
  const rice = makeRice();
  rice.position.set(-0.62, 0, -0.25);
  const adobo = makeAdobo();
  adobo.position.set(0.85, 0, -0.2);
  const egg = makeEgg();
  egg.position.set(0.3, 0, 1.05);
  egg.rotation.y = 0.4;
  const t1 = makeTomatoSlice(); t1.position.set(-0.85, 0.04, 0.95); t1.rotation.z = 0.08;
  const t2 = makeTomatoSlice(); t2.position.set(-0.55, 0.09, 1.2); t2.rotation.set(0.12, 0, -0.1);
  const greens = makeGreens();
  greens.position.set(-0.15, 0, -1.25);
  greens.rotation.y = 0.2;
  meal.add(rice, adobo, egg, t1, t2, greens);
  scene.add(meal);

  // floating accents
  const coin = makeCoin();
  coin.position.set(1.95, 2.05, 0.2);
  const tomato = makeWholeTomato();
  tomato.position.set(-2.05, 1.55, -0.2);
  const floatLeaf = makeLeaf('#589B40', 0.7, 0.2);
  floatLeaf.position.set(-1.55, 2.55, -0.8);
  floatLeaf.rotation.set(0.6, 0.3, -0.8);
  // floating accents don't cast shadows onto the page
  [coin, tomato, floatLeaf].forEach((o) => o.traverse((c) => { c.castShadow = false; }));
  scene.add(coin, tomato, floatLeaf);

  // steam
  const steamMat = new THREE.SpriteMaterial({ map: steamTexture(), transparent: true, depthWrite: false, opacity: 0 });
  const puffs = Array.from({ length: 10 }, (_, i) => {
    const s = new THREE.Sprite(steamMat.clone());
    s.userData = { offset: i / 10, x: rand(-0.9, 1.1), z: rand(-0.6, 0.2) };
    scene.add(s);
    return s;
  });

  // ---------- sizing ----------
  const resize = () => {
    const w = container.clientWidth || 1, h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  // ---------- interaction ----------
  const target = { x: 0, y: 0 }, current = { x: 0, y: 0 };
  const onPointer = (e) => {
    const r = container.getBoundingClientRect();
    target.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    target.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  let visible = true;
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
  io.observe(container);

  const clock = new THREE.Clock();
  let raf = 0;
  const frame = () => {
    raf = requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const t = clock.getElapsedTime();
    current.x += (target.x - current.x) * 0.05;
    current.y += (target.y - current.y) * 0.05;
    meal.rotation.y = t * 0.16 + current.x * 0.35;
    meal.rotation.x = current.y * 0.08;
    meal.position.y = Math.sin(t * 1.1) * 0.06;
    coin.rotation.y = t * 1.4;
    coin.position.y = 2.05 + Math.sin(t * 1.6) * 0.15;
    tomato.position.y = 1.55 + Math.sin(t * 1.3 + 1) * 0.12;
    tomato.rotation.y = t * 0.6;
    floatLeaf.position.y = 2.55 + Math.sin(t * 1.2 + 2) * 0.1;
    floatLeaf.rotation.z = -0.8 + Math.sin(t * 0.9) * 0.15;
    puffs.forEach((s) => {
      const p = (t * 0.22 + s.userData.offset) % 1;
      s.position.set(s.userData.x + Math.sin(p * 6 + s.userData.offset * 10) * 0.12, 0.9 + p * 2.2, s.userData.z);
      s.scale.setScalar(0.35 + p * 0.9);
      s.material.opacity = Math.sin(p * Math.PI) * 0.35;
    });
    renderer.render(scene, camera);
  };

  if (reducedMotion) {
    meal.rotation.y = 0.5;
    renderer.render(scene, camera);
    ro.disconnect();
    const onResize = () => { resize(); renderer.render(scene, camera); };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointer);
      io.disconnect();
      dispose();
    };
  }
  frame();

  function dispose() {
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      mats.forEach((mt) => { if (mt.map) mt.map.dispose(); mt.dispose(); });
    });
    pmrem.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  }

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    window.removeEventListener('pointermove', onPointer);
    dispose();
  };
}
