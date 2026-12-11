'use strict';
/* ============================================================
   Низкополигональные модели из базовых фигур
   ============================================================ */

const MATS = {};
function mat(color, opts) {
  const key = color + '|' + (opts ? JSON.stringify(opts) : '');
  if (!MATS[key]) MATS[key] = new THREE.MeshStandardMaterial(Object.assign({ color: color, flatShading: true, roughness: 0.92, metalness: 0 }, opts || {}));
  return MATS[key];
}
function mesh(geo, m, x, y, z) {
  const o = new THREE.Mesh(geo, typeof m === 'string' ? mat(m) : m);
  o.position.set(x || 0, y || 0, z || 0);
  o.castShadow = true; o.receiveShadow = true;
  return o;
}
function box(w, h, d, c, x, y, z) { return mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z); }
function cyl(rt, rb, h, c, seg, x, y, z) { return mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 8), c, x, y, z); }
function sph(r, c, x, y, z, ws, hs) { return mesh(new THREE.SphereGeometry(r, ws || 8, hs || 6), c, x, y, z); }
function cone(r, h, c, seg, x, y, z) { return mesh(new THREE.ConeGeometry(r, h, seg || 7), c, x, y, z); }
function ico(r, c, x, y, z, detail) { return mesh(new THREE.IcosahedronGeometry(r, detail || 0), c, x, y, z); }
function noShadow(o) { o.traverse(function (c) { c.castShadow = false; }); return o; }

// Общие «живые» материалы (меняются от времени суток / сезона)
const WIN_MAT = new THREE.MeshStandardMaterial({ color: 0x5a7d9c, emissive: 0xffc56b, emissiveIntensity: 0, roughness: 0.3, flatShading: true });
const LAMP_MAT = new THREE.MeshStandardMaterial({ color: 0xfff2c0, emissive: 0xffd27a, emissiveIntensity: 0 });
const FIRE_MAT = new THREE.MeshBasicMaterial({ color: 0xff8a2a });
const FIRE_MAT2 = new THREE.MeshBasicMaterial({ color: 0xffd04a });
const FOLIAGE_MAT = new THREE.MeshStandardMaterial({ color: 0x6f9a3a, flatShading: true, roughness: 0.95 });
const FOLIAGE_MAT2 = new THREE.MeshStandardMaterial({ color: 0x86a83f, flatShading: true, roughness: 0.95 });
const PINE_MAT = new THREE.MeshStandardMaterial({ color: 0x2f5d3a, flatShading: true, roughness: 0.95 });
const GROUND_MAT = new THREE.MeshStandardMaterial({ color: 0x7a8b4a, roughness: 1 });
const PATH_MAT = new THREE.MeshStandardMaterial({ color: 0xc9b68a, roughness: 1 });
const SIGN_MATS = [];

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}

function brickMaterial(base, mortar, rx, ry) {
  const t = canvasTex(128, 128, function (x) {
    x.fillStyle = mortar; x.fillRect(0, 0, 128, 128);
    const bh = 16, bw = 32;
    for (let r = 0; r < 8; r++) {
      const off = (r % 2) * bw / 2;
      for (let i = -1; i < 5; i++) {
        const v = 0.85 + Math.random() * 0.25;
        const c = new THREE.Color(base); c.multiplyScalar(v);
        x.fillStyle = '#' + c.getHexString();
        x.fillRect(i * bw + off + 1.5, r * bh + 1.5, bw - 3, bh - 3);
      }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx || 3, ry || 1.5);
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 });
}

function plankMaterial(base, rx, ry, vertical) {
  const t = canvasTex(128, 128, function (x) {
    const n = 8;
    for (let i = 0; i < n; i++) {
      const c = new THREE.Color(base); c.multiplyScalar(0.82 + Math.random() * 0.3);
      x.fillStyle = '#' + c.getHexString();
      if (vertical) x.fillRect(i * 16, 0, 16, 128); else x.fillRect(0, i * 16, 128, 16);
      x.fillStyle = 'rgba(0,0,0,0.35)';
      if (vertical) x.fillRect(i * 16, 0, 1.5, 128); else x.fillRect(0, i * 16, 128, 1.5);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx || 1, ry || 1);
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 });
}

function makeSign(text, w, h, bg, fg) {
  const W = 512, H = Math.max(64, Math.round(512 * h / w));
  const tex = canvasTex(W, H, function (x) {
    x.fillStyle = bg; x.fillRect(0, 0, W, H);
    x.strokeStyle = fg; x.lineWidth = 8; x.strokeRect(8, 8, W - 16, H - 16);
    x.fillStyle = fg;
    let size = Math.floor(H * 0.58);
    x.font = 'bold ' + size + 'px Arial';
    while (x.measureText(text).width > W * 0.86 && size > 10) { size -= 2; x.font = 'bold ' + size + 'px Arial'; }
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(text, W / 2, H / 2 + 3);
  });
  const m = new THREE.MeshBasicMaterial({ map: tex });
  SIGN_MATS.push(m);
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  return o;
}

/* ===================== Люди ===================== */
function makePerson(o) {
  const g = new THREE.Group();
  const body = new THREE.Group(); g.add(body);
  const hipY = 0.78, legLen = 0.74;
  function limb(w, len, color, end, endColor) {
    const p = new THREE.Group();
    p.add(box(w, len, w, color, 0, -len / 2, 0));
    if (end) p.add(box(end[0], end[1], end[2], endColor, 0, -len + end[1] / 2 - 0.02, end[2] / 2 - w / 2));
    return p;
  }
  const legL = limb(0.17, legLen, o.pants, [0.19, 0.09, 0.27], o.shoes); legL.position.set(-0.11, hipY, 0);
  const legR = limb(0.17, legLen, o.pants, [0.19, 0.09, 0.27], o.shoes); legR.position.set(0.11, hipY, 0);
  body.add(legL, legR);
  const torso = box(0.48, 0.62, 0.28, o.shirt, 0, hipY + 0.31, 0); body.add(torso);
  if (o.skirt) body.add(cyl(0.23, 0.37, 0.5, o.skirt, 8, 0, hipY - 0.12, 0));
  const shY = hipY + 0.58;
  const armL = limb(0.13, 0.6, o.sleeve || o.shirt); armL.add(sph(0.075, o.skin, 0, -0.62, 0)); armL.position.set(-0.31, shY, 0);
  const armR = limb(0.13, 0.6, o.sleeve || o.shirt); armR.add(sph(0.075, o.skin, 0, -0.62, 0)); armR.position.set(0.31, shY, 0);
  body.add(armL, armR);
  const head = new THREE.Group(); head.position.set(0, hipY + 0.64, 0); body.add(head);
  const hs = o.headSize || 0.2;
  head.add(box(0.1, 0.1, 0.1, o.skin, 0, 0.02, 0));
  head.add(sph(hs, o.skin, 0, hs + 0.04, 0, 10, 8));
  head.add(box(0.045, 0.055, 0.02, '#1e1a1a', -hs * 0.35, hs + 0.07, hs * 0.93));
  head.add(box(0.045, 0.055, 0.02, '#1e1a1a', hs * 0.35, hs + 0.07, hs * 0.93));
  const mouth = box(0.08, 0.022, 0.02, '#8a3b3b', 0, hs - 0.04, hs * 0.95); head.add(mouth);
  const cap = sph(hs * 1.08, o.hair, 0, hs + 0.13, -hs * 0.27, 10, 8); head.add(cap);
  if (o.hairStyle === 'long') {
    head.add(box(hs * 1.9, hs * 2.3, 0.14, o.hair, 0, hs - 0.1, -hs * 0.8));
  } else if (o.hairStyle === 'bun') {
    head.add(sph(hs * 0.5, o.hair, 0, hs * 1.9, -hs * 0.8));
  } else if (o.hairStyle === 'messy') {
    head.add(box(0.12, 0.08, 0.12, o.hair, 0.1, hs * 2.05, 0.02)); head.add(box(0.1, 0.08, 0.1, o.hair, -0.1, hs * 2.0, -0.05));
  }
  if (o.beard) head.add(box(hs * 1.5, hs * 0.55, 0.06, o.beard, 0, hs - 0.06, hs * 0.88));
  if (o.cheeks) {
    head.add(box(0.05, 0.03, 0.02, '#f08a8a', -hs * 0.55, hs - 0.0, hs * 0.85));
    head.add(box(0.05, 0.03, 0.02, '#f08a8a', hs * 0.55, hs - 0.0, hs * 0.85));
  }
  g.scale.setScalar(o.scale || 1);
  g.userData = { body: body, legL: legL, legR: legR, armL: armL, armR: armR, head: head, mouth: mouth, walkT: Math.random() * 6, pose: 'stand', hipY: hipY };
  return g;
}

function makeMom() {
  return makePerson({ skin: '#f1c7a5', hair: '#5a3a22', hairStyle: 'long', shirt: '#b5656b', sleeve: '#a85a60', pants: '#e0b898', skirt: '#5f5476', shoes: '#3a2e2a' });
}
function makeKid() {
  return makePerson({ skin: '#f6d2b5', hair: '#a8774a', hairStyle: 'messy', shirt: '#f2c94c', pants: '#5b8bd6', shoes: '#c0392b', headSize: 0.27, scale: 0.52, cheeks: true });
}
function makeHusband() {
  const p = makePerson({ skin: '#e2b08f', hair: '#2a2420', hairStyle: 'short', shirt: '#c9c2a8', sleeve: '#e2b08f', pants: '#3d3d4a', shoes: '#1d1d1d', beard: '#3a302a' });
  const bottle = new THREE.Group();
  bottle.add(cyl(0.06, 0.06, 0.22, '#2f6b3a', 8, 0, -0.1, 0));
  bottle.add(cyl(0.025, 0.05, 0.1, '#2f6b3a', 8, 0, 0.05, 0));
  bottle.position.set(0, -0.62, 0.05);
  p.userData.armR.add(bottle);
  return p;
}

// Анимация ходьбы/позы
function animPerson(p, moving, dt, rate) {
  const u = p.userData;
  if (u.pose === 'sit') {
    u.legL.rotation.x = u.legR.rotation.x = -1.45;
    u.body.position.y = 0;
  } else if (moving) {
    u.walkT += dt * (rate || 9);
    const a = Math.sin(u.walkT) * 0.55;
    u.legL.rotation.x = a; u.legR.rotation.x = -a;
    if (u.pose !== 'carry') { u.armL.rotation.x = -a * 0.7; u.armR.rotation.x = a * 0.7; }
    u.body.position.y = Math.abs(Math.sin(u.walkT)) * 0.035;
  } else {
    const k = Math.min(1, dt * 10);
    u.legL.rotation.x -= u.legL.rotation.x * k; u.legR.rotation.x -= u.legR.rotation.x * k;
    if (u.pose !== 'carry') { u.armL.rotation.x -= u.armL.rotation.x * k; u.armR.rotation.x -= u.armR.rotation.x * k; }
    u.body.position.y -= u.body.position.y * k;
  }
  if (u.pose === 'carry') {
    u.armL.rotation.x = -1.1; u.armR.rotation.x = -1.1;
    u.armL.rotation.z = -0.35; u.armR.rotation.z = 0.35;
  } else if (u.pose !== 'point') {
    u.armL.rotation.z = 0; u.armR.rotation.z = 0;
  }
}
function setPose(p, pose) {
  const u = p.userData; u.pose = pose;
  u.armL.rotation.set(0, 0, 0); u.armR.rotation.set(0, 0, 0);
  u.legL.rotation.set(0, 0, 0); u.legR.rotation.set(0, 0, 0);
  u.body.rotation.set(0, 0, 0);
}
function faceTo(obj, x, z, k) {
  const target = Math.atan2(x - obj.position.x, z - obj.position.z);
  let d = target - obj.rotation.y;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  obj.rotation.y += d * (k === undefined ? 1 : k);
}

/* ===================== Окружение ===================== */
function makeTree(kind) {
  const g = new THREE.Group();
  if (kind === 'pine') {
    g.add(cyl(0.12, 0.18, 1, '#5b3a22', 6, 0, 0.5, 0));
    g.add(mesh(new THREE.ConeGeometry(1.2, 1.7, 7), PINE_MAT, 0, 1.6, 0));
    g.add(mesh(new THREE.ConeGeometry(0.95, 1.4, 7), PINE_MAT, 0, 2.4, 0));
    g.add(mesh(new THREE.ConeGeometry(0.65, 1.1, 7), PINE_MAT, 0, 3.1, 0));
  } else {
    g.add(cyl(0.14, 0.22, 1.7, '#6b4a2e', 6, 0, 0.85, 0));
    g.add(mesh(new THREE.IcosahedronGeometry(1.15, 0), FOLIAGE_MAT, 0, 2.3, 0));
    g.add(mesh(new THREE.IcosahedronGeometry(0.85, 0), FOLIAGE_MAT2, 0.55, 2.8, 0.25));
    g.add(mesh(new THREE.IcosahedronGeometry(0.75, 0), FOLIAGE_MAT, -0.45, 2.7, -0.35));
  }
  g.rotation.y = Math.random() * 6;
  const s = 0.85 + Math.random() * 0.4; g.scale.set(s, s, s);
  return g;
}

function makeLamp() {
  const g = new THREE.Group();
  g.add(cyl(0.07, 0.1, 3.6, '#3b3f45', 6, 0, 1.8, 0));
  g.add(box(0.8, 0.08, 0.08, '#3b3f45', 0.35, 3.55, 0));
  g.add(box(0.42, 0.15, 0.3, '#2b2f35', 0.72, 3.5, 0));
  const b = box(0.32, 0.05, 0.22, LAMP_MAT, 0.72, 3.41, 0); b.castShadow = false; g.add(b);
  return g;
}

function makeBench() {
  const g = new THREE.Group();
  g.add(box(1.8, 0.08, 0.5, '#8b5a2b', 0, 0.48, 0));
  g.add(box(1.8, 0.4, 0.07, '#8b5a2b', 0, 0.75, -0.23));
  g.add(box(0.08, 0.48, 0.45, '#333', -0.75, 0.24, 0));
  g.add(box(0.08, 0.48, 0.45, '#333', 0.75, 0.24, 0));
  return g;
}

function makeCampfire() {
  const g = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    g.add(ico(0.17, '#7d7d7d', Math.cos(a) * 0.5, 0.1, Math.sin(a) * 0.5));
  }
  const l1 = cyl(0.07, 0.07, 0.8, '#5b3a22', 6, 0, 0.12, 0); l1.rotation.z = Math.PI / 2; l1.rotation.y = 0.6; g.add(l1);
  const l2 = cyl(0.07, 0.07, 0.8, '#5b3a22', 6, 0, 0.16, 0); l2.rotation.z = Math.PI / 2; l2.rotation.y = -0.6; g.add(l2);
  const f1 = mesh(new THREE.ConeGeometry(0.25, 0.6, 6), FIRE_MAT, 0, 0.42, 0); f1.castShadow = false;
  const f2 = mesh(new THREE.ConeGeometry(0.14, 0.4, 5), FIRE_MAT2, 0.05, 0.36, 0.03); f2.castShadow = false;
  g.add(f1, f2);
  g.userData.flames = [f1, f2];
  return g;
}

// Обычное здание города
function makeBuilding(o) {
  const g = new THREE.Group();
  const w = o.w, d = o.d, h = o.h;
  const wallM = o.wallMat || mat(o.wall);
  g.add(mesh(new THREE.BoxGeometry(w, h, d), wallM, 0, h / 2, 0));
  // крыша
  if (o.roof === 'gable') {
    const rh = o.roofH || 1.6;
    const shape = new THREE.Shape();
    shape.moveTo(-d / 2 - 0.3, 0); shape.lineTo(d / 2 + 0.3, 0); shape.lineTo(0, rh); shape.lineTo(-d / 2 - 0.3, 0);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: w + 0.4, bevelEnabled: false });
    const r = mesh(geo, o.roofColor || '#7a3b2e', -w / 2 - 0.2, h, 0);
    r.rotation.y = Math.PI / 2;
    g.add(r);
  } else {
    g.add(box(w + 0.3, 0.3, d + 0.3, o.roofColor || '#555', 0, h + 0.15, 0));
  }
  // дверь
  g.add(box(1.3, 2.1, 0.1, o.door || '#5a3d2b', o.doorX || 0, 1.05, d / 2 + 0.03));
  // окна
  const floors = Math.max(1, Math.floor(h / 3));
  for (let f = 0; f < floors; f++) {
    const y = f === 0 ? 1.7 : 1.7 + f * 3;
    for (let i = 0; i < (o.winCount || 2); i++) {
      const n = o.winCount || 2;
      const x = -w / 2 + (i + 0.5) * w / n;
      if (f === 0 && Math.abs(x - (o.doorX || 0)) < 1.3) continue;
      const wm = mesh(new THREE.BoxGeometry(1.3, 1.1, 0.08), WIN_MAT, x, y, d / 2 + 0.03); wm.castShadow = false;
      g.add(wm);
      g.add(box(1.45, 0.1, 0.16, '#eee', x, y - 0.6, d / 2 + 0.06));
    }
    // боковые окна
    for (let s = -1; s <= 1; s += 2) {
      const wm = mesh(new THREE.BoxGeometry(0.08, 1.1, 1.3), WIN_MAT, s * (w / 2 + 0.03), y, 0); wm.castShadow = false;
      g.add(wm);
    }
  }
  if (o.awning) {
    const aw = box(w * 0.8, 0.1, 1.3, o.awning, 0, 2.75, d / 2 + 0.6); aw.rotation.x = 0.25; g.add(aw);
  }
  if (o.sign) {
    const s = makeSign(o.sign, Math.min(w * 0.85, 7), 0.9, o.signBg || '#fff', o.signFg || '#333');
    s.position.set(0, o.signY || Math.min(h - 0.6, 3.4), d / 2 + 0.07);
    g.add(s);
  }
  return g;
}

/* ===================== Дом игрока по этапам ===================== */
const HOUSE_DIMS = [
  { w: 0, d: 0 }, { w: 3, d: 3.4 }, { w: 3, d: 3.8 }, { w: 5, d: 4 }, { w: 6, d: 5 }, { w: 7, d: 5.5 }, { w: 9, d: 7 }
];

function tagN(o, n) { o.userData.wallN = n; return o; }

function buildShalash() {
  const g = new THREE.Group();
  const H = 1.8, half = 1.35;
  const ang = Math.atan2(half, H), len = Math.sqrt(half * half + H * H) + 0.3;
  const ridge = cyl(0.07, 0.07, 3.6, '#5b3a22', 6, 0, H, -0.1); ridge.rotation.x = Math.PI / 2; g.add(ridge);
  for (let z = -1.6; z <= 1.45; z += 0.3) {
    for (let s = -1; s <= 1; s += 2) {
      const b = cyl(0.045, 0.06, len, Math.random() < 0.5 ? '#6b4a2b' : '#7a5631', 5, s * half / 2, H / 2, z + (Math.random() - 0.5) * 0.08);
      b.rotation.z = s * ang + (Math.random() - 0.5) * 0.06;
      g.add(b);
    }
  }
  // листья/лапник поверх
  const leafCols = ['#5d7a2e', '#6e8a35', '#7a6a30', '#4f6b2a'];
  for (let i = 0; i < 18; i++) {
    const s = i % 2 ? 1 : -1;
    const t = Math.random();
    const l = ico(0.35 + Math.random() * 0.2, leafCols[i % 4], s * half * (1 - t) * 0.95, H * t + 0.15, -1.5 + Math.random() * 2.8);
    l.scale.y = 0.45; l.rotation.z = s * ang;
    tagN(l, 'roof');
    g.add(l);
  }
  // задняя стенка
  for (let x = -1.0; x <= 1.0; x += 0.25) {
    const hgt = H * (1 - Math.abs(x) / half) + 0.1;
    g.add(cyl(0.04, 0.05, hgt, '#6b4a2b', 5, x, hgt / 2, -1.65));
  }
  // подстилка из листьев внутри
  g.add(box(2.0, 0.05, 2.8, '#7a6a3a', 0, 0.03, -0.1));
  return g;
}

function buildTent() {
  const g = new THREE.Group();
  const r = 1.65;
  const tarp = new THREE.MeshStandardMaterial({ color: 0x3a6ea5, flatShading: true, roughness: 0.8, side: THREE.DoubleSide });
  const t = mesh(new THREE.CylinderGeometry(r, r, 3.8, 3, 1, true), tarp, 0, r * 0.5, 0);
  t.rotation.x = -Math.PI / 2; t.rotation.y = 0;
  // повернуть так, чтобы ребро было сверху
  t.rotation.set(-Math.PI / 2, 0, 0);
  tagN(t, 'roof');
  g.add(t);
  // задняя стенка-треугольник
  const sh = new THREE.Shape();
  const half = r * Math.sin(Math.PI / 3);
  sh.moveTo(-half, 0); sh.lineTo(half, 0); sh.lineTo(0, r * 1.5); sh.lineTo(-half, 0);
  const back = mesh(new THREE.ShapeGeometry(sh), tarp, 0, 0, -1.9);
  tagN(back, [0, -1]);
  g.add(back);
  // полог у входа (полуоткрыт)
  const sh2 = new THREE.Shape();
  sh2.moveTo(0, 0); sh2.lineTo(half, 0); sh2.lineTo(0, r * 1.5); sh2.lineTo(0, 0);
  const flap = mesh(new THREE.ShapeGeometry(sh2), new THREE.MeshStandardMaterial({ color: 0x2f5a88, side: THREE.DoubleSide, flatShading: true }), 0, 0, 1.9);
  flap.rotation.y = -0.5;
  tagN(flap, [0, 1]);
  g.add(flap);
  // стойки и колышки
  g.add(cyl(0.04, 0.04, r * 1.5 + 0.2, '#888', 5, 0, (r * 1.5 + 0.2) / 2, 1.95));
  g.add(cyl(0.04, 0.04, r * 1.5 + 0.2, '#888', 5, 0, (r * 1.5 + 0.2) / 2, -1.95));
  for (let s = -1; s <= 1; s += 2) {
    const rope = box(0.02, 0.02, 1.4, '#ddd', 0, r * 1.5 - 0.3, s * 2.5); rope.rotation.x = s * 0.9; g.add(rope);
    g.add(box(0.06, 0.3, 0.06, '#5b3a22', 0, 0.1, s * 3.0));
  }
  // пол — поддон
  g.add(box(2.6, 0.08, 3.6, '#a08a60', 0, 0.04, 0));
  return g;
}

function buildHouseModel(stage) {
  let g;
  if (stage === 1) g = buildShalash();
  else if (stage === 2) g = buildTent();
  else if (stage >= 3 && typeof buildHouseStage === 'function') g = buildHouseStage(stage);
  else g = new THREE.Group();
  return g;
}

/* ===================== Мебель ===================== */
const FURNITURE_SLOTS = {
  1: { bedding: [0, -0.3, 0], toys: [1.7, 1.9, 0] },
  2: { bedding: [0, -0.4, 0], toys: [1.9, 2.2, 0] },
};

function buildFurniture(id) {
  const g = new THREE.Group();
  switch (id) {
    case 'bedding':
      g.add(box(1.3, 0.12, 1.9, '#7a6a55', 0, 0.08, 0));
      g.add(box(0.55, 0.1, 0.32, '#e8e0d0', 0, 0.18, -0.7));
      g.add(box(1.2, 0.06, 1.1, '#9a4f4f', 0, 0.17, 0.3));
      break;
    case 'toys': {
      g.add(sph(0.15, '#e74c3c', 0.3, 0.15, 0.2, 10, 8));
      g.add(box(0.18, 0.18, 0.18, '#3498db', -0.2, 0.09, 0));
      g.add(box(0.18, 0.18, 0.18, '#f1c40f', -0.05, 0.09, -0.25));
      g.add(box(0.15, 0.15, 0.15, '#2ecc71', -0.12, 0.25, -0.1));
      // мишка
      const b = new THREE.Group();
      b.add(sph(0.14, '#a0703f', 0, 0.14, 0)); b.add(sph(0.1, '#a0703f', 0, 0.33, 0));
      b.add(sph(0.04, '#a0703f', -0.07, 0.42, 0)); b.add(sph(0.04, '#a0703f', 0.07, 0.42, 0));
      b.position.set(0.15, 0, -0.35); g.add(b);
      break;
    }
    default:
      if (typeof buildFurnitureMore === 'function') return buildFurnitureMore(id);
  }
  return g;
}
