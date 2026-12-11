'use strict';
/* ============================================================
   Низкополигональные модели из базовых фигур
   ============================================================ */

const MATS = {};
function mat(color, opts) {
  const key = color + '|' + (opts ? JSON.stringify(opts) : '');
  if (!MATS[key]) MATS[key] = new THREE.MeshStandardMaterial(Object.assign({ color: color, flatShading: true, roughness: 0.9, metalness: 0 }, opts || {}));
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
function rnd(a, b) { return a + Math.random() * (b - a); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// Общие «живые» материалы (меняются от времени суток / сезона)
const WIN_MAT = new THREE.MeshStandardMaterial({ color: 0x5a7d9c, emissive: 0xffc56b, emissiveIntensity: 0, roughness: 0.25, metalness: 0.1, flatShading: true });
const LAMP_MAT = new THREE.MeshStandardMaterial({ color: 0xfff2c0, emissive: 0xffd27a, emissiveIntensity: 0 });
const HEADLIGHT_MAT = new THREE.MeshStandardMaterial({ color: 0xfffbe6, emissive: 0xfff3c4, emissiveIntensity: 0.2 });
const TAIL_MAT = new THREE.MeshStandardMaterial({ color: 0xb71c1c, emissive: 0xff2a2a, emissiveIntensity: 0.2 });
const FIRE_MAT = new THREE.MeshBasicMaterial({ color: 0xff8a2a });
const FIRE_MAT2 = new THREE.MeshBasicMaterial({ color: 0xffd04a });
const FOLIAGE_MAT = new THREE.MeshStandardMaterial({ color: 0x6f9a3a, flatShading: true, roughness: 0.95 });
const FOLIAGE_MAT2 = new THREE.MeshStandardMaterial({ color: 0x86a83f, flatShading: true, roughness: 0.95 });
const BUSH_MAT = new THREE.MeshStandardMaterial({ color: 0x4f7d32, flatShading: true, roughness: 0.95 });
const PINE_MAT = new THREE.MeshStandardMaterial({ color: 0x2f5d3a, flatShading: true, roughness: 0.95 });
const GROUND_MAT = new THREE.MeshStandardMaterial({ color: 0x7a8b4a, roughness: 1 });
const GRASS_MAT = new THREE.MeshStandardMaterial({ color: 0x6f9b4a, roughness: 1 });
const PATH_MAT = new THREE.MeshStandardMaterial({ color: 0xc9b68a, roughness: 1 });
const SIGN_MATS = [];

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}

const GLOW_TEX = canvasTex(64, 64, function (x) {
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(0.25, 'rgba(255,214,140,0.55)'); g.addColorStop(1, 'rgba(255,200,120,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
});
function makeGlow(size, color) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW_TEX, color: color || 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  s.scale.set(size, size, 1);
  return s;
}

function brickMaterial(base, mortar, rx, ry) {
  const t = canvasTex(128, 128, function (x) {
    x.fillStyle = mortar; x.fillRect(0, 0, 128, 128);
    const bh = 16, bw = 32;
    for (let r = 0; r < 8; r++) {
      const off = (r % 2) * bw / 2;
      for (let i = -1; i < 5; i++) {
        const c = new THREE.Color(base); c.multiplyScalar(0.85 + Math.random() * 0.25);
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
    for (let i = 0; i < 8; i++) {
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

function tileMaterial(a, b, rx, ry) {
  const t = canvasTex(64, 64, function (x) {
    x.fillStyle = a; x.fillRect(0, 0, 64, 64);
    x.fillStyle = b; x.fillRect(0, 0, 32, 32); x.fillRect(32, 32, 32, 32);
    x.strokeStyle = 'rgba(0,0,0,0.12)'; x.strokeRect(0, 0, 64, 64); x.strokeRect(0, 0, 32, 32); x.strokeRect(32, 32, 32, 32);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx || 4, ry || 4);
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 });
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

/* ---------- Небо: градиент, звёзды, солнце и луна ---------- */
function makeSky() {
  const g = new THREE.Group();
  const m = new THREE.ShaderMaterial({
    uniforms: { top: { value: new THREE.Color(0x4a8fd8) }, horizon: { value: new THREE.Color(0xbfe3ff) }, bottom: { value: new THREE.Color(0x6a7a5a) } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 horizon; uniform vec3 bottom; varying vec3 vP; void main(){ float h = vP.y; vec3 c = h > 0.0 ? mix(horizon, top, pow(min(1.0, h * 1.8), 0.6)) : mix(horizon, bottom, min(1.0, -h * 5.0)); gl_FragColor = vec4(c, 1.0); }',
    side: THREE.BackSide, depthWrite: false, fog: false
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(330, 32, 16), m);
  dome.frustumCulled = false; dome.renderOrder = -10;
  g.add(dome);
  const n = 700, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, y = 0.15 + Math.random() * 0.85, r = Math.sqrt(1 - y * y);
    pos[i * 3] = Math.cos(a) * r * 300; pos[i * 3 + 1] = y * 300; pos[i * 3 + 2] = Math.sin(a) * r * 300;
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
  stars.frustumCulled = false; g.add(stars);
  const sun = new THREE.Mesh(new THREE.SphereGeometry(9, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff1c4, fog: false }));
  const sunGlow = makeGlow(70, 0xffd28a); sunGlow.material.fog = false; sun.add(sunGlow);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(6, 16, 12), new THREE.MeshBasicMaterial({ color: 0xe8eefc, fog: false }));
  const moonGlow = makeGlow(40, 0x9fb8ff); moonGlow.material.fog = false; moon.add(moonGlow);
  g.add(sun, moon);
  g.userData = { dome: dome, stars: stars, sun: sun, moon: moon, sunGlow: sunGlow, moonGlow: moonGlow };
  return g;
}

/* ---------- Объединение статичной геометрии (меньше нагрузка на видеокарту) ---------- */
function mergeStatic(root) {
  root.updateMatrixWorld(true);
  const buckets = new Map(), remove = [];
  root.traverse(function (o) {
    if (!o.isMesh || o.userData.keep || Array.isArray(o.material)) return;
    let p = o.parent, skip = false;
    while (p && p !== root) { if (p.userData.keep) { skip = true; break; } p = p.parent; }
    if (skip) return;
    const key = o.material.uuid + (o.castShadow ? 's' : 'n');
    let b = buckets.get(key);
    if (!b) { b = { mat: o.material, cast: o.castShadow, geos: [] }; buckets.set(key, b); }
    const geo = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone());
    geo.applyMatrix4(o.matrixWorld);
    if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
    b.geos.push(geo);
    remove.push(o);
  });
  for (const o of remove) o.parent.remove(o);
  buckets.forEach(function (b) {
    let n = 0; for (const g of b.geos) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    let k = 0;
    for (const g of b.geos) {
      pos.set(g.attributes.position.array, k * 3);
      nor.set(g.attributes.normal.array, k * 3);
      uv.set(g.attributes.uv.array, k * 2);
      k += g.attributes.position.count;
      g.dispose();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.computeBoundingSphere();
    const m = new THREE.Mesh(geo, b.mat);
    m.castShadow = b.cast; m.receiveShadow = true;
    m.matrixAutoUpdate = false;
    root.add(m);
  });
}

/* ===================== Люди ===================== */
function makePerson(o) {
  const g = new THREE.Group();
  const body = new THREE.Group(); g.add(body);
  const hipY = 0.78, legLen = 0.74;
  const sleeve = o.sleeve || o.shirt;
  function leg() {
    const p = new THREE.Group();
    p.add(cyl(0.09, 0.07, legLen - 0.06, o.pants, 8, 0, -(legLen - 0.06) / 2, 0));
    const shoe = box(0.16, 0.1, 0.27, o.shoes, 0, -legLen + 0.05, 0.05);
    p.add(shoe);
    return p;
  }
  function arm() {
    const p = new THREE.Group();
    p.add(sph(0.085, sleeve, 0, 0, 0, 8, 6));
    p.add(cyl(0.068, 0.055, 0.56, sleeve, 8, 0, -0.29, 0));
    p.add(sph(0.068, o.skin, 0, -0.6, 0, 8, 6));
    return p;
  }
  const legL = leg(); legL.position.set(-0.11, hipY, 0);
  const legR = leg(); legR.position.set(0.11, hipY, 0);
  body.add(legL, legR);
  const hips = cyl(0.25, 0.23, 0.18, o.pants, 10, 0, hipY + 0.02, 0); hips.scale.z = 0.7; body.add(hips);
  const torso = cyl(0.21, 0.25, 0.6, o.shirt, 10, 0, hipY + 0.33, 0); torso.scale.z = 0.68; body.add(torso);
  if (o.skirt) { const sk = cyl(0.25, 0.4, 0.5, o.skirt, 10, 0, hipY - 0.1, 0); sk.scale.z = 0.8; body.add(sk); }
  if (o.belt) body.add(box(0.5, 0.06, 0.36, o.belt, 0, hipY + 0.08, 0));
  const shY = hipY + 0.56;
  const armL = arm(); armL.position.set(-0.3, shY, 0);
  const armR = arm(); armR.position.set(0.3, shY, 0);
  body.add(armL, armR);
  if (o.bag) { const bag = box(0.1, 0.32, 0.3, o.bag, -0.08, -0.55, 0); armL.add(bag); }
  const head = new THREE.Group(); head.position.set(0, hipY + 0.64, 0); body.add(head);
  const hs = o.headSize || 0.2;
  head.add(cyl(0.06, 0.07, 0.14, o.skin, 8, 0, 0.02, 0));
  head.add(sph(hs, o.skin, 0, hs + 0.05, 0, 14, 10));
  const eyeL = sph(hs * 0.13, '#1e1a1a', -hs * 0.36, hs + 0.08, hs * 0.88, 6, 4);
  const eyeR = sph(hs * 0.13, '#1e1a1a', hs * 0.36, hs + 0.08, hs * 0.88, 6, 4);
  head.add(eyeL, eyeR);
  const skinDark = new THREE.Color(o.skin).multiplyScalar(0.9).getStyle();
  head.add(box(hs * 0.18, hs * 0.22, hs * 0.2, skinDark, 0, hs + 0.02, hs * 0.97));
  const mouth = box(hs * 0.38, hs * 0.08, 0.02, '#a0474a', 0, hs - 0.05, hs * 0.92); head.add(mouth);
  const cap = sph(hs * 1.08, o.hair, 0, hs + 0.13, -hs * 0.25, 14, 10); head.add(cap);
  if (o.hairStyle === 'long') {
    const back = cyl(hs * 0.95, hs * 1.05, hs * 2.3, o.hair, 10, 0, hs - 0.12, -hs * 0.42); back.scale.z = 0.55; head.add(back);
  } else if (o.hairStyle === 'bun') {
    head.add(sph(hs * 0.48, o.hair, 0, hs * 1.95, -hs * 0.75, 10, 8));
  } else if (o.hairStyle === 'pony') {
    const pt = cyl(hs * 0.25, hs * 0.12, hs * 1.6, o.hair, 8, 0, hs * 0.9, -hs * 1.15); pt.rotation.x = 0.3; head.add(pt);
  } else if (o.hairStyle === 'messy') {
    head.add(box(0.12, 0.08, 0.12, o.hair, 0.1, hs * 2.05, 0.02)); head.add(box(0.1, 0.08, 0.1, o.hair, -0.1, hs * 2.0, -0.05));
  } else if (o.hairStyle === 'cap') {
    head.add(cyl(hs * 1.1, hs * 1.12, hs * 0.5, o.hat || '#2c3e50', 12, 0, hs * 1.75, 0));
    head.add(box(hs * 1.4, 0.03, hs * 0.9, o.hat || '#2c3e50', 0, hs * 1.55, hs * 0.85));
  }
  if (o.beard) head.add(box(hs * 1.5, hs * 0.55, 0.06, o.beard, 0, hs - 0.06, hs * 0.86));
  if (o.cheeks) {
    head.add(sph(hs * 0.15, '#f4a0a0', -hs * 0.6, hs, hs * 0.75, 6, 4));
    head.add(sph(hs * 0.15, '#f4a0a0', hs * 0.6, hs, hs * 0.75, 6, 4));
  }
  g.scale.setScalar(o.scale || 1);
  g.userData = { body: body, legL: legL, legR: legR, armL: armL, armR: armR, head: head, mouth: mouth, eyes: [eyeL, eyeR], walkT: Math.random() * 6, pose: 'stand', hipY: hipY, baseScale: o.scale || 1 };
  return g;
}

function makeMom() {
  return makePerson({ skin: '#f1c7a5', hair: '#5a3a22', hairStyle: 'long', shirt: '#c0646c', sleeve: '#b25a62', pants: '#e0b898', skirt: '#5f5476', shoes: '#3a2e2a', belt: '#4a3a5a' });
}
// Ребёнок по возрасту: 0 — малыш, 1 — садик, 2 — школа, 3 — подросток
function makeKid(age) {
  age = age || 0;
  if (age === 1) return makePerson({ skin: '#f6d2b5', hair: '#a8774a', hairStyle: 'messy', shirt: '#ef6c8a', pants: '#3f6fb0', shoes: '#c0392b', headSize: 0.255, scale: 0.62, cheeks: true });
  if (age === 2) return makePerson({ skin: '#f6d2b5', hair: '#9a6a3e', hairStyle: 'short', shirt: '#4a90d9', pants: '#37474f', shoes: '#4e342e', headSize: 0.235, scale: 0.74, cheeks: true, bag: '#e65100' });
  if (age === 3) return makePerson({ skin: '#f1c9aa', hair: '#8a5a32', hairStyle: 'messy', shirt: '#2e7d32', sleeve: '#1b5e20', pants: '#263238', shoes: '#eeeeee', headSize: 0.215, scale: 0.9 });
  return makePerson({ skin: '#f6d2b5', hair: '#a8774a', hairStyle: 'messy', shirt: '#f2c94c', pants: '#5b8bd6', shoes: '#c0392b', headSize: 0.27, scale: 0.52, cheeks: true });
}
// Злодей: тёмная толстовка с капюшоном
function makeVillain() {
  const p = makePerson({ skin: pick(['#e2b08f', '#c98e6b', '#f1c7a5']), hair: '#1a1a1a', hairStyle: 'cap', hat: '#1c1c1c', shirt: pick(['#262626', '#2b2d33', '#3a2f2f']), pants: '#1f2228', shoes: '#111', scale: rnd(1.0, 1.08) });
  const hood = sph(0.27, '#262626', 0, 0.3, -0.08, 10, 8); hood.scale.set(1, 0.9, 1.05); p.userData.head.add(hood);
  return p;
}
// Значок-смайлик над головой (спрайт)
const EMOJI_MATS = {};
function emojiMat(e) {
  if (EMOJI_MATS[e]) return EMOJI_MATS[e];
  const tex = canvasTex(96, 96, function (x) {
    x.beginPath(); x.arc(48, 48, 44, 0, 7); x.fillStyle = 'rgba(255,255,255,0.85)'; x.fill();
    x.font = '60px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, 48, 54);
  });
  return (EMOJI_MATS[e] = new THREE.SpriteMaterial({ map: tex, depthWrite: false, transparent: true }));
}
function addMoodSprite(p, e, size) {
  const s = new THREE.Sprite(emojiMat(e));
  const sc = p.userData.baseScale || 1;
  const sz = (size || 0.55) / sc;
  s.scale.set(sz, sz, sz);
  s.position.set(0, 2.05 + 0.32 / sc, 0);
  s.renderOrder = 5;
  p.add(s); p.userData.mood = s; p.userData.moodE = e;
  return s;
}
function setMood(p, e) { const s = p.userData.mood; if (!s || p.userData.moodE === e) return; s.material = emojiMat(e); p.userData.moodE = e; }
// Будка с телефоном полиции
function makePhoneBooth() {
  const g = new THREE.Group();
  g.add(box(1.2, 0.1, 1.2, '#9e9e9e', 0, 0.05, 0));
  g.add(box(1.1, 2.3, 0.08, '#1e3a8a', 0, 1.2, -0.5));
  g.add(box(0.08, 2.3, 1.0, '#1e3a8a', -0.52, 1.2, 0)); g.add(box(0.08, 2.3, 1.0, '#1e3a8a', 0.52, 1.2, 0));
  g.add(box(1.2, 0.18, 1.2, '#1e3a8a', 0, 2.42, 0));
  g.add(box(0.36, 0.5, 0.14, '#37474f', 0, 1.35, -0.42));
  const lamp = mesh(new THREE.BoxGeometry(0.3, 0.16, 0.3), new THREE.MeshBasicMaterial({ color: 0x4fa3ff }), 0, 2.6, 0); lamp.castShadow = false; g.add(lamp);
  const s = makeSign('☎ ПОЛИЦИЯ 102', 1.1, 0.3, '#ffffff', '#1e3a8a'); s.position.set(0, 2.15, 0.53); g.add(s);
  return g;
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
const NPC_SKIN = ['#f1c7a5', '#e2b08f', '#c98e6b', '#8d5a3b', '#f6d2b5'];
const NPC_HAIR = ['#2a2420', '#5a3a22', '#a8774a', '#d9b26a', '#7a7a7a', '#1a1a1a', '#8b3a1a'];
const NPC_CLOTH = ['#3f6fb0', '#2e7d32', '#c0392b', '#8e44ad', '#f39c12', '#16a085', '#34495e', '#d35400', '#7f8c8d', '#e67e22', '#2c3e50', '#b03a5b'];
function makeNPC() {
  const woman = Math.random() < 0.5, child = Math.random() < 0.12;
  const o = {
    skin: pick(NPC_SKIN), hair: pick(NPC_HAIR), shirt: pick(NPC_CLOTH), pants: pick(['#2c3e50', '#34495e', '#5d4037', '#1f3a5f', '#6d6d6d']),
    shoes: pick(['#222', '#4e342e', '#fff', '#7b241c']),
    hairStyle: woman ? pick(['long', 'bun', 'pony']) : pick(['short', 'cap', 'messy']), hat: pick(NPC_CLOTH)
  };
  if (woman && Math.random() < 0.5) o.skirt = pick(NPC_CLOTH);
  if (Math.random() < 0.35) o.bag = pick(['#6d4c41', '#c0392b', '#2c3e50']);
  if (!woman && Math.random() < 0.2) o.beard = o.hair;
  if (child) { o.scale = 0.6; o.headSize = 0.25; o.cheeks = true; }
  else o.scale = rnd(0.94, 1.05);
  return makePerson(o);
}

// Анимация ходьбы/позы
function animPerson(p, moving, dt, rate) {
  const u = p.userData;
  if (u.pose === 'sit' || u.pose === 'ride') {
    u.legL.rotation.x = u.legR.rotation.x = -1.45;
    u.body.position.y = 0; u.body.rotation.y = 0;
    if (u.pose === 'ride') { u.armL.rotation.x = u.armR.rotation.x = -1.0; }
  } else if (u.pose === 'stand_ride') {
    u.legL.rotation.x = u.legR.rotation.x = 0; u.armL.rotation.x = u.armR.rotation.x = -0.9;
  } else if (moving) {
    u.walkT += dt * (rate || 9);
    const a = Math.sin(u.walkT) * 0.55;
    u.legL.rotation.x = a; u.legR.rotation.x = -a;
    if (u.pose !== 'carry') { u.armL.rotation.x = -a * 0.75; u.armR.rotation.x = a * 0.75; }
    u.body.position.y = Math.abs(Math.sin(u.walkT)) * 0.04;
    u.body.rotation.y = Math.sin(u.walkT) * 0.06;
    u.head.rotation.x = Math.sin(u.walkT * 2) * 0.03;
  } else {
    const k = Math.min(1, dt * 10);
    u.legL.rotation.x -= u.legL.rotation.x * k; u.legR.rotation.x -= u.legR.rotation.x * k;
    if (u.pose !== 'carry') { u.armL.rotation.x -= u.armL.rotation.x * k; u.armR.rotation.x -= u.armR.rotation.x * k; }
    u.body.position.y -= u.body.position.y * k; u.body.rotation.y -= u.body.rotation.y * k;
    // дыхание
    u.breath = (u.breath || 0) + dt * 2;
    u.head.rotation.x = Math.sin(u.breath) * 0.02;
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
  u.body.rotation.set(0, 0, 0); u.body.position.y = 0;
}
function faceTo(obj, x, z, k) {
  const target = Math.atan2(x - obj.position.x, z - obj.position.z);
  let d = target - obj.rotation.y;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  obj.rotation.y += d * (k === undefined ? 1 : k);
}

/* ===================== Транспорт ===================== */
// Машина: длина вдоль оси X (перед смотрит в +X)
function makeCar(color, style) {
  const g = new THREE.Group();
  style = style || 'sedan';
  const L = style === 'old' ? 3.8 : 4.2, W = 1.8;
  const glass = mat('#2b3a4a', { roughness: 0.2, metalness: 0.3 });
  const body = mat(color, { roughness: style === 'old' ? 0.9 : 0.45, metalness: style === 'old' ? 0 : 0.25 });
  g.add(mesh(new THREE.BoxGeometry(L, 0.62, W), body, 0, 0.62, 0));
  if (style === 'old') {
    g.add(mesh(new THREE.BoxGeometry(2.0, 0.62, W - 0.12), body, -0.25, 1.24, 0));
    g.add(mesh(new THREE.BoxGeometry(2.05, 0.44, W - 0.08), glass, -0.25, 1.22, 0));
  } else if (style === 'sport') {
    const cab = mesh(new THREE.BoxGeometry(2.0, 0.5, W - 0.2), body, -0.3, 1.15, 0); g.add(cab);
    g.add(mesh(new THREE.BoxGeometry(2.05, 0.36, W - 0.16), glass, -0.3, 1.14, 0));
    g.add(box(0.3, 0.06, W, '#222', -L / 2 + 0.2, 1.05, 0));
  } else {
    g.add(mesh(new THREE.BoxGeometry(2.3, 0.6, W - 0.14), body, -0.2, 1.22, 0));
    g.add(mesh(new THREE.BoxGeometry(2.35, 0.42, W - 0.1), glass, -0.2, 1.2, 0));
    if (style === 'taxi') { g.add(box(0.6, 0.22, 0.35, '#fdd835', -0.2, 1.62, 0)); g.add(box(L + 0.02, 0.12, W + 0.02, '#222', 0, 0.7, 0)); }
  }
  g.add(box(L + 0.06, 0.16, W + 0.04, '#333', 0, 0.36, 0));
  const wheels = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const w = cyl(0.36, 0.36, 0.3, '#1d1d1d', 12, sx * (L / 2 - 0.75), 0.36, sz * (W / 2 - 0.05));
    w.rotation.x = Math.PI / 2; g.add(w); wheels.push(w);
    const hub = cyl(0.18, 0.18, 0.32, '#bdbdbd', 8, sx * (L / 2 - 0.75), 0.36, sz * (W / 2 - 0.05)); hub.rotation.x = Math.PI / 2; g.add(hub);
  }
  for (const sz of [-1, 1]) {
    const h = mesh(new THREE.BoxGeometry(0.08, 0.16, 0.36), HEADLIGHT_MAT, L / 2 + 0.01, 0.72, sz * 0.6); h.castShadow = false; g.add(h);
    const t = mesh(new THREE.BoxGeometry(0.08, 0.14, 0.3), TAIL_MAT, -L / 2 - 0.01, 0.72, sz * 0.62); t.castShadow = false; g.add(t);
  }
  g.userData = { wheels: wheels, half: L / 2 };
  return g;
}

function makeBus() {
  const g = new THREE.Group();
  const L = 10, W = 2.4;
  g.add(box(L, 2.1, W, '#f39c12', 0, 1.55, 0));
  g.add(box(L + 0.05, 0.35, W + 0.05, '#e67e22', 0, 0.62, 0));
  g.add(box(L + 0.04, 0.12, W + 0.04, '#fff', 0, 2.65, 0));
  const glass = mat('#2b3a4a', { roughness: 0.2 });
  g.add(mesh(new THREE.BoxGeometry(L - 1.2, 0.9, W + 0.04), glass, -0.4, 1.95, 0));
  g.add(mesh(new THREE.BoxGeometry(0.06, 1.1, W - 0.3), glass, L / 2 + 0.01, 1.9, 0));
  for (let i = -3; i <= 3; i++) g.add(box(0.12, 0.92, W + 0.06, '#f39c12', i * 1.25 - 0.4, 1.95, 0));
  g.add(box(0.06, 1.7, 0.9, '#5d4037', 2.6, 1.3, W / 2 + 0.01));
  const wheels = [];
  for (const sx of [-3.2, 3.2]) for (const sz of [-1, 1]) {
    const w = cyl(0.5, 0.5, 0.35, '#1d1d1d', 12, sx, 0.5, sz * (W / 2 - 0.1)); w.rotation.x = Math.PI / 2; g.add(w); wheels.push(w);
  }
  for (const sz of [-1, 1]) {
    const h = mesh(new THREE.BoxGeometry(0.08, 0.2, 0.4), HEADLIGHT_MAT, L / 2 + 0.01, 0.85, sz * 0.8); h.castShadow = false; g.add(h);
    const t = mesh(new THREE.BoxGeometry(0.08, 0.2, 0.3), TAIL_MAT, -L / 2 - 0.01, 0.85, sz * 0.85); t.castShadow = false; g.add(t);
  }
  const s = makeSign('АВТОБУС', 2.6, 0.45, '#263238', '#ffeb3b'); s.position.set(L / 2 + 0.03, 2.35, 0); s.rotation.y = Math.PI / 2; g.add(s);
  g.userData = { wheels: wheels, half: L / 2 };
  return g;
}

// Личный транспорт мамы (перед смотрит в +Z, как персонаж)
function makeVehicle(id) {
  const g = new THREE.Group();
  if (id === 'scooter') {
    g.add(box(0.26, 0.07, 0.95, '#43a047', 0, 0.14, 0));
    const w1 = cyl(0.1, 0.1, 0.06, '#222', 10, 0, 0.1, 0.45); w1.rotation.z = Math.PI / 2; g.add(w1);
    const w2 = cyl(0.1, 0.1, 0.06, '#222', 10, 0, 0.1, -0.42); w2.rotation.z = Math.PI / 2; g.add(w2);
    const st = cyl(0.03, 0.03, 1.0, '#9e9e9e', 6, 0, 0.62, 0.45); st.rotation.x = -0.12; g.add(st);
    const hb = cyl(0.025, 0.025, 0.5, '#222', 6, 0, 1.1, 0.5); hb.rotation.z = Math.PI / 2; g.add(hb);
    g.userData = { pose: 'stand_ride', momY: 0.18, kid: [0, 0.18, -0.25], speed: 6.5 };
  } else if (id === 'bike') {
    for (const z of [-0.5, 0.5]) { const w = mesh(new THREE.TorusGeometry(0.32, 0.04, 6, 14), '#222', 0, 0.34, z); w.rotation.y = Math.PI / 2; g.add(w); }
    const f1 = box(0.05, 0.05, 0.85, '#1e88e5', 0, 0.55, 0); f1.rotation.x = 0.25; g.add(f1);
    g.add(box(0.05, 0.5, 0.05, '#1e88e5', 0, 0.55, -0.1));
    g.add(box(0.16, 0.06, 0.26, '#222', 0, 0.82, -0.12));
    const hb = cyl(0.025, 0.025, 0.55, '#222', 6, 0, 0.95, 0.45); hb.rotation.z = Math.PI / 2; g.add(hb);
    g.add(box(0.05, 0.45, 0.05, '#9e9e9e', 0, 0.72, 0.45));
    g.add(box(0.36, 0.3, 0.32, '#e53935', 0, 0.85, -0.55)); // детское кресло
    g.userData = { pose: 'ride', momY: 0.12, kid: [0, 0.62, -0.58], speed: 8.5 };
  } else if (id === 'moped') {
    g.add(box(0.4, 0.35, 1.2, '#c62828', 0, 0.45, 0));
    g.add(box(0.36, 0.14, 0.7, '#212121', 0, 0.7, -0.15));
    for (const z of [-0.55, 0.6]) { const w = cyl(0.26, 0.26, 0.14, '#1d1d1d', 12, 0, 0.26, z); w.rotation.z = Math.PI / 2; g.add(w); }
    g.add(box(0.36, 0.5, 0.15, '#c62828', 0, 0.75, 0.55));
    const hb = cyl(0.025, 0.025, 0.65, '#222', 6, 0, 1.05, 0.55); hb.rotation.z = Math.PI / 2; g.add(hb);
    const hl = mesh(new THREE.BoxGeometry(0.16, 0.12, 0.05), HEADLIGHT_MAT, 0, 0.9, 0.64); g.add(hl);
    g.userData = { pose: 'ride', momY: 0.25, kid: [0, 0.48, -0.45], speed: 12 };
  } else if (id === 'oldcar' || id === 'newcar') {
    const c = id === 'oldcar' ? makeCar('#8d7b68', 'old') : makeCar('#1565c0', 'sport');
    c.rotation.y = -Math.PI / 2; g.add(c);
    g.userData = { pose: 'hidden', speed: id === 'oldcar' ? 15 : 19 };
  }
  return g;
}

/* ===================== Окружение ===================== */
function makeTree(kind) {
  const g = new THREE.Group();
  if (kind === 'pine') {
    g.add(cyl(0.12, 0.18, 1, '#5b3a22', 6, 0, 0.5, 0));
    g.add(mesh(new THREE.ConeGeometry(1.2, 1.7, 8), PINE_MAT, 0, 1.6, 0));
    g.add(mesh(new THREE.ConeGeometry(0.95, 1.4, 8), PINE_MAT, 0, 2.4, 0));
    g.add(mesh(new THREE.ConeGeometry(0.65, 1.1, 8), PINE_MAT, 0, 3.1, 0));
  } else {
    g.add(cyl(0.13, 0.22, 1.7, '#6b4a2e', 6, 0, 0.85, 0));
    const b1 = cyl(0.06, 0.08, 0.8, '#6b4a2e', 5, 0.25, 1.6, 0); b1.rotation.z = -0.6; g.add(b1);
    g.add(mesh(new THREE.IcosahedronGeometry(1.15, 1), FOLIAGE_MAT, 0, 2.35, 0));
    g.add(mesh(new THREE.IcosahedronGeometry(0.85, 1), FOLIAGE_MAT2, 0.6, 2.8, 0.25));
    g.add(mesh(new THREE.IcosahedronGeometry(0.75, 1), FOLIAGE_MAT, -0.5, 2.75, -0.35));
  }
  g.rotation.y = Math.random() * 6;
  const s = 0.85 + Math.random() * 0.45; g.scale.set(s, s, s);
  return g;
}
function makeBush(s) {
  const g = new THREE.Group();
  s = s || 1;
  g.add(mesh(new THREE.IcosahedronGeometry(0.55 * s, 1), BUSH_MAT, 0, 0.4 * s, 0));
  g.add(mesh(new THREE.IcosahedronGeometry(0.42 * s, 1), BUSH_MAT, 0.45 * s, 0.32 * s, 0.1));
  g.add(mesh(new THREE.IcosahedronGeometry(0.38 * s, 1), BUSH_MAT, -0.4 * s, 0.3 * s, -0.1));
  return g;
}
function makeFlowerBed(w, d) {
  const g = new THREE.Group();
  g.add(box(w, 0.25, d, '#8d6e63', 0, 0.125, 0));
  g.add(box(w - 0.15, 0.05, d - 0.15, '#4e342e', 0, 0.26, 0));
  const cols = ['#e74c3c', '#f1c40f', '#e84393', '#ffffff', '#9b59b6', '#ff7f50'];
  for (let i = 0; i < Math.round(w * d * 4); i++) g.add(sph(0.09, cols[i % 6], rnd(-w / 2 + 0.15, w / 2 - 0.15), 0.35, rnd(-d / 2 + 0.15, d / 2 - 0.15), 6, 4));
  return g;
}
function makeTrashBin() {
  const g = new THREE.Group();
  g.add(cyl(0.25, 0.22, 0.75, '#455a64', 10, 0, 0.375, 0));
  g.add(cyl(0.27, 0.27, 0.06, '#37474f', 10, 0, 0.76, 0));
  return g;
}

function makeLamp() {
  const g = new THREE.Group();
  g.add(cyl(0.07, 0.11, 3.8, '#3b3f45', 8, 0, 1.9, 0));
  g.add(cyl(0.14, 0.16, 0.3, '#2b2f35', 8, 0, 0.15, 0));
  const arm = box(0.9, 0.07, 0.07, '#3b3f45', 0.4, 3.72, 0); g.add(arm);
  g.add(box(0.46, 0.14, 0.32, '#2b2f35', 0.82, 3.66, 0));
  const b = box(0.36, 0.05, 0.24, LAMP_MAT, 0.82, 3.57, 0); b.castShadow = false; g.add(b);
  g.userData.bulb = new THREE.Vector3(0.82, 3.5, 0);
  return g;
}

function makeBench() {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) g.add(box(1.8, 0.06, 0.14, '#a0703f', 0, 0.48, -0.17 + i * 0.17));
  for (let i = 0; i < 2; i++) g.add(box(1.8, 0.12, 0.05, '#a0703f', 0, 0.7 + i * 0.16, -0.25));
  for (const x of [-0.75, 0.75]) { g.add(box(0.07, 0.48, 0.45, '#333', x, 0.24, 0)); g.add(box(0.07, 0.45, 0.07, '#333', x, 0.7, -0.25)); }
  return g;
}

function makeBusStop(name) {
  const g = new THREE.Group();
  g.add(box(3.2, 0.1, 1.4, '#9e9e9e', 0, 0.05, 0));
  g.add(box(3.4, 0.1, 1.6, '#2e7d32', 0, 2.5, 0));
  for (const x of [-1.5, 1.5]) g.add(cyl(0.05, 0.05, 2.45, '#555', 6, x, 1.25, -0.6));
  const back = mesh(new THREE.BoxGeometry(3.1, 1.6, 0.05), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.45, roughness: 0.1 }), 0, 1.5, -0.62);
  back.castShadow = false; g.add(back);
  g.add(box(2.4, 0.06, 0.4, '#a0703f', 0, 0.5, -0.35));
  g.add(cyl(0.04, 0.04, 2.8, '#555', 6, 1.9, 1.4, 0.4));
  const s = makeSign('🚌 ' + name, 1.7, 0.5, '#ffffff', '#1b5e20'); s.position.set(1.9, 2.9, 0.45); g.add(s);
  const s2 = s.clone(); s2.rotation.y = Math.PI; s2.position.z = 0.35; g.add(s2);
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
  const glow = makeGlow(3, 0xff9a40); glow.position.y = 0.5; glow.material.opacity = 0.8; g.add(glow);
  g.userData.flames = [f1, f2];
  return g;
}

function makeBelongings() {
  const g = new THREE.Group();
  g.add(box(0.7, 0.45, 0.3, '#6d4c41', 0, 0.23, 0));
  g.add(box(0.25, 0.06, 0.06, '#3e2723', 0, 0.5, 0));
  const bag = sph(0.3, '#7b8a9a', 0.6, 0.25, 0.2, 8, 6); bag.scale.y = 0.8; g.add(bag);
  g.add(box(0.5, 0.12, 0.4, '#a0524a', -0.5, 0.06, 0.25));
  return g;
}

// Обычное здание города
function makeBuilding(o) {
  const g = new THREE.Group();
  const w = o.w, d = o.d, h = o.h;
  const wallM = o.wallMat || mat(o.wall);
  g.add(mesh(new THREE.BoxGeometry(w, h, d), wallM, 0, h / 2, 0));
  g.add(box(w + 0.12, 0.4, d + 0.12, o.base || '#8d8d8d', 0, 0.2, 0));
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
    if (h > 5) { g.add(box(1.4, 0.9, 1.2, '#9e9e9e', w / 4, h + 0.7, -d / 4)); g.add(box(0.9, 0.6, 0.9, '#bdbdbd', -w / 4, h + 0.6, d / 5)); }
  }
  if (!o.noDoor) {
    g.add(box(1.5, 2.3, 0.12, '#cfd8dc', o.doorX || 0, 1.15, d / 2 + 0.03));
    const dm = mesh(new THREE.BoxGeometry(1.3, 2.1, 0.12), o.glassDoor ? WIN_MAT : mat(o.door || '#5a3d2b'), o.doorX || 0, 1.05, d / 2 + 0.06);
    dm.castShadow = false; g.add(dm);
    g.add(box(2.2, 0.08, 1.2, '#8d8d8d', o.doorX || 0, 0.04, d / 2 + 0.6));
  }
  const floors = o.floors || Math.max(1, Math.floor(h / 3));
  const fh = h / floors;
  for (let f = 0; f < floors; f++) {
    const y = f * fh + fh * 0.58;
    const n = o.winCount === undefined ? 2 : o.winCount;
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + (i + 0.5) * w / n;
      if (f === 0 && !o.noDoor && Math.abs(x - (o.doorX || 0)) < 1.4) continue;
      const ww = o.winW || 1.3;
      const wm = mesh(new THREE.BoxGeometry(ww, 1.1, 0.1), WIN_MAT, x, y, d / 2 + 0.03); wm.castShadow = false;
      g.add(wm);
      g.add(box(ww + 0.2, 0.1, 0.18, o.trim || '#eee', x, y - 0.6, d / 2 + 0.07));
      g.add(box(ww + 0.12, 0.08, 0.14, o.trim || '#eee', x, y + 0.58, d / 2 + 0.05));
    }
    if (o.sideWin !== false) {
      for (let s = -1; s <= 1; s += 2) {
        const wm = mesh(new THREE.BoxGeometry(0.1, 1.1, 1.3), WIN_MAT, s * (w / 2 + 0.03), y, 0); wm.castShadow = false;
        g.add(wm);
      }
    }
  }
  if (o.awning) {
    const aw = box(Math.min(w * 0.8, 7), 0.1, 1.3, o.awning, 0, 2.85, d / 2 + 0.6); aw.rotation.x = 0.25; g.add(aw);
    // полоски
    for (let i = 0; i < 6; i++) { const st = box(Math.min(w * 0.8, 7) / 12, 0.11, 1.31, '#ffffff', -Math.min(w * 0.8, 7) / 2 + (i * 2 + 1.5) * Math.min(w * 0.8, 7) / 12, 2.85, d / 2 + 0.6); st.rotation.x = 0.25; g.add(st); }
  }
  if (o.sign) {
    const s = makeSign(o.sign, Math.min(w * 0.85, 7), 0.9, o.signBg || '#fff', o.signFg || '#333');
    s.position.set(0, o.signY || Math.min(h - 0.6, 3.5), d / 2 + 0.08);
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
  const leafCols = ['#5d7a2e', '#6e8a35', '#7a6a30', '#4f6b2a'];
  for (let i = 0; i < 18; i++) {
    const s = i % 2 ? 1 : -1;
    const t = Math.random();
    const l = ico(0.35 + Math.random() * 0.2, leafCols[i % 4], s * half * (1 - t) * 0.95, H * t + 0.15, -1.5 + Math.random() * 2.8);
    l.scale.y = 0.45; l.rotation.z = s * ang;
    tagN(l, 'roof');
    g.add(l);
  }
  for (let x = -1.0; x <= 1.0; x += 0.25) {
    const hgt = H * (1 - Math.abs(x) / half) + 0.1;
    g.add(cyl(0.04, 0.05, hgt, '#6b4a2b', 5, x, hgt / 2, -1.65));
  }
  g.add(box(2.0, 0.05, 2.8, '#7a6a3a', 0, 0.03, -0.1));
  return g;
}

function buildTent() {
  const g = new THREE.Group();
  const r = 1.65;
  const tarp = new THREE.MeshStandardMaterial({ color: 0x3a6ea5, flatShading: true, roughness: 0.8, side: THREE.DoubleSide });
  const t = mesh(new THREE.CylinderGeometry(r, r, 3.8, 3, 1, true), tarp, 0, r * 0.5, 0);
  t.rotation.set(-Math.PI / 2, 0, 0);
  tagN(t, 'roof');
  g.add(t);
  const sh = new THREE.Shape();
  const half = r * Math.sin(Math.PI / 3);
  sh.moveTo(-half, 0); sh.lineTo(half, 0); sh.lineTo(0, r * 1.5); sh.lineTo(-half, 0);
  const back = mesh(new THREE.ShapeGeometry(sh), tarp, 0, 0, -1.9);
  tagN(back, [0, -1]);
  g.add(back);
  const sh2 = new THREE.Shape();
  sh2.moveTo(0, 0); sh2.lineTo(half, 0); sh2.lineTo(0, r * 1.5); sh2.lineTo(0, 0);
  const flap = mesh(new THREE.ShapeGeometry(sh2), new THREE.MeshStandardMaterial({ color: 0x2f5a88, side: THREE.DoubleSide, flatShading: true }), 0, 0, 1.9);
  flap.rotation.y = -0.5;
  tagN(flap, [0, 1]);
  g.add(flap);
  g.add(cyl(0.04, 0.04, r * 1.5 + 0.2, '#888', 5, 0, (r * 1.5 + 0.2) / 2, 1.95));
  g.add(cyl(0.04, 0.04, r * 1.5 + 0.2, '#888', 5, 0, (r * 1.5 + 0.2) / 2, -1.95));
  for (let s = -1; s <= 1; s += 2) {
    const rope = box(0.02, 0.02, 1.4, '#ddd', 0, r * 1.5 - 0.3, s * 2.5); rope.rotation.x = s * 0.9; g.add(rope);
    g.add(box(0.06, 0.3, 0.06, '#5b3a22', 0, 0.1, s * 3.0));
  }
  g.add(box(2.6, 0.08, 3.6, '#a08a60', 0, 0.04, 0));
  return g;
}

function buildHouseModel(stage) {
  if (stage === 1) return buildShalash();
  if (stage === 2) return buildTent();
  if (stage >= 3 && typeof buildHouseStage === 'function') return buildHouseStage(stage);
  return new THREE.Group();
}

/* ===================== Мебель ===================== */
const FURNITURE_SLOTS = {
  1: { bedding: [0, -0.3, 0], toys: [1.7, 1.9, 0] },
  2: { bedding: [0, -0.4, 0], toys: [1.9, 2.2, 0] }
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
