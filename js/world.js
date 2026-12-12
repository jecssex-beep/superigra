'use strict';
/* ============================================================
   Игровой мир: город, освещение, время суток, сезоны, прохожие
   ============================================================ */

const World = {
  scene: null, sun: null, hemi: null, homeLight: null, lampPool: [], lamps: [], glows: [],
  locs: {}, staticRects: [], homeRects: [], interactables: [], npcs: [],
  homeGroup: null, campfire: null, snow: null, season: -1,
  deliveryPoints: [],

  // Места на карте: x,z — центр здания; дверь смотрит на +z
  LOCS: {
    shop: { name: 'Универмаг «Семья»', icon: '🛒', x: -22, z: -30, w: 16, d: 10, h: 5.2, wall: '#f0e2c4', roofColor: '#b04a3a', sign: 'УНИВЕРМАГ «СЕМЬЯ»', signBg: '#2e7d32', signFg: '#fff', awning: '#2e7d32', winCount: 5, glassDoor: true, floors: 1, winW: 1.8 },
    janitor: { name: 'Дворницкая', icon: '🧹', x: 4, z: -25, w: 4.5, d: 3.6, h: 2.9, wall: '#9aa7b0', roofColor: '#4a4f55', sign: 'ДВОРНИК', signBg: '#ffb300', signFg: '#333', winCount: 1 },
    courier: { name: 'Курьерская служба «Быстро»', icon: '📦', x: 6, z: -38, w: 8, d: 6, h: 3.6, wall: '#ffe082', roofColor: '#e65100', sign: 'КУРЬЕР «БЫСТРО»', signBg: '#e65100', signFg: '#fff', awning: '#ef6c00' },
    cafe: { name: 'Кафе «Уют»', icon: '☕', x: 38, z: -27, w: 8, d: 6, h: 3.8, wall: '#c98d6a', roofColor: '#5a3b2b', sign: 'КАФЕ «УЮТ»', signBg: '#4e342e', signFg: '#ffe0b2', awning: '#d84315', glassDoor: true },
    office: { name: 'Бизнес-центр', icon: '🏢', x: 60, z: -30, w: 10, d: 8, h: 12, wall: '#8fa4b8', roofColor: '#3d4a57', sign: 'БИЗНЕС-ЦЕНТР', signBg: '#1a237e', signFg: '#fff', winCount: 4, signY: 2.9, glassDoor: true, trim: '#cfd8dc' },
    warehouse: { name: 'Склад «Логистик»', icon: '🏭', x: 40, z: -46, w: 14, d: 9, h: 6, wall: '#90a4ae', roofColor: '#546e7a', sign: 'СКЛАД', signBg: '#37474f', signFg: '#ffca28', winCount: 3, floors: 1 },
    carwash: { name: 'Автомойка «Блеск»', icon: '🚿', x: -48, z: -26, w: 9, d: 6, h: 3.6, wall: '#4fc3f7', roofColor: '#0277bd', sign: 'АВТОМОЙКА', signBg: '#0277bd', signFg: '#fff', winCount: 2 },
    park: { name: 'Парк (склад песка)', icon: '❄️', x: -20, z: 8, w: 2.6, d: 2.4, h: 2.3, wall: '#7d6a4f', roofColor: '#3e4a3a', sign: 'ПЕСОК', signBg: '#795548', signFg: '#fff', signY: 1.9, winCount: 0, sideWin: false },
    canteen: { name: 'Столовая', icon: '🍽️', x: 38, z: 4, w: 9, d: 7, h: 3.6, wall: '#d7d0c4', roofColor: '#6d6d6d', sign: 'СТОЛОВАЯ', signBg: '#fff', signFg: '#c62828', winCount: 3 },
    restaurant: { name: 'Ресторан «Вкусно»', icon: '👩‍🍳', x: 38, z: 27, w: 10, d: 8, h: 4.4, wall: '#f1e3c6', roofColor: '#8e2b2b', roof: 'gable', sign: 'РЕСТОРАН «ВКУСНО»', signBg: '#8e2b2b', signFg: '#ffd54f', awning: '#8e2b2b', winCount: 3, glassDoor: true },
    florist: { name: 'Цветы «Ромашка»', icon: '💐', x: -4, z: 20, w: 6, d: 5, h: 3.2, wall: '#f8bbd0', roofColor: '#ad1457', sign: 'ЦВЕТЫ', signBg: '#ad1457', signFg: '#fff', awning: '#ec407a', glassDoor: true },
    kindergarten: { name: 'Детский сад «Солнышко»', icon: '🧸', x: 9, z: 19, w: 8, d: 6, h: 3.4, wall: '#fff3b0', roofColor: '#ef6c00', roof: 'gable', roofH: 1.6, sign: 'ДЕТСКИЙ САД', signBg: '#ef6c00', signFg: '#fff', winCount: 3 },
    school: { name: 'Школа № 1', icon: '🏫', x: 54, z: -4, w: 12, d: 7, h: 7, floors: 2, wall: '#e8c9a0', roofColor: '#7b3f2a', sign: 'ШКОЛА № 1', signBg: '#1565c0', signFg: '#fff', winCount: 4, trim: '#fafafa' },
    atelier: { name: 'Ателье «Иголка»', icon: '🧵', x: 8, z: 32, w: 7, d: 5, h: 3.4, wall: '#d1c4e9', roofColor: '#4527a0', roof: 'gable', roofH: 1.4, sign: 'АТЕЛЬЕ', signBg: '#4527a0', signFg: '#fff' }
  },
  STOPS: [
    { id: 'bus_home', name: 'Участок №7', x: -7, z: -8.4, side: 'S' },
    { id: 'bus_park', name: 'Парк', x: -40, z: -8.4, side: 'S' },
    { id: 'bus_shop', name: 'Универмаг', x: -17, z: -19.6, side: 'N' },
    { id: 'bus_office', name: 'Бизнес-центр', x: 54, z: -19.6, side: 'N' },
    { id: 'bus_canteen', name: 'Столовая', x: 27.6, z: 0, side: 'E' }
  ],

  init: function () {
    const s = this.scene = new THREE.Scene();
    s.fog = new THREE.Fog(0x0a1028, 80, 220);
    this.static = new THREE.Group(); s.add(this.static);
    this.touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

    this.sky = makeSky(); s.add(this.sky);
    this.hemi = new THREE.HemisphereLight(0xbfd8ff, 0x55603a, 0.6); s.add(this.hemi);
    const sun = this.sun = new THREE.DirectionalLight(0xfff1d6, 1);
    sun.castShadow = true;
    const ms = this.touch ? 1024 : 2048;
    sun.shadow.mapSize.set(ms, ms);
    const sc = sun.shadow.camera; sc.left = -42; sc.right = 42; sc.top = 42; sc.bottom = -42; sc.near = 1; sc.far = 180;
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04; sun.shadow.radius = 3;
    s.add(sun); s.add(sun.target);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), GROUND_MAT);
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; s.add(ground);

    this.nav = new NavGrid(-80, -80, 160, 160, 1);
    this.nav.hazardFn = (x, z) => Traffic.hazardCell(x, z, 0.5);

    Traffic.init(s);
    this.buildRoads();
    this.buildPlot();
    this.buildLocations();
    this.buildStops();
    this.buildBooths();
    this.buildPark();
    this.buildDecor();
    this.buildLampLights();
    this.buildSnow();
    mergeStatic(this.static);
    this.buildNPCs();
    this.rebuildGrid();
    this.findDarkSpots();
  },

  // Перед входом в каждое здание — свободная полоса до тротуара (без кустов, скамеек, машин)
  nearDoor: function (x1, z1, x2, z2) {
    for (const id in this.LOCS) {
      const L = this.LOCS[id], d = { x: L.x, z: L.z + L.d / 2 + 1.4 };
      if (x2 > d.x - 2.6 && x1 < d.x + 2.6 && z2 > d.z - 1.6 && z1 < d.z + 6.5) return true;
    }
    return false;
  },
  addRect: function (x1, z1, x2, z2, list) { (list || this.staticRects).push([Math.min(x1, x2), Math.min(z1, z2), Math.max(x1, x2), Math.max(z1, z2)]); },
  add: function (o, x, z, ry) { if (x !== undefined) o.position.set(x, o.position.y, z); if (ry) o.rotation.y = ry; this.static.add(o); return o; },
  hitBox: function (id, x, y, z, w, h, d) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false }));
    m.position.set(x, y, z); m.userData.locId = id; this.scene.add(m);
    return m;
  },

  buildRoads: function () {
    const st = this.static;
    const asphalt = mat('#4a4c52', { roughness: 0.95 }), walk = mat('#b8b2a8'), curb = mat('#d6d2ca');
    const flat = (w, d, m, x, z, y, h) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h || 0.06, d), m); o.position.set(x, y || 0.03, z); o.receiveShadow = true; st.add(o); return o; };
    flat(500, 6, asphalt, 0, -14);
    flat(6, 500, asphalt, 22, 0, 0.032);
    // тротуары с бордюром
    flat(500, 1.6, walk, 0, -17.8, 0.08, 0.16); flat(500, 1.6, walk, 0, -10.2, 0.08, 0.16);
    flat(1.6, 500, walk, 18.2, 0, 0.081, 0.16); flat(1.6, 500, walk, 25.8, 0, 0.081, 0.16);
    flat(500, 0.18, curb, 0, -17.05, 0.1, 0.2); flat(500, 0.18, curb, 0, -10.95, 0.1, 0.2);
    flat(0.18, 500, curb, 18.95, 0, 0.1, 0.2); flat(0.18, 500, curb, 25.05, 0, 0.1, 0.2);
    // перекрёсток поверх
    flat(6, 6, asphalt, 22, -14, 0.11, 0.2);
    const white = mat('#eeeeee'), yellow = mat('#f2c94c');
    for (let x = -240; x < 240; x += 4) if (x < 13 || x > 31) if (Math.abs(x - 4) > 3 && Math.abs(x + 26) > 3) flat(2, 0.16, white, x, -14, 0.065);
    for (let z = -240; z < 240; z += 4) if (z < -23 || z > -5) if (Math.abs(z - 12) > 3) flat(0.16, 2, white, 22, z, 0.066);
    // края проезжей части
    flat(500, 0.1, yellow, 0, -11.3, 0.064); flat(500, 0.1, yellow, 0, -16.7, 0.064);
    // стоп-линии
    for (const c of Traffic.crosswalks) {
      if (c.road === 'A') { flat(0.2, 2.8, white, c.x1 - 0.6, -12.5, 0.068); flat(0.2, 2.8, white, c.x2 + 0.6, -15.5, 0.068); }
      else { flat(2.8, 0.2, white, 23.5, c.z2 + 0.6, 0.068); flat(2.8, 0.2, white, 20.5, c.z1 - 0.6, 0.068); }
    }
    // фонари вдоль дорог
    const lp = [];
    for (let x = -66; x <= 74; x += 14) { if (Math.abs(x - 22) > 6) { lp.push([x, -19.0, Math.PI / 2]); lp.push([x + 7, -9.0, -Math.PI / 2]); } }
    for (let z = -60; z <= 60; z += 14) { if (Math.abs(z + 14) > 7) { lp.push([27, z, Math.PI]); lp.push([17, z + 7, 0]); } }
    lp.push([-7, 7, -Math.PI / 2]); lp.push([7.5, 7, Math.PI / 2]);
    // фонарь не загораживает вход: сдвигаем вдоль тротуара в ближайшую свободную сторону (с запасом)
    for (const p of lp) { const bad = x => this.nearDoor(x - 1, p[1] - 0.3, x + 1, p[1] + 0.3); if (!bad(p[0])) continue; for (let k = 0.5; k <= 8; k += 0.5) { if (!bad(p[0] - k)) { p[0] -= k; break; } if (!bad(p[0] + k)) { p[0] += k; break; } } }
    for (const p of lp) {
      const l = makeLamp(); l.rotation.y = p[2]; this.add(l, p[0], p[1]);
      this.addRect(p[0] - 0.3, p[1] - 0.3, p[0] + 0.3, p[1] + 0.3);
      const b = l.userData.bulb.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), p[2]);
      const pos = new THREE.Vector3(p[0] + b.x, b.y, p[1] + b.z);
      this.lamps.push(pos);
      const gl = makeGlow(2.6); gl.position.copy(pos); this.scene.add(gl); this.glows.push(gl);
    }
    // опоры светофоров — препятствия
    for (const p of [[13.8, -10.3], [30.2, -17.7], [25.7, -5.8], [18.3, -22.2], [1.8, -10.3], [6.2, -17.7], [-28.2, -10.3], [-23.8, -17.7], [25.7, 14.2], [18.3, 9.8]]) this.addRect(p[0] - 0.2, p[1] - 0.2, p[0] + 0.2, p[1] + 0.2);
  },

  buildLampLights: function () {
    const n = this.touch ? 4 : 7;
    for (let i = 0; i < n; i++) {
      const pl = new THREE.PointLight(0xffc98a, 0, 16, 1.6);
      this.scene.add(pl); this.lampPool.push(pl);
    }
  },

  buildPlot: function () {
    const st = this.static;
    const dirt = new THREE.Mesh(new THREE.BoxGeometry(18, 0.05, 17), mat('#7d6545'));
    dirt.position.set(0, 0.025, 0.5); dirt.receiveShadow = true; st.add(dirt);
    const corners = [[-9, -8], [9, -8], [9, 9], [-9, 9]];
    for (const c of corners) st.add(box(0.12, 0.7, 0.12, '#8b6b45', c[0], 0.35, c[1]));
    for (let i = 0; i < 4; i++) {
      const a = corners[i], b = corners[(i + 1) % 4];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const r = box(len, 0.02, 0.02, '#d9d2c0', (a[0] + b[0]) / 2, 0.6, (a[1] + b[1]) / 2);
      r.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); r.castShadow = false; st.add(r);
    }
    st.add(box(0.1, 1.2, 0.1, '#6b4a2b', -7.5, 0.6, 9.4));
    const sg = makeSign('УЧАСТОК № 7', 1.6, 0.6, '#f3ead8', '#5a3d2b'); sg.position.set(-7.5, 1.3, 9.46); st.add(sg);
    this.addRect(-7.7, 9.2, -7.3, 9.6);
    // тропинка от участка к тротуару
    const path = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.04, 1.6), PATH_MAT); path.position.set(0, 0.03, -8.9); st.add(path);

    this.homeGroup = new THREE.Group(); this.homeGroup.position.set(0, 0, -1); this.scene.add(this.homeGroup);
    this.homeLight = new THREE.PointLight(0xffa64d, 0, 14, 1.5); this.homeLight.position.set(2.5, 1.2, 3.2); this.scene.add(this.homeLight);
    this.homeHit = this.hitBox('home', 0, 1, -1, 3, 2, 3);
    this.locs.home = { id: 'home', name: 'Мой участок', icon: '🏠', x: 0, z: -1, labelY: 3, door: { x: 0, z: 2 } };
  },

  // Перестроить модель дома под этап и мебель
  setHome: function (stage, furniture) {
    const hg = this.homeGroup;
    while (hg.children.length) hg.remove(hg.children[0]);
    this.campfire = null;
    const dims = HOUSE_DIMS[stage];
    if (stage > 0) {
      hg.add(buildHouseModel(stage));
      const slots = FURNITURE_SLOTS[stage] || {};
      for (const id in furniture) {
        if (!furniture[id] || !slots[id]) continue;
        const f = buildFurniture(id);
        f.position.set(slots[id][0], 0, slots[id][1]); f.rotation.y = slots[id][2] || 0;
        hg.add(f);
      }
    } else {
      const b = makeBelongings(); b.position.set(0, 0, 1); hg.add(b);
    }
    if (stage >= 1 && stage <= 2) {
      const cf = makeCampfire(); cf.position.set(2.5, 0, 3.2); hg.add(cf); this.campfire = cf;
    }
    // зона клика по дому
    const hw = stage > 0 ? dims.w : 2.5, hd = stage > 0 ? dims.d : 2.5, hh = stage >= 6 ? 8 : stage >= 3 ? 4 : 2.5;
    this.homeHit.scale.set(hw / 3, hh / 2, hd / 3);
    this.homeHit.position.set(0, hh / 2, stage > 0 ? -1 : 0);
    const door = stage > 0 ? dims.d / 2 + 1.5 : 2.2;
    this.locs.home.door = { x: 0, z: -1 + door };
    this.locs.home.labelY = stage > 0 ? (stage >= 6 ? 8.5 : stage >= 3 ? 5 : 3) : 1.6;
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
      this.add(b, L.x, L.z);
      this.addRect(L.x - L.w / 2 - 0.4, L.z - L.d / 2 - 0.4, L.x + L.w / 2 + 0.4, L.z + L.d / 2 + 0.4);
      this.hitBox(id, L.x, L.h / 2, L.z, L.w + 0.4, L.h + 1, L.d + 0.4);
      this.locs[id] = { id: id, name: L.name, icon: L.icon, x: L.x, z: L.z, labelY: L.h + 1.8, door: { x: L.x, z: L.z + L.d / 2 + 1.4 } };
    }
    const st = this.static;
    // Детали у зданий
    st.add(cyl(0.3, 0.25, 0.8, '#2e7d32', 8, 7, 0.4, -22.6));
    const broom = new THREE.Group(); broom.add(cyl(0.03, 0.03, 1.6, '#a0703f', 5, 0, 0.8, 0)); broom.add(box(0.4, 0.3, 0.1, '#c8a060', 0, 0.1, 0));
    broom.position.set(1.4, 0, -23); broom.rotation.z = 0.2; st.add(broom);
    for (let i = 0; i < 2; i++) {
      const tx = 33 + i * 10, tz = -21.6;
      st.add(cyl(0.6, 0.6, 0.06, '#fff', 10, tx, 0.75, tz)); st.add(cyl(0.05, 0.05, 0.75, '#333', 5, tx, 0.37, tz));
      st.add(box(0.4, 0.05, 0.4, '#d84315', tx - 0.9, 0.45, tz)); st.add(box(0.4, 0.05, 0.4, '#d84315', tx + 0.9, 0.45, tz));
      st.add(cone(1.3, 0.5, '#ffcc80', 8, tx, 2.2, tz)); st.add(cyl(0.03, 0.03, 2, '#666', 4, tx, 1.2, tz));
      this.addRect(tx - 1.2, tz - 0.6, tx + 1.2, tz + 0.6);
    }
    for (let i = 0; i < 3; i++) st.add(box(0.7, 0.35, 0.45, '#c2a878', -17.6, 0.18 + (i === 2 ? 0.35 : 0), 7.6 + (i % 2) * 0.5));
    // курьерские мопеды
    for (let i = 0; i < 2; i++) { const m = makeVehicle('moped'); m.position.set(10.5 + i * 1.1, 0, -34); this.add(m); }
    // автомойка: навес и шланги
    st.add(box(5, 0.2, 6.4, '#0277bd', -56, 3.2, -26)); for (const p of [[-58.3, -28.9], [-53.7, -28.9], [-58.3, -23.1], [-53.7, -23.1]]) st.add(box(0.2, 3.2, 0.2, '#555', p[0], 1.6, p[1]));
    const wc = makeCar('#c62828', 'sedan'); wc.position.set(-56, 0, -26); wc.rotation.y = Math.PI / 2; this.add(wc);
    this.addRect(-58.6, -29.2, -53.4, -22.8);
    // склад: ящики и погрузчик
    for (let i = 0; i < 5; i++) st.add(box(1.1, 1.1, 1.1, '#a1887f', 43.5 + i * 1.3, 0.55, -40.2));
    st.add(box(1.1, 1.1, 1.1, '#a1887f', 44.5, 1.65, -40.2));
    this.addRect(42.8, -40.9, 49.6, -39.5);
    // цветочный: вёдра с цветами
    for (let i = 0; i < 4; i++) { st.add(cyl(0.22, 0.18, 0.4, '#90a4ae', 8, -7.5 + i * 0.6, 0.2, 23)); st.add(sph(0.22, ['#e53935', '#fdd835', '#ec407a', '#fff'][i], -7.5 + i * 0.6, 0.55, 23, 8, 6)); }
    // точки доставки — двери жилых домов
  },

  buildStops: function () {
    for (const sp of this.STOPS) {
      const g = makeBusStop(sp.name);
      let ry = 0, doorX = sp.x, doorZ = sp.z;
      if (sp.side === 'S') { ry = Math.PI; doorZ = -10.2; }      // навес смотрит на дорогу (-z)
      else if (sp.side === 'N') { ry = 0; doorZ = -17.8; }
      else { ry = -Math.PI / 2; doorX = 25.8; }
      this.add(g, sp.x, sp.z, ry);
      if (sp.side === 'E') this.addRect(sp.x - 0.8, sp.z - 1.7, sp.x + 0.9, sp.z + 1.7); else this.addRect(sp.x - 1.7, sp.z - 0.8, sp.x + 1.7, sp.z + 0.9);
      if (sp.side === 'E') this.hitBox(sp.id, sp.x, 1.3, sp.z, 1.6, 2.8, 3.4); else this.hitBox(sp.id, sp.x, 1.3, sp.z, 3.4, 2.8, 1.6);
      this.locs[sp.id] = { id: sp.id, name: 'Остановка «' + sp.name + '»', icon: '🚌', x: sp.x, z: sp.z, labelY: 3.6, door: { x: doorX + (sp.side === 'E' ? 0 : 1.2), z: doorZ + (sp.side === 'E' ? 1.2 : 0) }, bus: true, stopName: sp.name };
    }
  },

  buildPark: function () {
    const st = this.static;
    const grass = new THREE.Mesh(new THREE.BoxGeometry(24, 0.04, 22), GRASS_MAT);
    grass.position.set(-30, 0.02, 15); grass.receiveShadow = true; st.add(grass);
    const pa = new THREE.Mesh(new THREE.BoxGeometry(24, 0.06, 2), PATH_MAT); pa.position.set(-30, 0.04, 15); pa.receiveShadow = true; st.add(pa);
    const pb = new THREE.Mesh(new THREE.BoxGeometry(2, 0.06, 22), PATH_MAT); pb.position.set(-30, 0.041, 15); pb.receiveShadow = true; st.add(pb);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 0.065, 24), PATH_MAT); ring.position.set(-30, 0.042, 15); st.add(ring);
    st.add(cyl(1.6, 1.8, 0.5, '#9e9e9e', 16, -30, 0.25, 15)); st.add(cyl(1.4, 1.4, 0.1, '#5dade2', 16, -30, 0.48, 15));
    st.add(cyl(0.2, 0.3, 1.2, '#9e9e9e', 8, -30, 0.8, 15)); st.add(cyl(0.6, 0.4, 0.15, '#9e9e9e', 10, -30, 1.4, 15));
    this.addRect(-31.9, 13.1, -28.1, 16.9);
    const benches = [[-35, 12.2, 0], [-25, 17.8, Math.PI], [-27.2, 22, Math.PI / 2], [-32.8, 9, -Math.PI / 2]];
    for (const b of benches) { this.add(makeBench(), b[0], b[1], b[2]); this.addRect(b[0] - 1, b[1] - 1, b[0] + 1, b[1] + 1); }
    const trees = [[-38, 7], [-40, 12], [-37, 20], [-40, 24], [-34, 24], [-24, 24], [-21, 20], [-23, 11.5], [-36, 17.5], [-26, 6]];
    for (const t of trees) { this.add(makeTree(Math.random() < 0.3 ? 'pine' : 'leaf'), t[0], t[1]); this.addRect(t[0] - 0.6, t[1] - 0.6, t[0] + 0.6, t[1] + 0.6); }
    for (const f of [[-34, 18.5], [-26, 11.5]]) { this.add(makeFlowerBed(2.2, 1.2), f[0], f[1]); this.addRect(f[0] - 1.2, f[1] - 0.7, f[0] + 1.2, f[1] + 0.7); }
    // детская площадка
    st.add(box(1.6, 0.12, 0.5, '#e53935', -36, 1.1, 8)); st.add(box(0.1, 1.1, 0.1, '#555', -36.7, 0.55, 8)); st.add(box(0.1, 1.1, 0.1, '#555', -35.3, 0.55, 8));
    const slide = box(0.6, 0.06, 2.4, '#fdd835', -38.5, 0.75, 9); slide.rotation.x = 0.55; st.add(slide);
    this.addRect(-39, 7.4, -35, 10.2);
  },

  buildDecor: function () {
    // Жилые дома соседей
    const houses = [
      [-36, -30, '#c7b299', '#6d4c41'], [14, -30, '#d7ccc8', '#795548'], [-50, 30, '#ffe0b2', '#8d6e63'],
      [-12, 32, '#cfd8dc', '#546e7a'], [60, 8, '#dcedc8', '#33691e'], [62, 26, '#ffecb3', '#bf360c'],
      [-56, 2, '#e1bee7', '#4a148c'], [-55, -35, '#c5cae9', '#283593'], [-6, -46, '#ffccbc', '#8d4a2a'], [34, 40, '#f0f4c3', '#827717']
    ];
    for (const h of houses) {
      const b = makeBuilding({ w: 6, d: 5, h: 3, wall: h[2], roof: 'gable', roofColor: h[3], roofH: 1.8, winCount: 2 });
      this.add(b, h[0], h[1]);
      this.addRect(h[0] - 3.4, h[1] - 2.9, h[0] + 3.4, h[1] + 2.9);
      this.deliveryPoints.push({ x: h[0], z: h[1] + 3.8, name: 'дом' });
      this.add(makeBush(0.8), h[0] - 2.4, h[1] + 3.1); this.add(makeBush(0.8), h[0] + 2.4, h[1] + 3.1);
    }
    // Многоэтажки
    const blocks = [[-30, -52, '#b0bec5'], [-64, -52, '#d7ccc8'], [72, -55, '#ffe0b2'], [-68, 42, '#c5e1a5'], [70, 48, '#b3e5fc'], [-30, 50, '#f8bbd0'], [44, 52, '#d1c4e9']];
    for (const b of blocks) {
      const g = makeBuilding({ w: 12, d: 8, h: 13.5, floors: 5, wall: b[2], roofColor: '#616161', winCount: 4, trim: '#fafafa' });
      this.add(g, b[0], b[1]);
      this.addRect(b[0] - 6.4, b[1] - 4.4, b[0] + 6.4, b[1] + 4.4);
      this.deliveryPoints.push({ x: b[0], z: b[1] + 5.4, name: 'многоэтажка' });
    }
    // Припаркованные машины
    const parked = [[-28, -22.8, 0, '#1e88e5'], [-16, -22.8, 0, '#eeeeee'], [54, -24.2, 0, '#424242'], [66, -24.2, 0, '#c62828'], [44, 9.6, 0, '#43a047']];
    for (const p of parked) { if (this.nearDoor(p[0] - 2.3, p[1] - 1.1, p[0] + 2.3, p[1] + 1.1)) continue; const c = makeCar(p[3], pick(['sedan', 'old', 'sport'])); this.add(c, p[0], p[1], p[2]); this.addRect(p[0] - 2.3, p[1] - 1.1, p[0] + 2.3, p[1] + 1.1); }
    // Скамейки, урны, кусты, клумбы вдоль тротуаров
    for (let x = -60; x <= 70; x += 22) {
      if (Math.abs(x - 22) < 8 || Math.abs(x - 4) < 4 || Math.abs(x + 26) < 4) continue;
      if (!this.nearDoor(x + 2, -8.6, x + 4, -7.4)) { this.add(makeBench(), x + 3, -8.0, Math.PI); this.addRect(x + 2, -8.6, x + 4, -7.4); }
      if (!this.nearDoor(x + 4.7, -8.5, x + 5.3, -7.9)) { this.add(makeTrashBin(), x + 5, -8.2); this.addRect(x + 4.7, -8.5, x + 5.3, -7.9); }
    }
    for (let x = -68; x <= 74; x += 9) {
      if (Math.abs(x - 22) < 9) continue;
      if (x > -11 && x < 11) continue;
      if (this.nearDoor(x - 0.7, -20.8, x + 0.7, -19.6)) continue;
      this.add(makeBush(rnd(0.7, 1.0)), x, -20.2); this.addRect(x - 0.7, -20.8, x + 0.7, -19.6);
    }
    this.add(makeFlowerBed(3, 1.2), -12.5, -21.2); this.addRect(-14, -21.9, -11, -20.5);
    // Деревья (фиксированный «случайный» разброс)
    let seed = 7;
    const rr = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    let placed = 0, tries = 0;
    while (placed < 80 && tries < 3000) {
      tries++;
      const x = -76 + rr() * 152, z = -74 + rr() * 148;
      if (Math.abs(z + 14) < 7 || Math.abs(x - 22) < 7) continue;
      if (x > -11 && x < 11 && z > -10 && z < 11) continue;
      if (x > -43 && x < -17 && z > 3 && z < 27) continue;
      let bad = false;
      for (const r of this.staticRects) if (x > r[0] - 2 && x < r[2] + 2 && z > r[1] - 2 && z < r[3] + 2) { bad = true; break; }
      if (bad) continue;
      for (const id in this.locs) { const d = this.locs[id].door; if (Math.hypot(d.x - x, d.z - z) < 5) bad = true; }
      for (const d of this.deliveryPoints) if (Math.hypot(d.x - x, d.z - z) < 4) bad = true;
      if (bad) continue;
      this.add(makeTree(rr() < 0.35 ? 'pine' : 'leaf'), x, z);
      this.addRect(x - 0.6, z - 0.6, x + 0.6, z + 0.6);
      placed++;
    }
    for (let i = 0; i < 6; i++) this.add(makeBush(0.9), -11 + (i % 2) * 0.5, -6 + i * 3);
  },

  buildSnow: function () {
    const n = this.touch ? 1200 : 2500, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 80; pos[i * 3 + 1] = Math.random() * 30; pos[i * 3 + 2] = (Math.random() - 0.5) * 80; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.snow = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.18, transparent: true, opacity: 0.85 }));
    this.snow.visible = false; this.snow.frustumCulled = false;
    this.scene.add(this.snow);
  },

  BOOTHS: [[10, -8.2, 'S'], [-30, -19.8, 'N'], [40, -8.2, 'S'], [27.4, 18, 'E'], [-16, 10.5, 'P']],
  buildBooths: function () {
    this.BOOTHS.forEach((b, i) => {
      const g = makePhoneBooth();
      const ry = b[2] === 'S' ? Math.PI : b[2] === 'E' ? -Math.PI / 2 : 0;
      this.add(g, b[0], b[1], ry);
      this.addRect(b[0] - 0.7, b[1] - 0.7, b[0] + 0.7, b[1] + 0.7);
      const id = 'police' + i;
      this.hitBox(id, b[0], 1.3, b[1], 1.4, 2.8, 1.4);
      const door = b[2] === 'S' ? { x: b[0], z: -10.2 } : b[2] === 'N' ? { x: b[0], z: -17.8 } : b[2] === 'E' ? { x: 25.8, z: b[1] } : { x: b[0] + 1.6, z: b[1] };
      this.locs[id] = { id: id, name: 'Телефон полиции', icon: '☎️', x: b[0], z: b[1], labelY: 3.3, door: door, police: true };
    });
  },
  // Тёмные места вдали от фонарей — там прячутся злодеи
  findDarkSpots: function () {
    const out = [];
    for (let k = 0; k < 4000 && out.length < 160; k++) {
      const x = rnd(-72, 72), z = rnd(-70, 70);
      if (!this.nav.walkable(x, z) || Traffic.isRoad(x, z)) continue;
      if (x > -10 && x < 10 && z > -9 && z < 10) continue;
      let near = 99; for (const l of this.lamps) near = Math.min(near, Math.hypot(l.x - x, l.z - z));
      out.push({ x: x, z: z, dark: near > 10 });
    }
    this.darkSpots = out.filter(p => p.dark);
    this.anySpots = out;
  },
  litAt: function (x, z) { for (const l of this.lamps) if (Math.abs(l.x - x) < 8 && Math.hypot(l.x - x, l.z - z) < 8) return true; return false; },
  /* ---------- Прохожие на тротуарах ---------- */
  buildNPCs: function () {
    const segs = [
      ['x', -10.2, -70, 13], ['x', -10.2, 31, 75], ['x', -17.8, -70, 13], ['x', -17.8, 31, 75],
      ['z', 18.2, -75, -23], ['z', 18.2, -5, 75], ['z', 25.8, -75, -23], ['z', 25.8, -5, 75],
      ['x', 15, -41, -33], ['x', 15, -27, -19], ['z', -30, 18, 25]
    ];
    const n = this.touch ? 9 : 16;
    for (let i = 0; i < n; i++) {
      const sg = segs[i % segs.length];
      const p = makeNPC();
      const t = rnd(sg[2], sg[3]);
      if (sg[0] === 'x') p.position.set(t, 0.16, sg[1] + rnd(-0.4, 0.4)); else p.position.set(sg[1] + rnd(-0.4, 0.4), 0.16, t);
      if (sg[1] === 15 || sg[0] === 'z' && sg[1] === -30) p.position.y = 0.05;
      this.scene.add(p);
      const kind = p.userData.baseScale > 0.8 && i % 3 === 0 ? 'kind' : 'normal';
      addMoodSprite(p, kind === 'kind' ? '😊' : '😐', 0.5);
      p.traverse(c => { c.userData.npcIdx = i; });
      this.npcs.push({ o: p, seg: sg, target: null, wait: rnd(0, 3), speed: rnd(1.1, 1.7) * (p.userData.baseScale < 0.8 ? 1.2 : 1), kind: kind, idx: i });
    }
  },
  updateNPCs: function (dt) {
    for (const n of this.npcs) {
      const o = n.o;
      if (n.hold && (n.holdT = (n.holdT || 0) + dt) > 40 && Game.talkNPC !== n) { n.hold = false; n.holdT = 0; }
      if (n.hold) { animPerson(o, false, dt); if (n.holdAt) faceTo(o, n.holdAt.x, n.holdAt.z, Math.min(1, dt * 6)); continue; }
      if (n.wait > 0) { n.wait -= dt; animPerson(o, false, dt); continue; }
      if (!n.target) {
        const sg = n.seg, t = rnd(sg[2], sg[3]);
        n.target = sg[0] === 'x' ? { x: t, z: sg[1] + rnd(-0.5, 0.5) } : { x: sg[1] + rnd(-0.5, 0.5), z: t };
      }
      const dx = n.target.x - o.position.x, dz = n.target.z - o.position.z, d = Math.hypot(dx, dz);
      if (d < 0.2) { n.target = null; n.wait = rnd(0.5, 4); animPerson(o, false, dt); continue; }
      const st = Math.min(d, n.speed * dt);
      o.position.x += dx / d * st; o.position.z += dz / d * st;
      faceTo(o, n.target.x, n.target.z, Math.min(1, dt * 8));
      animPerson(o, true, dt, 7 * n.speed / 1.4);
    }
  },

  pickNPC: function (rc) {
    const hit = rc.intersectObjects(this.npcs.map(n => n.o), true)[0];
    return hit && hit.object.userData.npcIdx !== undefined ? this.npcs[hit.object.userData.npcIdx] : null;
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
    const tx = target ? target.x : 0, tz = target ? target.z : 0;
    const winter = this.season === 1;
    const dayTop = new THREE.Color(winter ? 0x7fa6c9 : 0x3d86d6), dayHor = new THREE.Color(winter ? 0xdbe7f0 : 0xbfe3ff);
    const nightTop = new THREE.Color(0x050a1e), nightHor = new THREE.Color(0x1a2448);
    const duskHor = new THREE.Color(0xff9e5e), duskTop = new THREE.Color(0x5a5a9a);
    const top = nightTop.clone().lerp(dayTop, dl), hor = nightHor.clone().lerp(dayHor, dl);
    const duskAmt = Math.max(0, 1 - Math.abs(t - 6.2) / 1.5) + Math.max(0, 1 - Math.abs(t - 19.6) / 1.6);
    hor.lerp(duskHor, Math.min(0.75, duskAmt * 0.75)); top.lerp(duskTop, Math.min(0.4, duskAmt * 0.4));
    const u = this.sky.userData;
    u.dome.material.uniforms.top.value.copy(top);
    u.dome.material.uniforms.horizon.value.copy(hor);
    u.dome.material.uniforms.bottom.value.copy(hor).multiplyScalar(0.6);
    this.sky.position.set(tx, 0, tz);
    this.scene.fog.color.copy(hor);
    u.stars.material.opacity = Math.max(0, 1 - dl * 1.6);
    // солнце по дуге с востока (+x) на запад
    const az = (t - 6) / 12 * Math.PI;
    const sunDir = new THREE.Vector3(Math.cos(az), Math.sin(az), 0.35).normalize();
    u.sun.position.copy(sunDir).multiplyScalar(280); u.sun.visible = sunDir.y > -0.1;
    const moonDir = new THREE.Vector3(-Math.cos(az), -Math.sin(az), -0.3).normalize();
    u.moon.position.copy(moonDir).multiplyScalar(280); u.moon.visible = moonDir.y > -0.05;
    u.sunGlow.material.opacity = 0.9; u.moonGlow.material.opacity = 0.6;
    const low = Math.max(0, 1 - Math.max(0, sunDir.y) * 3);
    if (sunDir.y > 0.02) {
      this.sun.position.set(tx + sunDir.x * 60, Math.max(8, sunDir.y * 60), tz + sunDir.z * 60 + 15);
      this.sun.color.setRGB(1, 0.93 - 0.3 * low, 0.84 - 0.5 * low);
      this.sun.intensity = 0.2 + 0.72 * dl;
    } else {
      this.sun.position.set(tx + moonDir.x * 50, Math.max(20, moonDir.y * 60), tz + 25);
      this.sun.color.setRGB(0.62, 0.72, 1.0);
      this.sun.intensity = 0.22;
    }
    this.sun.target.position.set(tx, 0, tz);
    this.hemi.color.copy(top).lerp(new THREE.Color(0xffffff), 0.45);
    this.hemi.groundColor.setRGB(0.25 + 0.1 * dl, 0.27 + 0.1 * dl, 0.22 + 0.05 * dl);
    this.hemi.intensity = 0.32 + 0.3 * dl;
    const n = Math.max(0, Math.min(1, (0.75 - dl) / 0.5));
    WIN_MAT.emissiveIntensity = n * 0.9;
    LAMP_MAT.emissiveIntensity = n * 2;
    HEADLIGHT_MAT.emissiveIntensity = 0.2 + n * 1.5;
    TAIL_MAT.emissiveIntensity = 0.3 + n * 1.2;
    for (const g of this.glows) g.material.opacity = n * 0.85;
    const sc = 0.6 + 0.4 * dl;
    for (const m of SIGN_MATS) m.color.setRGB(sc, sc, sc);
    // пул точечных источников — к ближайшим фонарям
    this.poolT = (this.poolT || 0) - (dt || 0.1);
    if (this.poolT <= 0) {
      this.poolT = 0.5;
      const sorted = this.lamps.map(p => [p, (p.x - tx) * (p.x - tx) + (p.z - tz) * (p.z - tz)]).sort((a, b) => a[1] - b[1]);
      this.lampPool.forEach((l, i) => { if (sorted[i]) l.position.copy(sorted[i][0]).add(new THREE.Vector3(0, -0.4, 0)); });
    }
    for (const l of this.lampPool) l.intensity = n * 1.6;
    if (this.campfire) {
      this.homeLight.intensity = (0.6 + n * 1.6) * (0.85 + Math.random() * 0.15);
      for (const f of this.campfire.userData.flames) f.scale.y = 0.85 + Math.random() * 0.3;
    } else this.homeLight.intensity = n * 1.1;
    if (this.snow.visible && dt) {
      const p = this.snow.geometry.attributes.position.array;
      for (let i = 0; i < p.length; i += 3) {
        p[i + 1] -= dt * 3; p[i] += Math.sin(p[i + 1] + i) * dt * 0.3;
        if (p[i + 1] < 0) p[i + 1] = 28;
      }
      this.snow.geometry.attributes.position.needsUpdate = true;
      this.snow.position.set(tx, 0, tz);
    }
  },

  setSeason: function (season) {
    if (this.season === season) return;
    this.season = season;
    const ground = ['#7d8b4a', '#e6edf2', '#6fae4f', '#5f9e3f'][season];
    const fol = ['#c8742a', '#e8eef2', '#8cc84b', '#4f8f2f'][season];
    const fol2 = ['#d9a32e', '#dfe8ee', '#a6d65b', '#5fa83a'][season];
    const pine = ['#2f5d3a', '#3d6b4a', '#2f6d3a', '#2a5d35'][season];
    const bush = ['#6b7d32', '#c9d6dc', '#5d9a3a', '#4f8a2f'][season];
    GROUND_MAT.color.set(ground); FOLIAGE_MAT.color.set(fol); FOLIAGE_MAT2.color.set(fol2); PINE_MAT.color.set(pine); BUSH_MAT.color.set(bush);
    PATH_MAT.color.set(season === 1 ? '#bcd8e8' : '#c9b68a');
    GRASS_MAT.color.set(season === 1 ? '#eef3f6' : season === 0 ? '#86904e' : '#6f9b4a');
    this.snow.visible = season === 1;
  },

  /* ---------- Высота земли (тротуары приподняты) ---------- */
  groundY: function (x, z) {
    if ((z > -18.6 && z < -17) || (z > -11 && z < -9.4)) return (x > 19 && x < 25) ? 0 : 0.16;
    if ((x > 17.4 && x < 19) || (x > 25 && x < 26.6)) return (z > -17 && z < -11) ? 0 : 0.16;
    return 0;
  },

  /* ---------- Поиск пути ---------- */
  rebuildGrid: function () { this.nav.build(this.staticRects.concat(this.homeRects)); },
  walkable: function (x, z) { return this.nav.walkable(x, z); },
  findPath: function (sx, sz, tx, tz) { return this.nav.findPath(sx, sz, tx, tz); }
};
