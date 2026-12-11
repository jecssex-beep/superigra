'use strict';
/* ============================================================
   Игровой мир: город, освещение, время суток, сезоны, пути
   ============================================================ */

const World = {
  scene: null, sun: null, hemi: null, homeLight: null, lampLights: [],
  locs: {}, staticRects: [], homeRects: [], interactables: [],
  home: null, homeGroup: null, campfire: null, snow: null, ground: null,
  season: -1,

  // Места на карте: x,z — центр здания; дверь всегда смотрит на +z
  LOCS: {
    shop: { name: 'Магазин «Продукты»', icon: '🛒', x: -20, z: -27, w: 8, d: 6, h: 3.8, wall: '#e8d9b5', roofColor: '#b04a3a', roof: 'gable', sign: 'ПРОДУКТЫ', signBg: '#2e7d32', signFg: '#fff', awning: '#2e7d32' },
    janitor: { name: 'Дворницкая', icon: '🧹', x: 4, z: -25, w: 4.5, d: 3.6, h: 2.9, wall: '#9aa7b0', roofColor: '#4a4f55', sign: 'ДВОРНИК', signBg: '#ffb300', signFg: '#333' },
    cafe: { name: 'Кафе «Уют»', icon: '☕', x: 38, z: -27, w: 8, d: 6, h: 3.8, wall: '#c98d6a', roofColor: '#5a3b2b', sign: 'КАФЕ «УЮТ»', signBg: '#4e342e', signFg: '#ffe0b2', awning: '#d84315' },
    office: { name: 'Бизнес-центр', icon: '🏢', x: 60, z: -30, w: 10, d: 8, h: 12, wall: '#8fa4b8', roofColor: '#3d4a57', sign: 'БИЗНЕС-ЦЕНТР', signBg: '#1a237e', signFg: '#fff', winCount: 4, signY: 2.6 },
    park: { name: 'Парк (склад песка)', icon: '❄️', x: -20, z: 8, w: 2.6, d: 2.4, h: 2.3, wall: '#7d6a4f', roofColor: '#3e4a3a', sign: 'ПЕСОК', signBg: '#795548', signFg: '#fff', signY: 1.9, winCount: 0 },
    canteen: { name: 'Столовая', icon: '🍽️', x: 38, z: 4, w: 9, d: 7, h: 3.6, wall: '#d7d0c4', roofColor: '#6d6d6d', sign: 'СТОЛОВАЯ', signBg: '#fff', signFg: '#c62828' },
    restaurant: { name: 'Ресторан «Вкусно»', icon: '👩‍🍳', x: 38, z: 27, w: 10, d: 8, h: 4.4, wall: '#f1e3c6', roofColor: '#8e2b2b', roof: 'gable', sign: 'РЕСТОРАН «ВКУСНО»', signBg: '#8e2b2b', signFg: '#ffd54f', awning: '#8e2b2b', winCount: 3 },
  },

  init: function () {
    const s = this.scene = new THREE.Scene();
    s.fog = new THREE.Fog(0x0a1028, 70, 170);
    s.background = new THREE.Color(0x0a1028);

    this.hemi = new THREE.HemisphereLight(0xbfd8ff, 0x55603a, 0.6); s.add(this.hemi);
    const sun = this.sun = new THREE.DirectionalLight(0xfff1d6, 1);
    sun.castShadow = true;
    const touchDevice = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    sun.shadow.mapSize.set(touchDevice ? 1024 : 2048, touchDevice ? 1024 : 2048);
    const sc = sun.shadow.camera; sc.left = -38; sc.right = 38; sc.top = 38; sc.bottom = -38; sc.near = 1; sc.far = 160;
    sun.shadow.bias = -0.0008;
    s.add(sun); s.add(sun.target);

    // Земля
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), GROUND_MAT);
    this.ground.rotation.x = -Math.PI / 2; this.ground.receiveShadow = true; s.add(this.ground);

    this.buildRoads();
    this.buildPlot();
    this.buildLocations();
    this.buildPark();
    this.buildDecor();
    this.buildSnow();
    this.rebuildGrid();
  },

  addRect: function (x1, z1, x2, z2, list) { (list || this.staticRects).push([Math.min(x1, x2), Math.min(z1, z2), Math.max(x1, x2), Math.max(z1, z2)]); },

  buildRoads: function () {
    const s = this.scene;
    const asphalt = mat('#4a4c52'), walk = mat('#a7a29a');
    function flat(w, d, m, x, z, y) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), m); o.position.set(x, y || 0.03, z); o.receiveShadow = true; s.add(o); return o; }
    // Дорога А (запад-восток) z = -14, дорога Б (север-юг) x = 22
    flat(400, 6, asphalt, 0, -14);
    flat(6, 400, asphalt, 22, 0, 0.032);
    flat(400, 1.6, walk, 0, -17.8, 0.05); flat(400, 1.6, walk, 0, -10.2, 0.05);
    flat(1.6, 400, walk, 18.2, 0, 0.052); flat(1.6, 400, walk, 25.8, 0, 0.052);
    const white = mat('#eeeeee');
    for (let x = -150; x < 150; x += 4) if (Math.abs(x - 22) > 4) flat(2, 0.18, white, x, -14, 0.065);
    for (let z = -150; z < 150; z += 4) if (Math.abs(z + 14) > 4) flat(0.18, 2, white, 22, z, 0.066);
    // зебра
    for (let i = 0; i < 6; i++) flat(0.6, 4.6, white, 10 + i * 1.1, -14, 0.067);
    // фонари вдоль дорог
    const lampPos = [];
    for (let x = -60; x <= 70; x += 14) lampPos.push([x, -18.8, 0]);
    for (let z = -50; z <= 50; z += 14) if (Math.abs(z + 14) > 5) lampPos.push([26.8, z, Math.PI]);
    lampPos.push([-7, 7, -Math.PI / 2]);
    const lightAt = [[-18, -18.8], [4, -18.8], [38, -18.8], [26.8, 0], [-7, 7], [26.8, 28]];
    for (const p of lampPos) {
      const l = makeLamp(); l.position.set(p[0], 0, p[1]); l.rotation.y = p[2]; s.add(l);
      this.addRect(p[0] - 0.3, p[1] - 0.3, p[0] + 0.3, p[1] + 0.3);
    }
    for (const p of lightAt) {
      const pl = new THREE.PointLight(0xffd59a, 0, 18, 1.6); pl.position.set(p[0], 3.3, p[1] + 0.5); s.add(pl); this.lampLights.push(pl);
    }
  },

  buildPlot: function () {
    const s = this.scene;
    // Участок игрока: x -9..9, z -8..9
    const dirt = new THREE.Mesh(new THREE.BoxGeometry(18, 0.05, 17), mat('#7d6545'));
    dirt.position.set(0, 0.025, 0.5); dirt.receiveShadow = true; s.add(dirt);
    this.plotDirt = dirt;
    // колышки по углам и верёвка
    const corners = [[-9, -8], [9, -8], [9, 9], [-9, 9]];
    for (const c of corners) s.add(box(0.12, 0.7, 0.12, '#8b6b45', c[0], 0.35, c[1]));
    for (let i = 0; i < 4; i++) {
      const a = corners[i], b = corners[(i + 1) % 4];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const r = box(len, 0.02, 0.02, '#d9d2c0', (a[0] + b[0]) / 2, 0.6, (a[1] + b[1]) / 2);
      r.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); r.castShadow = false; s.add(r);
    }
    const post = box(0.1, 1.2, 0.1, '#6b4a2b', -7.5, 0.6, 9.4); s.add(post);
    const sg = makeSign('УЧАСТОК № 7', 1.6, 0.6, '#f3ead8', '#5a3d2b'); sg.position.set(-7.5, 1.3, 9.46); s.add(sg);
    this.addRect(-7.7, 9.2, -7.3, 9.6);

    this.homeGroup = new THREE.Group(); this.homeGroup.position.set(0, 0, -1); s.add(this.homeGroup);
    this.homeLight = new THREE.PointLight(0xffa64d, 0, 14, 1.5); this.homeLight.position.set(2.5, 1.2, 3.2); s.add(this.homeLight);
    this.locs.home = { id: 'home', name: 'Мой участок', icon: '🏠', x: 0, z: -1, labelY: 3, door: { x: 0, z: 2 } };
  },

  // Перестроить модель дома под этап и мебель
  setHome: function (stage, furniture) {
    const hg = this.homeGroup;
    while (hg.children.length) hg.remove(hg.children[0]);
    this.campfire = null;
    const dims = HOUSE_DIMS[stage];
    if (stage > 0) {
      const model = buildHouseModel(stage);
      hg.add(model);
      this.homeModel = model;
      const slots = (typeof FURNITURE_SLOTS !== 'undefined' && FURNITURE_SLOTS[stage]) || {};
      for (const id in furniture) {
        if (!furniture[id] || !slots[id]) continue;
        const f = buildFurniture(id);
        f.position.set(slots[id][0], 0, slots[id][1]); f.rotation.y = slots[id][2] || 0;
        hg.add(f);
      }
    } else this.homeModel = null;
    if (stage >= 1 && stage <= 2) {
      const cf = makeCampfire(); cf.position.set(2.5, 0, 3.2); hg.add(cf); this.campfire = cf;
    }
    hg.traverse(function (o) { if (o.isMesh) o.userData.locId = 'home'; });
    // точка у двери и препятствия
    const door = stage > 0 ? dims.d / 2 + 1.5 : 2;
    this.locs.home.door = { x: 0, z: -1 + door };
    this.locs.home.labelY = stage > 0 ? (stage >= 6 ? 8 : stage >= 3 ? 5 : 3) : 1.5;
    this.homeRects = [];
    if (stage > 0) this.addRect(-dims.w / 2 - 0.3, -1 - dims.d / 2 - 0.3, dims.w / 2 + 0.3, -1 + dims.d / 2 + 0.3, this.homeRects);
    if (this.campfire) this.addRect(1.9, 1.6, 3.1, 2.8, this.homeRects);
    if (stage >= 6 && typeof gardenRects === 'function') this.homeRects = this.homeRects.concat(gardenRects());
    this.homeLight.position.set(stage <= 2 ? 2.5 : 0, stage <= 2 ? 1.2 : 2.0, stage <= 2 ? 2.2 : -1 + dims.d / 2 + 0.6);
    this.rebuildGrid();
    this.refreshInteractables();
  },

  buildLocations: function () {
    for (const id in this.LOCS) {
      const L = this.LOCS[id];
      const b = makeBuilding(L);
      b.position.set(L.x, 0, L.z);
      b.traverse(function (o) { if (o.isMesh) o.userData.locId = id; });
      this.scene.add(b);
      this.addRect(L.x - L.w / 2 - 0.4, L.z - L.d / 2 - 0.4, L.x + L.w / 2 + 0.4, L.z + L.d / 2 + 0.4);
      this.locs[id] = { id: id, name: L.name, icon: L.icon, x: L.x, z: L.z, labelY: L.h + 1.6, door: { x: L.x, z: L.z + L.d / 2 + 1.3 }, group: b };
    }
    // Детали: тележки у магазина, урна у дворницкой, столики у кафе
    const s = this.scene;
    const bin = cyl(0.3, 0.25, 0.8, '#2e7d32', 8, 7, 0.4, -22.6); s.add(bin);
    const broom = new THREE.Group(); broom.add(cyl(0.03, 0.03, 1.6, '#a0703f', 5, 0, 0.8, 0)); broom.add(box(0.4, 0.3, 0.1, '#c8a060', 0, 0.1, 0));
    broom.position.set(1.4, 0, -23); broom.rotation.z = 0.2; s.add(broom);
    for (let i = 0; i < 2; i++) {
      const tx = 34 + i * 6, tz = -21.6;
      s.add(cyl(0.6, 0.6, 0.06, '#fff', 10, tx, 0.75, tz)); s.add(cyl(0.05, 0.05, 0.75, '#333', 5, tx, 0.37, tz));
      s.add(box(0.4, 0.05, 0.4, '#d84315', tx - 0.9, 0.45, tz)); s.add(box(0.4, 0.05, 0.4, '#d84315', tx + 0.9, 0.45, tz));
      const umb = cone(1.3, 0.5, '#ffcc80', 8, tx, 2.2, tz); s.add(umb); s.add(cyl(0.03, 0.03, 2, '#666', 4, tx, 1.2, tz));
    }
    // мешки с песком у склада
    for (let i = 0; i < 3; i++) s.add(box(0.7, 0.35, 0.45, '#c2a878', -17.6, 0.18 + (i === 2 ? 0.35 : 0), 7.6 + (i % 2) * 0.5));
  },

  buildPark: function () {
    const s = this.scene;
    // Парк: x -42..-18, z 4..26
    const grass = new THREE.Mesh(new THREE.BoxGeometry(24, 0.04, 22), mat('#6f9b4a'));
    grass.position.set(-30, 0.02, 15); grass.receiveShadow = true; s.add(grass); this.parkGrass = grass;
    const pathA = new THREE.Mesh(new THREE.BoxGeometry(24, 0.06, 2), PATH_MAT); pathA.position.set(-30, 0.04, 15); pathA.receiveShadow = true; s.add(pathA);
    const pathB = new THREE.Mesh(new THREE.BoxGeometry(2, 0.06, 22), PATH_MAT); pathB.position.set(-30, 0.041, 15); pathB.receiveShadow = true; s.add(pathB);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 0.065, 20), PATH_MAT); ring.position.set(-30, 0.042, 15); s.add(ring);
    // фонтан
    s.add(cyl(1.6, 1.8, 0.5, '#9e9e9e', 12, -30, 0.25, 15)); s.add(cyl(1.4, 1.4, 0.1, '#5dade2', 12, -30, 0.48, 15));
    s.add(cyl(0.2, 0.3, 1.2, '#9e9e9e', 8, -30, 0.8, 15));
    this.addRect(-31.9, 13.1, -28.1, 16.9);
    const benches = [[-35, 12.2, 0], [-25, 17.8, Math.PI], [-27.2, 22, Math.PI / 2], [-32.8, 9, -Math.PI / 2]];
    for (const b of benches) { const o = makeBench(); o.position.set(b[0], 0, b[1]); o.rotation.y = b[2]; s.add(o); this.addRect(b[0] - 1, b[1] - 1, b[0] + 1, b[1] + 1); }
    const trees = [[-38, 7], [-40, 12], [-37, 20], [-40, 24], [-34, 24], [-24, 24], [-21, 20], [-23, 11.5], [-36, 17.5], [-26, 6]];
    for (const t of trees) { const tr = makeTree(Math.random() < 0.3 ? 'pine' : 'leaf'); tr.position.set(t[0], 0, t[1]); s.add(tr); this.addRect(t[0] - 0.6, t[1] - 0.6, t[0] + 0.6, t[1] + 0.6); }
  },

  buildDecor: function () {
    const s = this.scene;
    // Соседские дома
    const houses = [
      [-48, -28, '#c7b299', '#6d4c41'], [-36, -30, '#b0bec5', '#455a64'], [14, -30, '#d7ccc8', '#795548'],
      [-50, 30, '#ffe0b2', '#8d6e63'], [-12, 32, '#cfd8dc', '#546e7a'], [6, 32, '#f8bbd0', '#6a1b9a'],
      [60, 8, '#dcedc8', '#33691e'], [62, 26, '#ffecb3', '#bf360c'], [-56, 2, '#e1bee7', '#4a148c'], [-55, -5 - 30, '#c5cae9', '#283593']
    ];
    for (const h of houses) {
      const b = makeBuilding({ w: 6, d: 5, h: 3, wall: h[2], roof: 'gable', roofColor: h[3], roofH: 1.8, winCount: 2 });
      b.position.set(h[0], 0, h[1]); s.add(b);
      this.addRect(h[0] - 3.4, h[1] - 2.9, h[0] + 3.4, h[1] + 2.9);
    }
    // Деревья (с фиксированным «случайным» разбросом)
    let seed = 7;
    const rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    let placed = 0, tries = 0;
    while (placed < 70 && tries < 2000) {
      tries++;
      const x = -75 + rnd() * 150, z = -70 + rnd() * 140;
      if (Math.abs(z + 14) < 6 || Math.abs(x - 22) < 6) continue;
      if (x > -11 && x < 11 && z > -10 && z < 11) continue; // участок
      if (x > -43 && x < -17 && z > 3 && z < 27) continue; // парк
      let bad = false;
      for (const r of this.staticRects) if (x > r[0] - 2 && x < r[2] + 2 && z > r[1] - 2 && z < r[3] + 2) { bad = true; break; }
      if (bad) continue;
      // не загораживать двери
      for (const id in this.locs) { const d = this.locs[id].door; if (Math.hypot(d.x - x, d.z - z) < 5) bad = true; }
      if (bad) continue;
      const t = makeTree(rnd() < 0.35 ? 'pine' : 'leaf'); t.position.set(x, 0, z); s.add(t);
      this.addRect(x - 0.6, z - 0.6, x + 0.6, z + 0.6);
      placed++;
    }
    // кусты у участка
    for (let i = 0; i < 6; i++) s.add(ico(0.6, i % 2 ? '#4f7d32' : '#5d8a3a', -11 + (i % 2) * 0.5, 0.4, -6 + i * 3));
  },

  buildSnow: function () {
    const n = 2500, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 80; pos[i * 3 + 1] = Math.random() * 30; pos[i * 3 + 2] = (Math.random() - 0.5) * 80; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.snow = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.18, transparent: true, opacity: 0.85 }));
    this.snow.visible = false; this.snow.frustumCulled = false;
    this.scene.add(this.snow);
  },

  refreshInteractables: function () {
    const list = [];
    this.scene.traverse(function (o) { if (o.isMesh && o.userData.locId) list.push(o); });
    this.interactables = list;
  },

  /* ---------- Освещение по времени суток ---------- */
  daylight: function (t) {
    if (t < 5 || t >= 21) return 0;
    if (t < 7) return (t - 5) / 2;
    if (t < 19) return 1;
    return 1 - (t - 19) / 2;
  },
  updateTime: function (t, target, dt) {
    const dl = this.daylight(t);
    const night = new THREE.Color(0x0b1230), day = new THREE.Color(this.season === 1 ? 0xc5d6e6 : 0xa6d4f2), dusk = new THREE.Color(0xf09a5e);
    const sky = night.clone().lerp(day, dl);
    const duskAmt = Math.max(0, 1 - Math.abs(t - 6) / 1.3) + Math.max(0, 1 - Math.abs(t - 19.8) / 1.5);
    sky.lerp(dusk, Math.min(0.55, duskAmt * 0.55));
    this.scene.background.copy(sky); this.scene.fog.color.copy(sky);
    this.sun.intensity = 0.16 + 0.68 * dl;
    this.sun.color.setRGB(0.6 + 0.4 * dl, 0.68 + 0.3 * dl, 0.95 - 0.1 * dl);
    const az = (t - 6) / 12 * Math.PI;
    const tx = target ? target.x : 0, tz = target ? target.z : 0;
    if (dl > 0) this.sun.position.set(tx - Math.cos(az) * 40, 12 + Math.max(0, Math.sin(az)) * 45, tz + 22);
    else this.sun.position.set(tx + 20, 50, tz + 30);
    this.sun.target.position.set(tx, 0, tz);
    this.hemi.intensity = 0.28 + 0.3 * dl;
    const n = 1 - dl;
    WIN_MAT.emissiveIntensity = n * 0.9;
    LAMP_MAT.emissiveIntensity = n * 1.6;
    for (const l of this.lampLights) l.intensity = n * 1.3;
    const sc = 0.55 + 0.45 * dl;
    for (const m of SIGN_MATS) m.color.setRGB(sc, sc, sc);
    if (this.campfire) {
      this.homeLight.intensity = (0.6 + n * 1.6) * (0.85 + Math.random() * 0.15);
      for (const f of this.campfire.userData.flames) f.scale.y = 0.85 + Math.random() * 0.3;
    } else this.homeLight.intensity = n * 1.2;
    // снег
    if (this.snow.visible && dt) {
      const p = this.snow.geometry.attributes.position.array;
      for (let i = 0; i < p.length; i += 3) {
        p[i + 1] -= dt * 3; p[i] += Math.sin(p[i + 1] + i) * dt * 0.3;
        if (p[i + 1] < 0) { p[i + 1] = 28; }
      }
      this.snow.geometry.attributes.position.needsUpdate = true;
      this.snow.position.set(tx, 0, tz);
    }
  },

  setSeason: function (season) {
    if (this.season === season) return;
    this.season = season;
    // 0 осень, 1 зима, 2 весна, 3 лето
    const ground = ['#7d8b4a', '#e6edf2', '#6fae4f', '#5f9e3f'][season];
    const fol = ['#c8742a', '#e8eef2', '#8cc84b', '#4f8f2f'][season];
    const fol2 = ['#d9a32e', '#dfe8ee', '#a6d65b', '#5fa83a'][season];
    const pine = ['#2f5d3a', '#3d6b4a', '#2f6d3a', '#2a5d35'][season];
    GROUND_MAT.color.set(ground); FOLIAGE_MAT.color.set(fol); FOLIAGE_MAT2.color.set(fol2); PINE_MAT.color.set(pine);
    PATH_MAT.color.set(season === 1 ? '#bcd8e8' : '#c9b68a');
    if (this.parkGrass) this.parkGrass.material.color.set(season === 1 ? '#eef3f6' : season === 0 ? '#86904e' : '#6f9b4a');
    this.snow.visible = season === 1;
  },

  /* ---------- Сетка проходимости и поиск пути (A*) ---------- */
  GMIN: -80, GN: 160,
  rebuildGrid: function () {
    const N = this.GN, g = this.grid = new Uint8Array(N * N);
    const rects = this.staticRects.concat(this.homeRects);
    for (const r of rects) {
      const x1 = Math.max(0, Math.floor(r[0] - this.GMIN)), x2 = Math.min(N - 1, Math.ceil(r[2] - this.GMIN) - 1);
      const z1 = Math.max(0, Math.floor(r[1] - this.GMIN)), z2 = Math.min(N - 1, Math.ceil(r[3] - this.GMIN) - 1);
      for (let z = z1; z <= z2; z++) for (let x = x1; x <= x2; x++) g[z * N + x] = 1;
    }
    // края карты
    for (let i = 0; i < N; i++) { g[i] = g[(N - 1) * N + i] = g[i * N] = g[i * N + N - 1] = 1; }
  },
  cell: function (v) { return Math.max(0, Math.min(this.GN - 1, Math.floor(v - this.GMIN))); },
  blocked: function (cx, cz) { return cx < 0 || cz < 0 || cx >= this.GN || cz >= this.GN || this.grid[cz * this.GN + cx] === 1; },
  walkable: function (x, z) { return !this.blocked(this.cell(x), this.cell(z)); },
  nearestFree: function (cx, cz) {
    if (!this.blocked(cx, cz)) return [cx, cz];
    for (let r = 1; r < 20; r++)
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) !== r && Math.abs(dz) !== r) continue;
        if (!this.blocked(cx + dx, cz + dz)) return [cx + dx, cz + dz];
      }
    return [cx, cz];
  },
  lineFree: function (x1, z1, x2, z2) {
    const d = Math.hypot(x2 - x1, z2 - z1), steps = Math.ceil(d / 0.3);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, x = x1 + (x2 - x1) * t, z = z1 + (z2 - z1) * t;
      if (!this.walkable(x, z) || !this.walkable(x + 0.3, z) || !this.walkable(x - 0.3, z) || !this.walkable(x, z + 0.3) || !this.walkable(x, z - 0.3)) return false;
    }
    return true;
  },
  findPath: function (sx, sz, tx, tz) {
    const N = this.GN;
    const s = this.nearestFree(this.cell(sx), this.cell(sz));
    const t = this.nearestFree(this.cell(tx), this.cell(tz));
    const tBlockedOrig = this.blocked(this.cell(tx), this.cell(tz));
    const goalX = tBlockedOrig ? t[0] + this.GMIN + 0.5 : tx, goalZ = tBlockedOrig ? t[1] + this.GMIN + 0.5 : tz;
    if (this.lineFree(sx, sz, goalX, goalZ)) return [{ x: goalX, z: goalZ }];
    const start = s[1] * N + s[0], goal = t[1] * N + t[0];
    const gS = new Float32Array(N * N).fill(1e9), came = new Int32Array(N * N).fill(-1), closed = new Uint8Array(N * N);
    const heap = []; // [f, idx]
    function push(f, i) { heap.push([f, i]); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; const tmp = heap[p]; heap[p] = heap[k]; heap[k] = tmp; k = p; } }
    function pop() { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = k * 2 + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; const tmp = heap[m]; heap[m] = heap[k]; heap[k] = tmp; k = m; } } return top; }
    const h = function (i) { const x = i % N, z = (i / N) | 0; const dx = Math.abs(x - t[0]), dz = Math.abs(z - t[1]); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
    gS[start] = 0; push(h(start), start);
    const dirs = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
    let found = false, iter = 0;
    while (heap.length && iter < 40000) {
      iter++;
      const cur = pop()[1];
      if (cur === goal) { found = true; break; }
      if (closed[cur]) continue; closed[cur] = 1;
      const cx = cur % N, cz = (cur / N) | 0;
      for (const d of dirs) {
        const nx = cx + d[0], nz = cz + d[1];
        if (this.blocked(nx, nz)) continue;
        if (d[0] && d[1] && (this.blocked(cx + d[0], cz) || this.blocked(cx, cz + d[1]))) continue;
        const ni = nz * N + nx, ng = gS[cur] + d[2];
        if (ng < gS[ni]) { gS[ni] = ng; came[ni] = cur; push(ng + h(ni), ni); }
      }
    }
    if (!found) return [{ x: goalX, z: goalZ }];
    const cells = [];
    for (let c = goal; c !== -1 && c !== start; c = came[c]) cells.push(c);
    cells.reverse();
    const pts = cells.map(c => ({ x: (c % N) + this.GMIN + 0.5, z: ((c / N) | 0) + this.GMIN + 0.5 }));
    pts[pts.length - 1] = { x: goalX, z: goalZ };
    // сглаживание пути
    const out = []; let ax = sx, az = sz, i = 0;
    while (i < pts.length) {
      let j = pts.length - 1;
      while (j > i && !this.lineFree(ax, az, pts[j].x, pts[j].z)) j--;
      out.push(pts[j]); ax = pts[j].x; az = pts[j].z; i = j + 1;
    }
    return out;
  }
};
