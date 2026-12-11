// 3D compositions for every dish in the KainWise database.
// Each builder returns a THREE.Group centred on the origin, resting on y = 0.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  rand, physical, deform, blobShape, makeRice, makeDrumstick, makeAdobo, makeEgg, makeTomatoSlice, makeLeaf,
} from './parts.js';

// ---------- extra parts ----------
const glossy = (color, o = {}) => physical(color, { roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1, ...o });
const shadow = (o) => { o.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };

function plate(radius = 2.3, rim = '#237A57') {
  const k = radius / 2.3;
  const profile = [[0, 0], [1.5, 0], [1.72, 0.03], [2.02, 0.14], [2.3, 0.21], [2.36, 0.19], [2.33, 0.15], [2.06, 0.07], [1.62, -0.07], [1.25, -0.09], [1.22, -0.14], [0, -0.14]]
    .map(([x, y]) => new THREE.Vector2(x * k, y));
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.LatheGeometry(profile, 80), physical('#ffffff', { roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 })));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.18 * k, 0.022, 10, 140), glossy(rim));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.175;
  g.add(ring);
  return shadow(g);
}

/** Deep bowl with a broth surface. Food added to `bowl.userData.surface` floats at the broth level. */
function bowl({ broth = '#d9a35a', color = '#ffffff', rim = '#237A57', radius = 1.6, opacity = 0.92 } = {}) {
  const k = radius / 1.6;
  const outer = [[0, 0], [0.7, 0], [0.72, 0.06], [0.68, 0.1], [1.05, 0.3], [1.42, 0.7], [1.6, 1.05], [1.62, 1.1], [1.52, 1.08], [1.34, 0.72], [0.95, 0.34], [0, 0.25]]
    .map(([x, y]) => new THREE.Vector2(x * k, y * k));
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.LatheGeometry(outer, 80), physical(color, { roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide })));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.575 * k, 0.03, 10, 120), glossy(rim));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 1.085 * k;
  g.add(ring);
  const level = 0.9 * k;
  const soup = new THREE.Mesh(new THREE.CircleGeometry(1.47 * k, 64), physical(broth, { roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02, transparent: opacity < 1, opacity }));
  soup.rotation.x = -Math.PI / 2;
  soup.position.y = level;
  g.add(soup);
  const surface = new THREE.Group();
  surface.position.y = level;
  g.add(surface);
  g.userData.surface = surface;
  g.userData.surfaceRadius = 1.25 * k;
  return shadow(g);
}

function sauce(color, radius = 0.8, seed = 2) {
  const m = new THREE.Mesh(new THREE.ShapeGeometry(blobShape(radius, 0.07, seed), 48), physical(color, { roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.012;
  m.receiveShadow = true;
  return m;
}

function chunk(color, size = 0.28, squash = 0.7, opts = {}) {
  const m = new THREE.Mesh(deform(new THREE.SphereGeometry(size, 28, 20), size * 0.16, 9 / size / 3), glossy(color, opts));
  m.scale.set(rand(1, 1.3), squash, rand(0.9, 1.15));
  m.rotation.y = rand(0, 6);
  return shadow(m);
}

function cube(color, size = 0.26, opts = {}) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(size, size * rand(0.8, 1), size * rand(0.85, 1.1), 3, size * 0.18), glossy(color, opts));
  m.rotation.set(rand(-0.3, 0.3), rand(0, 6), rand(-0.3, 0.3));
  return shadow(m);
}

function capsule(color, radius, length, opts = {}) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(radius, length, 6, 16), glossy(color, opts));
  return shadow(m);
}

function beanPod(len = 0.6) { // sitaw piece lying down
  const m = capsule('#4f9a3a', 0.045, len, { roughness: 0.4 });
  m.rotation.set(Math.PI / 2, rand(0, 6), 0);
  return m;
}

function fish({ length = 1.8, body = '#a5561c', belly = '#d9a066', fried = true } = {}) {
  const g = new THREE.Group();
  const geo = deform(new THREE.SphereGeometry(0.5, 48, 32), fried ? 0.03 : 0.01, 5);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { // taper toward the tail
    const x = p.getX(i);
    const t = 1 - Math.max(0, x) * 0.9;
    p.setY(i, p.getY(i) * t);
    p.setZ(i, p.getZ(i) * t);
  }
  geo.computeVertexNormals();
  const b = new THREE.Mesh(geo, glossy(body, { roughness: fried ? 0.5 : 0.25, clearcoat: fried ? 0.7 : 1 }));
  b.scale.set(length / 1.25, 0.42, 0.62);
  g.add(b);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.55, 3), glossy(body, { roughness: 0.55 }));
  tail.scale.set(1, 1, 0.25);
  tail.rotation.set(0, 0, -Math.PI / 2);
  tail.position.set(length * 0.48 + 0.2, 0, 0);
  g.add(tail);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), glossy('#f2f2f2'));
  eye.position.set(-length * 0.3, 0.06, 0.2);
  const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), glossy('#111'));
  pupil.position.set(-length * 0.31, 0.065, 0.245);
  g.add(eye, pupil);
  if (fried) { // scored cuts
    for (let i = 0; i < 3; i++) {
      const cut = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.42), physical('#5b2a0b', { roughness: 0.8 }));
      cut.position.set(-0.25 + i * 0.32, 0.2, 0);
      cut.rotation.y = 0.35;
      g.add(cut);
    }
  }
  const belly2 = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 16), glossy(belly));
  belly2.scale.set(length / 1.4, 0.2, 0.5);
  belly2.position.y = -0.08;
  g.add(belly2);
  g.position.y = 0.2;
  return shadow(g);
}

function fishSteak() { // bangus slice for soups
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.absellipse(0, 0, 0.42, 0.26, 0, Math.PI * 2);
  const flesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 32 }), glossy('#f3ece2', { roughness: 0.4 }));
  flesh.rotation.x = -Math.PI / 2;
  const skin = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.07, 8, 40), glossy('#9aa7ae', { metalness: 0.3, roughness: 0.25 }));
  skin.rotation.x = -Math.PI / 2;
  skin.scale.set(1.25, 0.8, 1);
  skin.position.y = 0.1;
  g.add(flesh, skin);
  return shadow(g);
}

function noodles(color = '#f0dfb0', count = 70, radius = 0.95, height = 0.55) {
  const g = new THREE.Group();
  const mat = glossy(color, { roughness: 0.4, clearcoat: 0.6 });
  for (let i = 0; i < count; i++) {
    const pts = [];
    let a = rand(0, Math.PI * 2), r = rand(0.1, radius), y = rand(0.02, height);
    for (let j = 0; j < 7; j++) {
      a += rand(0.2, 0.6);
      r = Math.min(radius, Math.max(0.05, r + rand(-0.15, 0.15)));
      const h = height * (1 - (r / radius) ** 2) * rand(0.7, 1.05);
      y = Math.max(0.03, h);
      pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.018, 5), mat));
  }
  const core = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), physical(color, { roughness: 0.6 }));
  core.scale.set(radius * 0.85, height * 0.85, radius * 0.85);
  g.add(core);
  return shadow(g);
}

function roll(color, length = 0.9, radius = 0.13, opts = {}) {
  const m = capsule(color, radius, length, { roughness: 0.45, ...opts });
  m.rotation.z = Math.PI / 2;
  m.position.y = radius;
  const g = new THREE.Group();
  g.add(m);
  // wrapper ridges
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.01, 0.012, 6, 24), glossy(new THREE.Color(color).multiplyScalar(0.8).getStyle()));
    r.rotation.y = Math.PI / 2;
    r.position.set(-length / 3 + (i * length) / 3, radius, 0);
    g.add(r);
  }
  return shadow(g);
}

function grillMarks(width, depth, y, n = 4) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, depth), physical('#2b140a', { roughness: 0.9 }));
    m.position.set(-width / 2 + ((i + 0.5) * width) / n, y, 0);
    m.rotation.y = 0.5;
    g.add(m);
  }
  return g;
}

function dipBowl(color, x, z, r = 0.38) {
  const g = new THREE.Group();
  const prof = [[0, 0], [r * 0.6, 0], [r, r * 0.55], [r * 1.05, r * 0.6], [r * 0.92, r * 0.56], [r * 0.55, r * 0.08], [0, r * 0.08]].map(([a, b]) => new THREE.Vector2(a, b));
  g.add(new THREE.Mesh(new THREE.LatheGeometry(prof, 40), physical('#ffffff', { roughness: 0.25, clearcoat: 1, side: THREE.DoubleSide })));
  const s = new THREE.Mesh(new THREE.CircleGeometry(r * 0.88, 32), physical(color, { roughness: 0.05, clearcoat: 1 }));
  s.rotation.x = -Math.PI / 2;
  s.position.y = r * 0.42;
  g.add(s);
  return at(shadow(g), x, 0, z);
}

function calamansi(x, z) {
  const g = new THREE.Group();
  const half = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), glossy('#4f9a2f'));
  half.rotation.x = Math.PI;
  half.position.y = 0.14;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.13, 24), glossy('#f1d64a'));
  face.rotation.x = -Math.PI / 2;
  face.position.y = 0.141;
  g.add(half, face);
  return at(shadow(g), x, 0, z);
}

function egg(x, z, ry = 0, s = 1) { const e = makeEgg(); e.scale.setScalar(s); return at(e, x, 0, z, ry); }
function rice(x, z, R = 0.85, H = 0.65, garlic = false) { return at(makeRice({ R, H, count: 520, garlic }), x, 0, z); }
function leaves(color, n, x, z, spread = 0.5, len = 0.6) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const l = makeLeaf(color, rand(len * 0.8, len * 1.1), len * 0.26);
    l.rotation.set(-Math.PI / 2 + rand(0.1, 0.5), rand(0, 6), rand(-0.4, 0.4));
    l.position.set(rand(-spread, spread), 0.03 + i * 0.01, rand(-spread, spread));
    g.add(l);
  }
  return at(g, x, 0, z);
}
function scatter(make, n, radius, y = 0, around = [0, 0]) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), r = Math.sqrt(Math.random()) * radius;
    const o = make(i);
    o.position.x += around[0] + Math.cos(a) * r;
    o.position.z += around[1] + Math.sin(a) * r;
    o.position.y += y;
    g.add(o);
  }
  return g;
}
const onPlate = (...items) => {
  const food = new THREE.Group();
  food.add(...items);
  food.scale.setScalar(1.15); // fuller plates read better at thumbnail size
  const g = new THREE.Group();
  g.add(plate(), food);
  return g;
};
const inBowl = (opts, fill) => {
  const g = new THREE.Group();
  const b = bowl(opts);
  fill(b.userData.surface, b.userData.surfaceRadius);
  g.add(b);
  return g;
};
const tomatoWedge = () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 12, 0, Math.PI), glossy('#e0442c')); m.rotation.set(rand(-0.5, 0.5), rand(0, 6), Math.PI / 2); return shadow(m); };

// ---------- dishes ----------
const DISHES = {
  'chicken-adobo': () => onPlate(rice(-0.75, -0.25), at(makeAdobo(), 0.75, 0, -0.05), leaves('#43a047', 3, -0.2, 1.25, 0.3)),

  'pork-sinigang': () => inBowl({ broth: '#d7a85e' }, (s, R) => {
    s.add(scatter(() => chunk('#d6a080', 0.22, 0.6, { roughness: 0.4 }), 5, R * 0.6));
    s.add(leaves('#2e7d32', 5, 0.3, -0.35, 0.45, 0.55));
    s.add(scatter(() => beanPod(0.45), 4, R * 0.75, 0.02));
    s.add(scatter(tomatoWedge, 3, R * 0.7));
    const chili = capsule('#4caf50', 0.05, 0.6); chili.rotation.set(Math.PI / 2, 0.8, 0); chili.position.set(-0.5, 0.05, 0.4); s.add(chili);
  }),

  'ginisang-monggo': () => inBowl({ broth: '#8f7e3f', opacity: 1 }, (s, R) => {
    const beans = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 10, 8), glossy('#9c8f4a', { roughness: 0.5 }), 260);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 260; i++) { const a = rand(0, 6.28), r = Math.sqrt(Math.random()) * R; beans.setMatrixAt(i, m.makeTranslation(Math.cos(a) * r, rand(0, 0.05), Math.sin(a) * r)); }
    s.add(beans);
    s.add(scatter(() => cube('#e3b25e', 0.22), 5, R * 0.65, 0.06));
    s.add(scatter(() => { const l = makeLeaf('#2e7d32', 0.22, 0.08); l.rotation.set(-Math.PI / 2, rand(0, 6), 0); l.position.y = 0.05; return l; }, 22, R * 0.85));
  }),

  'tortang-talong': () => {
    const torta = (x, z, ry) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.ExtrudeGeometry(blobShape(0.5, 0.06, 3), { depth: 0.06, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.06, bevelSegments: 4, curveSegments: 48 }), glossy('#e9b949', { roughness: 0.5 }));
      body.rotation.x = -Math.PI / 2;
      body.scale.set(1.9, 0.75, 1);
      const stem = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.35, 8), glossy('#3f7d2c'));
      stem.rotation.z = Math.PI / 2;
      stem.position.set(-1.1, 0.08, 0);
      g.add(body, stem);
      for (let i = 0; i < 6; i++) { const spot = new THREE.Mesh(new THREE.SphereGeometry(rand(0.05, 0.09), 12, 8), physical('#b8862f', { roughness: 0.7 })); spot.scale.y = 0.25; spot.position.set(rand(-0.8, 0.8), 0.12, rand(-0.25, 0.25)); g.add(spot); }
      return at(shadow(g), x, 0.02, z, ry);
    };
    return onPlate(torta(0.2, -0.45, 0.15), torta(0.3, 0.45, -0.1), rice(-1.15, 0.05, 0.6, 0.5), dipBowl('#d0492a', 1.35, 1.1, 0.3));
  },

  'tinolang-manok': () => inBowl({ broth: '#eadaa8' }, (s, R) => {
    const d = makeDrumstick('#e3b98c'); d.rotation.set(0, 0.4, Math.PI / 2 - 0.15); d.position.set(0.1, 0.18, -0.15); s.add(d);
    s.add(scatter(() => chunk('#e8c49a', 0.22, 0.6), 3, R * 0.6));
    s.add(scatter(() => cube('#cfe3a0', 0.24, { roughness: 0.3 }), 5, R * 0.75));
    s.add(scatter(() => { const l = makeLeaf('#2e7d32', 0.24, 0.09); l.rotation.set(-Math.PI / 2, rand(0, 6), 0); l.position.y = 0.04; return l; }, 18, R * 0.85));
    s.add(scatter(() => { const g = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 16), glossy('#e7cf8d')); g.position.y = 0.03; return g; }, 4, R * 0.7));
  }),

  'sinigang-bangus': () => inBowl({ broth: '#d9b46c' }, (s, R) => {
    s.add(at(fishSteak(), -0.25, 0, -0.2, 0.3), at(fishSteak(), 0.35, 0, 0.2, -0.5));
    s.add(leaves('#2e7d32', 4, -0.35, 0.5, 0.35, 0.5));
    s.add(scatter(() => { const o = capsule('#5aa83a', 0.07, 0.3); o.rotation.set(Math.PI / 2, rand(0, 6), 0); o.position.y = 0.04; return o; }, 4, R * 0.75));
    s.add(scatter(tomatoWedge, 3, R * 0.7));
  }),

  'pancit-bihon': () => onPlate(
    noodles('#f1e1b3', 80, 1.25, 0.6),
    scatter(() => { const c = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.03, 0.04), glossy('#f08a24')); c.rotation.y = rand(0, 6); c.position.y = 0.45; return shadow(c); }, 14, 0.8),
    scatter(() => { const l = makeLeaf('#b9d98a', 0.3, 0.12); l.rotation.set(-Math.PI / 2 + 0.3, rand(0, 6), 0); l.position.y = 0.5; return l; }, 8, 0.7),
    scatter(() => chunk('#d9b38a', 0.09, 0.6), 10, 0.75, 0.5),
    calamansi(1.45, 0.9), calamansi(1.65, 0.45),
  ),

  'adobong-kangkong': () => onPlate(
    sauce('#3a1c08', 1.0, 4),
    at(scatter(() => { const l = makeLeaf('#2d5a1e', rand(0.5, 0.7), 0.14); l.rotation.set(-Math.PI / 2 + rand(0.2, 0.7), rand(0, 6), rand(-0.3, 0.3)); l.position.y = rand(0.03, 0.3); return l; }, 22, 0.75), 0.45, 0, 0),
    at(scatter(() => { const st = capsule('#5f8f2e', 0.035, 0.4); st.rotation.set(Math.PI / 2, rand(0, 6), 0); st.position.y = 0.05; return st; }, 8, 0.7), 0.45, 0, 0),
    rice(-1.0, -0.1, 0.75, 0.6),
  ),

  'ginataang-kalabasa': () => inBowl({ broth: '#f2d8a2', opacity: 1 }, (s, R) => {
    s.add(scatter(() => cube('#f08a24', 0.3), 9, R * 0.75, 0.04));
    s.add(scatter(() => beanPod(0.5), 8, R * 0.8, 0.04));
  }),

  'sardinas-pechay': () => onPlate(
    sauce('#b5321e', 1.0, 6),
    at(new THREE.Group().add(
      at(fish({ length: 0.9, body: '#8e9aa2', belly: '#c9d0d4', fried: false }), 0, 0, 0, 0.3),
      at(fish({ length: 0.9, body: '#8e9aa2', belly: '#c9d0d4', fried: false }), 0.1, 0, 0.45, -0.2),
      at(fish({ length: 0.9, body: '#8e9aa2', belly: '#c9d0d4', fried: false }), -0.2, 0, -0.45, 0.6),
    ), 0.55, -0.12, 0),
    leaves('#7cbf55', 4, 0.6, 0.85, 0.3, 0.6),
    scatter(tomatoWedge, 3, 0.6, 0.05, [0.5, -0.4]),
    rice(-1.05, 0, 0.7, 0.55),
  ),

  'pritong-tilapia': () => onPlate(at(fish({ length: 1.9 }), 0.35, 0.02, -0.15, 0.25), at(makeTomatoSlice(), -0.7, 0.04, 1.05), at(makeTomatoSlice(), -0.35, 0.08, 1.2), rice(-1.15, -0.45, 0.62, 0.5)),

  'kare-kare': () => {
    const g = inBowl({ broth: '#e0882c', opacity: 1, color: '#7a4a2a', rim: '#4a2a16' }, (s, R) => {
      s.add(scatter(() => chunk('#6b3519', 0.24, 0.75), 6, R * 0.55));
      s.add(leaves('#6fb24a', 3, 0.45, -0.45, 0.25, 0.7));
      s.add(scatter(() => beanPod(0.55), 5, R * 0.75, 0.05));
      s.add(scatter(() => { const e = new THREE.Group(); const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 24), glossy('#5b2a6b')); const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.065, 24), glossy('#efe2c2')); e.add(sk, fl); e.position.y = 0.04; return shadow(e); }, 4, R * 0.75));
    });
    g.add(dipBowl('#a8506a', 1.95, 0.9, 0.34));
    return g;
  },

  'sinangag-itlog': () => onPlate(rice(-0.45, -0.25, 1.0, 0.72, true), egg(0.85, 0.4, 0.3), egg(0.45, 1.15, -0.5, 0.9)),

  'lumpiang-gulay': () => onPlate(
    ...[0, 1, 2, 3].map((i) => at(roll('#d9a043', 1.1, 0.17), 0.15, 0.02 + (i === 3 ? 0.3 : 0), -0.6 + i * 0.36 - (i === 3 ? 0.55 : 0), 0.15)),
    dipBowl('#c9a56a', -1.35, 0.85, 0.36),
    leaves('#5aa83a', 3, -1.2, -0.6, 0.2, 0.5),
  ),

  turon: () => onPlate(
    ...[0, 1, 2, 3].map((i) => at(roll('#b9651c', 1.0, 0.16, { roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.02 }), -0.1, 0.02, -0.75 + i * 0.42, 0.25)),
    sauce('#a9561a', 0.7, 8),
  ),

  pinakbet: () => onPlate(
    sauce('#8a5a2a', 1.25, 3),
    scatter(() => cube('#f08a24', 0.26), 6, 0.95, 0.02),
    scatter(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.05, 8, 16), glossy('#5d9b34')); r.rotation.x = -Math.PI / 2 + rand(-0.3, 0.3); r.position.y = 0.06; return shadow(r); }, 5, 0.95),
    scatter(() => { const e = capsule('#5b2a6b', 0.09, 0.25); e.rotation.set(Math.PI / 2, rand(0, 6), 0); e.position.y = 0.08; return e; }, 4, 0.9),
    scatter(() => { const o = capsule('#62a83c', 0.065, 0.3); o.rotation.set(Math.PI / 2, rand(0, 6), 0); o.position.y = 0.06; return o; }, 4, 0.95),
    scatter(() => beanPod(0.45), 4, 0.95, 0.05),
    scatter(() => chunk('#b9673a', 0.13, 0.7), 5, 0.8, 0.05),
  ),

  tapsilog: () => onPlate(
    rice(-0.8, -0.35, 0.8, 0.62, true),
    at(scatter(() => { const t = new THREE.Mesh(deform(new RoundedBoxGeometry(0.7, 0.07, 0.3, 2, 0.03), 0.02, 4), glossy('#5a2412', { roughness: 0.4 })); t.rotation.set(rand(-0.15, 0.15), rand(0, 6), rand(-0.1, 0.1)); t.position.y = rand(0.05, 0.25); return shadow(t); }, 7, 0.45), 0.85, 0, -0.35),
    egg(0.2, 1.05, 0.4),
    at(makeTomatoSlice(), -1.0, 0.04, 0.85),
  ),

  longsilog: () => onPlate(
    rice(-0.8, -0.35, 0.8, 0.62, true),
    ...[0, 1, 2].map((i) => { const s = capsule('#b2341c', 0.14, 0.45, { roughness: 0.25, clearcoat: 1 }); s.rotation.set(Math.PI / 2, 0.4 + i * 0.25, 0); return at(s, 0.75 + i * 0.12, 0.15, -0.75 + i * 0.36); }),
    egg(0.2, 1.05, 0.4),
  ),

  'lumpiang-shanghai': () => onPlate(
    ...Array.from({ length: 7 }, (_, i) => at(roll('#c98a32', 0.85, 0.085), 0.6, 0.01 + (i > 4 ? 0.16 : 0), -0.85 + (i % 5) * 0.22 + (i > 4 ? 0.12 : 0), 0.1)),
    dipBowl('#d8402a', 0.75, 1.2, 0.32),
    rice(-0.95, 0, 0.75, 0.58),
  ),

  'inihaw-liempo': () => {
    const slice = (z, ry) => {
      const g = new THREE.Group();
      const layers = [['#f3e3cf', 0.06], ['#c76b52', 0.06], ['#f3e3cf', 0.04], ['#5a2a12', 0.05]];
      let y = 0;
      layers.forEach(([c, h]) => { const b = new THREE.Mesh(new RoundedBoxGeometry(1.3, h, 0.42, 2, 0.015), glossy(c, { roughness: 0.4 })); b.position.y = y + h / 2; y += h; g.add(b); });
      g.add(grillMarks(1.1, 0.44, y + 0.005));
      return at(shadow(g), 0.45, 0.02, z, ry);
    };
    return onPlate(slice(-0.55, 0.1), slice(0, 0.1), slice(0.55, 0.1), dipBowl('#3a1d0a', -0.9, 1.0, 0.32), rice(-1.0, -0.45, 0.6, 0.5), calamansi(1.4, 1.05));
  },

  'chicken-inasal': () => {
    const leg = new THREE.Group();
    const d = makeDrumstick('#d9772b');
    d.rotation.set(0, 0.2, Math.PI / 2 - 0.1);
    d.position.set(-0.2, 0.25, 0.2);
    const thigh = chunk('#cf6a22', 0.42, 0.55);
    thigh.position.set(0.45, 0.2, -0.1);
    leg.add(d, thigh, grillMarks(1.2, 0.6, 0.45));
    return onPlate(at(leg, 0.45, 0, -0.1, 0.3), rice(-1.0, -0.2, 0.72, 0.58), calamansi(-0.3, 1.25), calamansi(0.05, 1.4), dipBowl('#5a2c0e', 1.3, 1.05, 0.3));
  },

  'banana-cue': () => onPlate(...[-0.45, 0.45].map((z) => {
    const g = new THREE.Group();
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.4, 8), physical('#d8b98a', { roughness: 0.8 }));
    stick.rotation.z = Math.PI / 2;
    stick.position.y = 0.2;
    g.add(stick);
    [-0.4, 0.35].forEach((x) => { const b = capsule('#c57417', 0.19, 0.45, { roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.02 }); b.rotation.z = Math.PI / 2; b.position.set(x, 0.2, 0); b.scale.set(1, 1, 0.85); g.add(b); });
    return at(shadow(g), 0, 0.02, z, 0.15);
  }), sauce('#a8581a', 0.9, 5)),
};

// Menu items without a recipe in the database.
const MENU_ALIASES = { mi10: 'tapsilog', mi11: 'longsilog', mi13: 'lumpiang-shanghai', mi20: 'inihaw-liempo', mi22: 'chicken-inasal', mi23: 'banana-cue' };

export function buildDish(key) {
  const name = DISHES[key] ? key : MENU_ALIASES[key];
  if (!name) return null;
  const g = DISHES[name]();
  return g;
}
