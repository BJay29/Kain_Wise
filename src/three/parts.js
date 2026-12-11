// Shared procedural 3D food parts (three.js) used by the hero scene and the dish thumbnails.
import * as THREE from 'three';

// ---------- helpers ----------
export const rand = (a, b) => a + Math.random() * (b - a);
export const noise3 = (x, y, z) =>
  Math.sin(x * 3.1 + y * 1.7) * 0.5 + Math.sin(y * 4.3 + z * 2.2) * 0.3 + Math.sin(z * 5.7 + x * 3.9) * 0.2;

export function deform(geometry, amount, freq = 1) {
  const p = geometry.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = noise3(v.x * freq, v.y * freq, v.z * freq);
    v.addScaledVector(v.clone().normalize(), n * amount);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function blobShape(radius, wobble, seed = 1, points = 64) {
  const s = new THREE.Shape();
  for (let i = 0; i <= points; i++) {
    const a = (i / points) * Math.PI * 2;
    const r = radius * (1 + wobble * (Math.sin(a * 3 + seed) * 0.6 + Math.sin(a * 5 + seed * 2) * 0.4));
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  return s;
}

export const physical = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.45, ...o });

// ---------- meal parts ----------
export function makePlate() {
  const g = new THREE.Group();
  const profile = [
    [0, 0], [1.5, 0], [1.72, 0.03], [2.02, 0.14], [2.3, 0.21], [2.36, 0.19],
    [2.33, 0.15], [2.06, 0.07], [1.62, -0.07], [1.25, -0.09], [1.22, -0.14], [0, -0.14],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const plate = new THREE.Mesh(
    new THREE.LatheGeometry(profile, 96),
    physical('#ffffff', { roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 }),
  );
  plate.castShadow = plate.receiveShadow = true;
  g.add(plate);
  // KainWise green rim
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.18, 0.022, 12, 160), physical('#237A57', { roughness: 0.3, clearcoat: 1 }));
  rim.rotation.x = -Math.PI / 2;
  rim.position.y = 0.175;
  g.add(rim);
  return g;
}

export function makeRice({ R = 0.95, H = 0.72, count = 1100, garlic: withGarlic = true } = {}) {
  const g = new THREE.Group();
  // core mound
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2),
    physical('#fbf7ec', { roughness: 0.7 }),
  );
  core.scale.set(R * 0.95, H * 0.95, R * 0.95);
  core.castShadow = core.receiveShadow = true;
  g.add(core);

  // individual grains
  const COUNT = count;
  const grains = new THREE.InstancedMesh(
    new THREE.CapsuleGeometry(0.03, 0.065, 3, 8),
    physical('#ffffff', { roughness: 0.42, clearcoat: 0.4, sheen: 0.4, sheenColor: new THREE.Color('#fff4d6') }),
    COUNT,
  );
  grains.castShadow = true;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), pos = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
  const c = new THREE.Color();
  for (let i = 0; i < COUNT; i++) {
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(Math.random() * 0.98); // denser near the top
    const k = rand(0.96, 1.02);
    pos.set(R * Math.sin(ph) * Math.cos(th) * k, H * Math.cos(ph) * k, R * Math.sin(ph) * Math.sin(th) * k);
    e.set(rand(0, Math.PI), rand(0, Math.PI), rand(0, Math.PI));
    q.setFromEuler(e);
    m.compose(pos, q, sc);
    grains.setMatrixAt(i, m);
    grains.setColorAt(i, c.set('#fffdf6').lerp(new THREE.Color('#efe6cf'), Math.random() * 0.6));
  }
  g.add(grains);

  // toasted garlic bits (sinangag) + green onion
  const garlic = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.035, 0), physical('#d9a03a', { roughness: 0.5 }), 60);
  const onion = new THREE.InstancedMesh(new THREE.TorusGeometry(0.035, 0.012, 6, 14), physical('#5fae3e', { roughness: 0.5 }), 16);
  if (withGarlic) [[garlic, 60], [onion, 16]].forEach(([mesh, n]) => {
    for (let i = 0; i < n; i++) {
      const th = Math.random() * Math.PI * 2, ph = Math.acos(Math.random() * 0.9);
      pos.set(R * Math.sin(ph) * Math.cos(th) * 1.02, H * Math.cos(ph) * 1.03, R * Math.sin(ph) * Math.sin(th) * 1.02);
      q.setFromEuler(e.set(rand(0, 3), rand(0, 3), rand(0, 3)));
      m.compose(pos, q, sc);
      mesh.setMatrixAt(i, m);
    }
    g.add(mesh);
  });
  return g;
}

export function makeDrumstick(color = '#7c3a12') {
  const g = new THREE.Group();
  const prof = [
    [0, -0.6], [0.2, -0.56], [0.34, -0.4], [0.41, -0.15], [0.39, 0.08], [0.3, 0.27],
    [0.19, 0.42], [0.12, 0.52], [0.1, 0.58], [0, 0.6],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const meatGeo = deform(new THREE.LatheGeometry(prof, 48), 0.035, 2.2);
  const meat = new THREE.Mesh(meatGeo, physical(color, { roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.12 }));
  meat.scale.set(0.8, 1.35, 0.8);
  meat.castShadow = meat.receiveShadow = true;
  g.add(meat);
  const boneMat = physical('#f4ead6', { roughness: 0.5 });
  const bone = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.32, 16), boneMat);
  bone.position.y = 0.95;
  const knob1 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), boneMat);
  const knob2 = knob1.clone();
  knob1.position.set(0.045, 1.13, 0);
  knob2.position.set(-0.045, 1.13, 0);
  [bone, knob1, knob2].forEach((b) => { b.castShadow = true; g.add(b); });
  return g;
}

export function makeAdobo() {
  const g = new THREE.Group();
  const sauce = new THREE.Mesh(
    new THREE.ShapeGeometry(blobShape(0.82, 0.07, 2), 64),
    physical('#3f1c06', { roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 }),
  );
  sauce.rotation.x = -Math.PI / 2;
  sauce.position.y = 0.012;
  sauce.receiveShadow = true;
  g.add(sauce);

  const d1 = makeDrumstick();
  d1.rotation.set(0, 0.3, Math.PI / 2 - 0.12);
  d1.position.set(0.05, 0.27, -0.22);
  const d2 = makeDrumstick();
  d2.rotation.set(0, -0.9, Math.PI / 2 + 0.05);
  d2.position.set(-0.1, 0.27, 0.28);
  d2.scale.setScalar(0.9);
  g.add(d1, d2);

  // braised thigh chunk
  const chunk = new THREE.Mesh(deform(new THREE.SphereGeometry(0.3, 32, 24), 0.05, 3), physical('#6e300c', { roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.1 }));
  chunk.scale.set(1.2, 0.7, 1);
  chunk.position.set(0.42, 0.2, 0.32);
  chunk.castShadow = true;
  g.add(chunk);

  // garlic cloves + peppercorns in the sauce
  const clove = physical('#e9c98d', { roughness: 0.35, clearcoat: 0.8 });
  for (let i = 0; i < 4; i++) {
    const cg = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), clove);
    cg.scale.set(1, 0.7, 1.4);
    cg.position.set(rand(-0.6, 0.6), 0.04, rand(-0.5, 0.6));
    g.add(cg);
  }
  const pepper = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 8, 6), physical('#1d120a', { roughness: 0.6 }), 14);
  const m = new THREE.Matrix4();
  for (let i = 0; i < 14; i++) pepper.setMatrixAt(i, m.makeTranslation(rand(-0.65, 0.65), 0.03, rand(-0.55, 0.6)));
  g.add(pepper);

  // bay leaf
  const bay = makeLeaf('#6f7d2c', 0.55, 0.12);
  bay.position.set(-0.35, 0.33, -0.05);
  bay.rotation.set(-1.2, 0.4, 0.6);
  g.add(bay);
  return g;
}

export function makeEgg() {
  const g = new THREE.Group();
  const white = new THREE.Mesh(
    new THREE.ExtrudeGeometry(blobShape(0.52, 0.09, 5), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.05, bevelSegments: 5, curveSegments: 64 }),
    physical('#fffdf7', { roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.15 }),
  );
  white.rotation.x = -Math.PI / 2;
  white.position.y = 0.03;
  white.castShadow = white.receiveShadow = true;
  // crispy golden edge
  const edge = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.03, 8, 64), physical('#e2b45c', { roughness: 0.6 }));
  edge.rotation.x = -Math.PI / 2;
  edge.scale.set(1, 1.03, 1);
  edge.position.y = 0.04;
  const yolk = new THREE.Mesh(new THREE.SphereGeometry(0.21, 40, 24), physical('#f7a51d', { roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.02 }));
  yolk.scale.set(1, 0.62, 1);
  yolk.position.set(0.06, 0.1, -0.04);
  yolk.castShadow = true;
  g.add(white, edge, yolk);
  return g;
}

export function makeTomatoSlice() {
  const g = new THREE.Group();
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.06, 40), physical('#d93a26', { roughness: 0.25, clearcoat: 1 }));
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.062, 40), physical('#f0674a', { roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 }));
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.064, 20), physical('#f59a7c', { roughness: 0.3 }));
  const seeds = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 8, 6), physical('#f7e2a2', { roughness: 0.3 }), 12);
  const m = new THREE.Matrix4();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    seeds.setMatrixAt(i, m.makeTranslation(Math.cos(a) * 0.14, 0.03, Math.sin(a) * 0.14));
  }
  [outer, inner, core].forEach((x) => { x.castShadow = true; x.receiveShadow = true; });
  g.add(outer, inner, core, seeds);
  return g;
}

export function makeLeaf(color, length = 0.8, width = 0.2) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(width, length * 0.4, 0, length);
  s.quadraticCurveTo(-width, length * 0.4, 0, 0);
  const geo = new THREE.ShapeGeometry(s, 24);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    p.setZ(i, 0.35 * (y / length) ** 2 * length - Math.abs(x) * 0.6); // curl
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, physical(color, { roughness: 0.45, clearcoat: 0.5, side: THREE.DoubleSide }));
  mesh.castShadow = true;
  const g = new THREE.Group();
  g.add(mesh);
  const vein = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.01, length * 0.95, 6), physical('#cfe6a8', { roughness: 0.6 }));
  vein.position.set(0, length * 0.47, 0.01);
  g.add(vein);
  return g;
}

export function makeGreens() {
  const g = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const leaf = makeLeaf(i % 2 ? '#2f8a3a' : '#43a047', rand(0.7, 0.9), rand(0.16, 0.22));
    leaf.rotation.set(-Math.PI / 2 + rand(0.15, 0.4), 0, (i - 2.5) * 0.35);
    leaf.position.set((i - 2.5) * 0.14, 0.04 + i * 0.012, 0);
    g.add(leaf);
  }
  return g;
}

export function pesoTexture() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 512;
  const x = cv.getContext('2d');
  const grd = x.createRadialGradient(200, 180, 40, 256, 256, 256);
  grd.addColorStop(0, '#ffe7a0');
  grd.addColorStop(0.6, '#f4b860');
  grd.addColorStop(1, '#d99620');
  x.fillStyle = grd;
  x.fillRect(0, 0, 512, 512);
  x.lineWidth = 22;
  x.strokeStyle = '#c98516';
  x.beginPath(); x.arc(256, 256, 210, 0, Math.PI * 2); x.stroke();
  x.font = '800 290px Arial, sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillStyle = 'rgba(255,240,200,.9)';
  x.fillText('₱', 262, 278);
  x.fillStyle = '#8a5a00';
  x.fillText('₱', 252, 268);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.center.set(0.5, 0.5);
  t.rotation = Math.PI / 2;
  return t;
}

export function makeCoin() {
  const face = physical('#ffffff', { map: pesoTexture(), metalness: 0.55, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.1 });
  const side = physical('#e3a03a', { metalness: 0.9, roughness: 0.3 });
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.09, 64), [side, face, face]);
  coin.rotation.x = Math.PI / 2;
  coin.castShadow = true;
  const g = new THREE.Group();
  g.add(coin);
  return g;
}

export function makeWholeTomato() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(deform(new THREE.SphereGeometry(0.32, 40, 28), 0.012, 4), physical('#e0442c', { roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 }));
  body.scale.set(1, 0.82, 1);
  body.castShadow = true;
  g.add(body);
  for (let i = 0; i < 5; i++) {
    const sepal = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.2, 6), physical('#2e7d32', { roughness: 0.5 }));
    sepal.position.set(Math.cos((i / 5) * Math.PI * 2) * 0.07, 0.26, Math.sin((i / 5) * Math.PI * 2) * 0.07);
    sepal.rotation.set(Math.sin((i / 5) * Math.PI * 2) * 1.3, 0, -Math.cos((i / 5) * Math.PI * 2) * 1.3);
    g.add(sepal);
  }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.1, 8), physical('#2e7d32'));
  stem.position.y = 0.3;
  g.add(stem);
  return g;
}

export function steamTexture() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const x = cv.getContext('2d');
  const grd = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,.9)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = grd;
  x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(cv);
}

