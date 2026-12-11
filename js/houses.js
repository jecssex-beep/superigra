'use strict';
/* ============================================================
   Дома этапов 3–6, мебель и сад
   ============================================================ */

function wallBox(w, h, t, m, x, y, z, n) { return tagN(mesh(new THREE.BoxGeometry(w, h, t), m, x, y, z), n); }

// Коробка дома со стенами, дверным проёмом и окнами. Стены помечаются нормалью для «срезания» камерой.
function walledHouse(o) {
  const g = new THREE.Group();
  const w = o.w, d = o.d, h = o.h, t = 0.2, y0 = o.y0 || 0;
  const wm = o.wallMat;
  const T = n => (o.upper ? 'roof' : n);
  if (!o.upper) g.add(mesh(new THREE.BoxGeometry(w, 0.14, d), o.floorMat, 0, 0.07, 0));
  else g.add(tagN(mesh(new THREE.BoxGeometry(w + 0.1, 0.2, d + 0.1), o.trim || '#6d4c41', 0, y0, 0), 'roof'));
  g.add(wallBox(w, h, t, wm, 0, y0 + h / 2, -d / 2 + t / 2, T([0, -1])));
  g.add(wallBox(t, h, d, wm, -w / 2 + t / 2, y0 + h / 2, 0, T([-1, 0])));
  g.add(wallBox(t, h, d, wm, w / 2 - t / 2, y0 + h / 2, 0, T([1, 0])));
  const dw = 1.2, dh = 2.1;
  if (o.upper) g.add(wallBox(w, h, t, wm, 0, y0 + h / 2, d / 2 - t / 2, 'roof'));
  else {
    const seg = (w - dw) / 2;
    g.add(wallBox(seg, h, t, wm, -(dw / 2 + seg / 2), h / 2, d / 2 - t / 2, [0, 1]));
    g.add(wallBox(seg, h, t, wm, dw / 2 + seg / 2, h / 2, d / 2 - t / 2, [0, 1]));
    g.add(wallBox(dw, h - dh, t, wm, 0, dh + (h - dh) / 2, d / 2 - t / 2, [0, 1]));
    // дверь
    const door = new THREE.Group();
    door.add(box(dw - 0.06, dh - 0.04, 0.08, o.doorColor || '#5a3a1e', 0, dh / 2, 0));
    door.add(sph(0.05, '#d4af37', 0.4, 1.0, 0.07));
    if (o.doorWindow) { const dwin = mesh(new THREE.BoxGeometry(0.5, 0.5, 0.1), WIN_MAT, 0, 1.55, 0.01); door.add(dwin); }
    door.position.set(0, 0, d / 2 - t / 2 + 0.02);
    door.traverse(c => { c.userData.wallN = [0, 1]; });
    g.add(door);
    g.add(box(dw + 0.3, 0.12, t + 0.1, o.trim || '#6d4c41', 0, dh + 0.05, d / 2 - t / 2));
  }
  // окна: [сторона, позиция вдоль стены, высота центра, ширина, высота]
  for (const wi of (o.wins || [])) {
    const side = wi[0], p = wi[1], y = y0 + wi[2], ww = wi[3], wh = wi[4];
    let n, x, z, gw, gd;
    if (side === 'front') { n = [0, 1]; x = p; z = d / 2 - t / 2; gw = ww; gd = t + 0.06; }
    else if (side === 'back') { n = [0, -1]; x = p; z = -d / 2 + t / 2; gw = ww; gd = t + 0.06; }
    else if (side === 'left') { n = [-1, 0]; x = -w / 2 + t / 2; z = p; gw = t + 0.06; gd = ww; }
    else { n = [1, 0]; x = w / 2 - t / 2; z = p; gw = t + 0.06; gd = ww; }
    const nn = T(n);
    if (o.shutters) {
      g.add(tagN(box(gw > 0.5 ? ww : gw + 0.02, wh, gd > 0.5 ? ww : gd + 0.02, '#2a1d12', x, y, z), nn));
      // ставни
      const sw = ww / 2;
      if (side === 'front' || side === 'back') {
        const zz = z + (side === 'front' ? 0.15 : -0.15);
        g.add(tagN(box(sw, wh, 0.05, o.shutters, x - ww / 2 - sw / 2, y, zz), nn));
        g.add(tagN(box(sw, wh, 0.05, o.shutters, x + ww / 2 + sw / 2, y, zz), nn));
      } else {
        const xx = x + (side === 'right' ? 0.15 : -0.15);
        g.add(tagN(box(0.05, wh, sw, o.shutters, xx, y, z - ww / 2 - sw / 2), nn));
        g.add(tagN(box(0.05, wh, sw, o.shutters, xx, y, z + ww / 2 + sw / 2), nn));
      }
    } else {
      const fr = o.trim || '#ffffff';
      g.add(tagN(box(gw > 0.5 ? ww + 0.18 : gw - 0.02, wh + 0.18, gd > 0.5 ? ww + 0.18 : gd - 0.02, fr, x, y, z), nn));
      const gl = mesh(new THREE.BoxGeometry(gw > 0.5 ? ww : gw + 0.02, wh, gd > 0.5 ? ww : gd + 0.02), WIN_MAT, x, y, z); gl.castShadow = false;
      g.add(tagN(gl, nn));
      // переплёт
      if (gw > 0.5) { g.add(tagN(box(0.06, wh, gd + 0.04, fr, x, y, z), nn)); g.add(tagN(box(ww, 0.06, gd + 0.04, fr, x, y, z), nn)); }
      else { g.add(tagN(box(gw + 0.04, wh, 0.06, fr, x, y, z), nn)); g.add(tagN(box(gw + 0.04, 0.06, ww, fr, x, y, z), nn)); }
      if (o.flowerBox && side === 'front') {
        g.add(tagN(box(ww + 0.1, 0.2, 0.25, '#8d5a3b', x, y - wh / 2 - 0.12, z + 0.2), nn));
        for (let i = 0; i < 4; i++) g.add(tagN(sph(0.09, ['#e74c3c', '#f1c40f', '#e84393', '#ffffff'][i], x - ww / 2 + 0.15 + i * (ww - 0.3) / 3, y - wh / 2 + 0.03, z + 0.2), nn));
      }
    }
  }
  return g;
}

function gableRoof(w, d, rh, y, roofM, gableM, over) {
  const g = new THREE.Group();
  over = over === undefined ? 0.4 : over;
  const run = d / 2 + over, L = Math.hypot(run, rh), a = Math.atan2(rh, run);
  const f = mesh(new THREE.BoxGeometry(w + over * 2, 0.16, L + 0.1), roofM, 0, y + rh / 2, run / 2); f.rotation.x = a;
  const b = mesh(new THREE.BoxGeometry(w + over * 2, 0.16, L + 0.1), roofM, 0, y + rh / 2, -run / 2); b.rotation.x = -a;
  g.add(tagN(f, 'roof'), tagN(b, 'roof'));
  const gh = rh * (d / 2) / run;
  const sh = new THREE.Shape(); sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(0, gh); sh.lineTo(-d / 2, 0);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: false });
  const gl = mesh(geo, gableM, -w / 2, y, 0); gl.rotation.y = Math.PI / 2;
  const gr = mesh(geo, gableM, w / 2 - 0.2, y, 0); gr.rotation.y = Math.PI / 2;
  g.add(tagN(gl, 'roof'), tagN(gr, 'roof'));
  g.add(tagN(box(w + over * 2 + 0.05, 0.12, 0.2, roofM, 0, y + rh + 0.04, 0), 'roof'));
  return g;
}

function buildHouseStage(stage) {
  const g = new THREE.Group();
  if (stage === 3) {
    // Деревянная хижина
    const wm = plankMaterial('#8b5a2b', 1, 1.2);
    g.add(walledHouse({ w: 5, d: 4, h: 2.4, wallMat: wm, floorMat: plankMaterial('#a0784a', 2, 2, true), doorColor: '#5a3a1e', shutters: '#6b4423', trim: '#5a3a1e',
      wins: [['left', 0, 1.4, 0.8, 0.7], ['right', 0, 1.4, 0.8, 0.7], ['back', 1.2, 1.4, 0.8, 0.7], ['front', 1.6, 1.4, 0.7, 0.6]] }));
    g.add(gableRoof(5, 4, 1.4, 2.4, plankMaterial('#6b4423', 3, 1, true), plankMaterial('#7a4e28', 1, 1), 0.4));
    const pipe = cyl(0.12, 0.12, 1.6, '#444', 8, 1.5, 3.4, -0.6); g.add(tagN(pipe, 'roof'));
    // крыльцо
    g.add(box(1.8, 0.15, 0.8, '#7a5631', 0, 0.08, 2.4));
    g.add(box(0.6, 0.6, 0.6, '#6b4a2b', 2.0, 0.3, 2.4)); // колода
    g.add(cyl(0.3, 0.3, 0.5, '#7a5631', 8, -2.0, 0.25, 2.5)); // бочка
  } else if (stage === 4) {
    // Кирпичный домик
    const wm = brickMaterial('#a9472f', '#d8cfc4', 3, 2);
    g.add(walledHouse({ w: 6, d: 5, h: 2.6, wallMat: wm, floorMat: plankMaterial('#b08a5a', 2, 2, true), doorColor: '#3e2a1e', trim: '#f2f2f2',
      wins: [['front', -1.8, 1.5, 1.0, 0.9], ['front', 1.8, 1.5, 1.0, 0.9], ['left', 0, 1.5, 1.0, 0.9], ['right', 0, 1.5, 1.0, 0.9], ['back', -1.4, 1.5, 1.0, 0.9], ['back', 1.4, 1.5, 1.0, 0.9]] }));
    g.add(gableRoof(6, 5, 1.6, 2.6, mat('#4b5560'), wm, 0.45));
    g.add(tagN(box(0.5, 1.3, 0.5, brickMaterial('#8e3a26', '#ccc', 1, 1), 1.8, 3.6, -1.2), 'roof'));
    g.add(box(1.6, 0.18, 0.9, '#9e9e9e', 0, 0.09, 2.95));
    g.add(cyl(0.35, 0.3, 0.6, '#5d8a3a', 8, -2.4, 0.3, 3.0));
  } else if (stage === 5) {
    // Нормальный дом с окнами и дверью
    const wm = mat('#efe6d2');
    g.add(walledHouse({ w: 7, d: 5.5, h: 2.8, wallMat: wm, floorMat: plankMaterial('#c19a6b', 3, 3, true), doorColor: '#7b4a2a', doorWindow: true, trim: '#ffffff', flowerBox: true,
      wins: [['front', -2.2, 1.6, 1.3, 1.1], ['front', 2.2, 1.6, 1.3, 1.1], ['left', -1, 1.6, 1.2, 1.1], ['right', -1, 1.6, 1.2, 1.1], ['right', 1.4, 1.6, 1.0, 1.1], ['back', -1.8, 1.6, 1.2, 1.1], ['back', 1.8, 1.6, 1.2, 1.1]] }));
    g.add(gableRoof(7, 5.5, 2.0, 2.8, mat('#a33b2c'), wm, 0.5));
    g.add(tagN(box(0.6, 1.6, 0.6, brickMaterial('#8e3a26', '#ccc', 1, 1), -2.0, 4.2, -1.0), 'roof'));
    // цоколь
    g.add(box(7.1, 0.35, 0.05, '#8d8d8d', 0, 0.18, 2.78)); g.add(box(7.1, 0.35, 0.05, '#8d8d8d', 0, 0.18, -2.78));
    g.add(box(0.05, 0.35, 5.6, '#8d8d8d', 3.53, 0.18, 0)); g.add(box(0.05, 0.35, 5.6, '#8d8d8d', -3.53, 0.18, 0));
    // крыльцо с навесом
    g.add(box(2.2, 0.2, 1.2, '#9e9e9e', 0, 0.1, 3.3)); g.add(box(1.8, 0.2, 0.5, '#bdbdbd', 0, 0.05, 4.0));
    const canopy = box(2.2, 0.1, 1.3, '#a33b2c', 0, 2.65, 3.3); canopy.rotation.x = 0.2; g.add(tagN(canopy, 'roof'));
    g.add(cyl(0.05, 0.05, 2.5, '#fff', 6, -1.0, 1.3, 3.85)); g.add(cyl(0.05, 0.05, 2.5, '#fff', 6, 1.0, 1.3, 3.85));
    const lamp = box(0.18, 0.25, 0.18, LAMP_MAT, 0.85, 2.2, 2.85); g.add(lamp);
    // кусты
    for (let i = 0; i < 4; i++) g.add(ico(0.45, '#4f7d32', -3.2 + i * 0.5 + (i > 1 ? 5.4 : 0), 0.35, 3.3));
  } else if (stage === 6) {
    // Большой красивый дом с садом
    const wm = mat('#f6ead0');
    g.add(walledHouse({ w: 9, d: 7, h: 2.9, wallMat: wm, floorMat: plankMaterial('#c8a274', 3, 3, true), doorColor: '#6d3f22', doorWindow: true, trim: '#6d4c41', flowerBox: true,
      wins: [['front', -2.6, 1.6, 1.8, 1.3], ['front', 2.6, 1.6, 1.8, 1.3], ['left', -1.5, 1.6, 1.4, 1.2], ['left', 1.5, 1.6, 1.4, 1.2], ['right', -1.5, 1.6, 1.4, 1.2], ['right', 1.5, 1.6, 1.4, 1.2], ['back', -2.5, 1.6, 1.4, 1.2], ['back', 2.5, 1.6, 1.4, 1.2]] }));
    g.add(walledHouse({ w: 9, d: 7, h: 2.6, y0: 2.9, upper: true, wallMat: wm, trim: '#6d4c41',
      wins: [['front', -2.8, 1.4, 1.3, 1.1], ['front', 0, 1.2, 1.0, 1.6], ['front', 2.8, 1.4, 1.3, 1.1], ['left', 0, 1.4, 1.4, 1.1], ['right', 0, 1.4, 1.4, 1.1], ['back', -2, 1.4, 1.3, 1.1], ['back', 2, 1.4, 1.3, 1.1]] }));
    g.add(gableRoof(9, 7, 2.4, 5.5, mat('#3d5a80'), wm, 0.55));
    g.add(tagN(box(0.7, 1.8, 0.7, brickMaterial('#8e3a26', '#ccc', 1, 1), 2.8, 7.0, -1.5), 'roof'));
    // балкон
    g.add(tagN(box(3.4, 0.15, 1.3, '#8d6e63', 0, 2.95, 4.15), 'roof'));
    for (let i = 0; i <= 8; i++) g.add(tagN(box(0.06, 0.8, 0.06, '#fff', -1.6 + i * 0.4, 3.4, 4.75), 'roof'));
    g.add(tagN(box(3.4, 0.08, 0.08, '#fff', 0, 3.8, 4.75), 'roof'));
    g.add(tagN(cyl(0.07, 0.07, 2.9, '#fff', 6, -1.55, 1.45, 4.7), 'roof')); g.add(tagN(cyl(0.07, 0.07, 2.9, '#fff', 6, 1.55, 1.45, 4.7), 'roof'));
    g.add(box(2.4, 0.2, 1.3, '#bdbdbd', 0, 0.1, 4.15));
    const lamp = box(0.18, 0.25, 0.18, LAMP_MAT, 0.95, 2.3, 3.6); g.add(lamp);
    g.add(buildGarden());
  }
  return g;
}

// Сад вокруг большого дома (координаты относительно центра дома, который стоит в (0,-1))
function buildGarden() {
  const g = new THREE.Group();
  const oz = 1; // смещение: дом в z=-1, а сад считаем в мировых координатах
  // газон
  const lawn = box(17.6, 0.04, 16.6, '#6fae4f', 0, 0.05, 0.5 + oz); lawn.castShadow = false; g.add(lawn);
  // дорожка из плиток
  for (let z = 4.6; z < 9; z += 0.8) g.add(box(1.4, 0.06, 0.6, '#cfc6b8', 0, 0.09, z + oz));
  // забор
  const fence = (x1, z1, x2, z2) => {
    const len = Math.hypot(x2 - x1, z2 - z1), n = Math.round(len / 0.5);
    for (let i = 0; i <= n; i++) { const t = i / n; g.add(box(0.1, 0.9, 0.1, '#ffffff', x1 + (x2 - x1) * t, 0.45, z1 + (z2 - z1) * t + oz)); }
    const r = box(len, 0.08, 0.06, '#ffffff', (x1 + x2) / 2, 0.7, (z1 + z2) / 2 + oz); r.rotation.y = -Math.atan2(z2 - z1, x2 - x1); g.add(r);
    const r2 = r.clone(); r2.position.y = 0.3; g.add(r2);
  };
  fence(-8.8, -7.8, 8.8, -7.8); fence(-8.8, -7.8, -8.8, 8.8); fence(8.8, -7.8, 8.8, 8.8);
  fence(-8.8, 8.8, -1.4, 8.8); fence(1.4, 8.8, 8.8, 8.8);
  // клумбы
  const cols = ['#e74c3c', '#f1c40f', '#e84393', '#ffffff', '#9b59b6', '#ff7f50'];
  for (let s = -1; s <= 1; s += 2) {
    g.add(box(1.0, 0.2, 3.6, '#6d4c41', s * 1.6, 0.1, 6.8 + oz));
    for (let i = 0; i < 10; i++) g.add(sph(0.14, cols[i % 6], s * 1.6 + (i % 2 ? 0.2 : -0.2), 0.3, 5.2 + i * 0.35 + oz));
  }
  // яблони
  const apple = (x, z) => {
    const t = new THREE.Group();
    t.add(cyl(0.15, 0.22, 1.6, '#6b4a2e', 6, 0, 0.8, 0));
    t.add(ico(1.2, '#4f8f2f', 0, 2.2, 0));
    for (let i = 0; i < 7; i++) { const a = i * 0.9; t.add(sph(0.11, '#e53935', Math.cos(a) * 1.0, 2.0 + (i % 3) * 0.3, Math.sin(a) * 1.0)); }
    t.position.set(x, 0, z + oz); g.add(t);
  };
  apple(-6.5, -5.5); apple(6.5, -5.5); apple(7, 1.5);
  // качели
  const sw = new THREE.Group();
  for (let s = -1; s <= 1; s += 2) {
    const l1 = cyl(0.07, 0.07, 2.6, '#8d6e63', 6, s * 1.1, 1.2, 0.5); l1.rotation.x = 0.35; sw.add(l1);
    const l2 = cyl(0.07, 0.07, 2.6, '#8d6e63', 6, s * 1.1, 1.2, -0.5); l2.rotation.x = -0.35; sw.add(l2);
  }
  const bar = cyl(0.07, 0.07, 2.4, '#8d6e63', 6, 0, 2.4, 0); bar.rotation.z = Math.PI / 2; sw.add(bar);
  sw.add(box(0.02, 1.7, 0.02, '#ddd', -0.3, 1.55, 0)); sw.add(box(0.02, 1.7, 0.02, '#ddd', 0.3, 1.55, 0));
  sw.add(box(0.8, 0.06, 0.35, '#e74c3c', 0, 0.7, 0));
  sw.position.set(-6, 0, 4 + oz); sw.rotation.y = 0.3; g.add(sw);
  // пруд
  g.add(cyl(1.6, 1.6, 0.06, '#4fa3d9', 16, 6, 0.08, 5.5 + oz));
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g.add(ico(0.2, '#9e9e9e', 6 + Math.cos(a) * 1.7, 0.1, 5.5 + oz + Math.sin(a) * 1.7)); }
  // скамейка и фонарик
  const bench = makeBench(); bench.position.set(5.5, 0, 8.0 + oz); bench.rotation.y = Math.PI; g.add(bench);
  // координаты выше заданы как мировые + oz, т.к. группа дома стоит в z = -1
  return g;
}

// Препятствия сада (мировые координаты)
function gardenRects() {
  const r = [];
  const add = (x1, z1, x2, z2) => r.push([Math.min(x1, x2), Math.min(z1, z2), Math.max(x1, x2), Math.max(z1, z2)]);
  add(-9.1, -8.1, 9.1, -7.6); add(-9.1, -8.1, -8.6, 9.1); add(8.6, -8.1, 9.1, 9.1);
  add(-9.1, 8.6, -1.5, 9.1); add(1.5, 8.6, 9.1, 9.1);
  add(-7.2, -6.2, -5.8, -4.8); add(5.8, -6.2, 7.2, -4.8); add(6.3, 0.8, 7.7, 2.2);
  add(-7.4, 3.3, -4.6, 4.7); add(4.2, 4.2, 7.8, 7.0); add(4.5, 7.6, 6.5, 8.4);
  add(-2.2, 4.9, -1.0, 8.7); add(1.0, 4.9, 2.2, 8.7);
  return r;
}

/* ---------- Мебель для домов 3–6 ---------- */
FURNITURE_SLOTS[3] = { bed: [-1.6, -0.75, 0], crib: [1.7, -1.1, 0], table: [1.3, 0.75, 0], toys: [-0.6, 1.0, 0] };
FURNITURE_SLOTS[4] = { bed: [-2.0, -1.2, 0], crib: [-0.4, -1.6, 0], table: [1.5, -1.3, 0], stove: [2.35, 0.8, -Math.PI / 2], toys: [-1.6, 1.4, 0], rug: [-1.2, 1.0, 0] };
FURNITURE_SLOTS[5] = { bed: [-2.5, -1.4, 0], crib: [-0.8, -1.9, 0], table: [1.3, -0.6, 0], stove: [2.9, -1.9, -Math.PI / 2], toys: [-1.9, 1.4, 0], rug: [-1.6, 1.0, 0], wardrobe: [-2.95, 1.6, Math.PI / 2], tv: [2.4, 2.2, Math.PI] };
FURNITURE_SLOTS[6] = { bed: [-3.3, -2.2, 0], crib: [-1.5, -2.7, 0], table: [2.0, -0.8, 0], stove: [3.9, -2.6, -Math.PI / 2], toys: [-2.4, 1.6, 0], rug: [-2.2, 1.1, 0], wardrobe: [-3.95, 2.3, Math.PI / 2], tv: [3.4, 3.0, Math.PI] };

function buildFurnitureMore(id) {
  const g = new THREE.Group();
  switch (id) {
    case 'bed':
      g.add(box(1.3, 0.35, 2.0, '#6b4a2b', 0, 0.18, 0));
      g.add(box(1.2, 0.18, 1.9, '#eeeae0', 0, 0.44, 0));
      g.add(box(1.25, 0.07, 1.2, '#4f7cac', 0, 0.56, 0.35));
      g.add(box(0.6, 0.12, 0.35, '#ffffff', 0, 0.58, -0.7));
      g.add(box(1.3, 0.9, 0.1, '#5a3d22', 0, 0.45, -1.0));
      break;
    case 'crib':
      g.add(box(0.8, 0.08, 1.2, '#f0d9a8', 0, 0.42, 0));
      g.add(box(0.72, 0.1, 1.1, '#f8bbd0', 0, 0.5, 0));
      for (let i = 0; i <= 6; i++) { g.add(box(0.04, 0.5, 0.04, '#f0d9a8', -0.38, 0.6, -0.57 + i * 0.19)); g.add(box(0.04, 0.5, 0.04, '#f0d9a8', 0.38, 0.6, -0.57 + i * 0.19)); }
      for (let i = 0; i <= 4; i++) { g.add(box(0.04, 0.5, 0.04, '#f0d9a8', -0.38 + i * 0.19, 0.6, -0.58)); g.add(box(0.04, 0.5, 0.04, '#f0d9a8', -0.38 + i * 0.19, 0.6, 0.58)); }
      g.add(box(0.85, 0.05, 1.25, '#f0d9a8', 0, 0.86, 0));
      for (const p of [[-0.38, -0.58], [0.38, -0.58], [-0.38, 0.58], [0.38, 0.58]]) g.add(box(0.06, 0.42, 0.06, '#e0c090', p[0], 0.21, p[1]));
      g.add(sph(0.1, '#a0703f', 0.1, 0.62, -0.3));
      break;
    case 'table':
      g.add(box(1.2, 0.08, 0.8, '#9a6b3f', 0, 0.75, 0));
      for (const p of [[-0.52, -0.32], [0.52, -0.32], [-0.52, 0.32], [0.52, 0.32]]) g.add(box(0.07, 0.75, 0.07, '#7a5330', p[0], 0.37, p[1]));
      for (const s of [-1, 1]) { g.add(box(0.4, 0.06, 0.4, '#9a6b3f', s * 0.85, 0.45, 0)); g.add(box(0.06, 0.45, 0.06, '#7a5330', s * 0.85, 0.22, 0)); g.add(box(0.06, 0.45, 0.4, '#9a6b3f', s * 1.05, 0.7, 0)); }
      g.add(cyl(0.12, 0.1, 0.05, '#ffffff', 10, -0.2, 0.81, 0)); g.add(cyl(0.12, 0.1, 0.05, '#ffffff', 10, 0.25, 0.81, 0.1));
      break;
    case 'stove':
      g.add(box(0.8, 0.9, 0.7, '#e8e8e8', 0, 0.45, 0));
      for (const p of [[-0.2, -0.15], [0.2, -0.15], [-0.2, 0.15], [0.2, 0.15]]) g.add(cyl(0.11, 0.11, 0.03, '#222', 10, p[0], 0.92, p[1]));
      g.add(box(0.6, 0.45, 0.04, '#333', 0, 0.42, 0.36));
      g.add(box(0.5, 0.04, 0.05, '#999', 0, 0.72, 0.38));
      g.add(cyl(0.16, 0.16, 0.2, '#c0392b', 10, 0.2, 1.03, 0.15));
      break;
    case 'rug':
      g.add(box(2.0, 0.02, 1.4, '#b5475a', 0, 0.15, 0));
      g.add(box(1.6, 0.025, 1.0, '#e8c07a', 0, 0.155, 0));
      g.add(box(1.2, 0.03, 0.6, '#b5475a', 0, 0.16, 0));
      g.traverse(c => { c.castShadow = false; });
      break;
    case 'wardrobe':
      g.add(box(1.0, 2.0, 0.6, '#7b5432', 0, 1.0, 0));
      g.add(box(0.02, 1.8, 0.02, '#4a3220', 0, 1.0, 0.31));
      g.add(sph(0.04, '#d4af37', -0.08, 1.1, 0.32)); g.add(sph(0.04, '#d4af37', 0.08, 1.1, 0.32));
      break;
    case 'tv':
      g.add(box(1.4, 0.5, 0.45, '#6d4c41', 0, 0.25, 0));
      g.add(box(1.1, 0.65, 0.08, '#111', 0, 0.9, 0));
      g.add(mesh(new THREE.BoxGeometry(1.0, 0.55, 0.02), new THREE.MeshBasicMaterial({ color: 0x5fb3e8 }), 0, 0.9, 0.045));
      break;
  }
  return g;
}
