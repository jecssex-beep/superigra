'use strict';
/* ============================================================
   Основная логика игры
   ============================================================ */

const SAVE_KEY = 'superigra_save_v1';
const TIME_SPEED = 4 / 60;              // игровых часов за 1 реальную секунду (4 игровые минуты)
const SEASONS = ['Осень', 'Зима', 'Весна', 'Лето'];
const SEASON_LEN = 5;                   // дней в сезоне
function seasonOf(day) { return Math.floor((day - 1) / SEASON_LEN) % 4; }

const FOODS = {
  bread: { name: 'Хлеб', icon: '🍞', price: 6, mom: 25, kid: 20 },
  milk: { name: 'Молоко', icon: '🥛', price: 8, mom: 12, kid: 32 },
  porridge: { name: 'Каша', icon: '🥣', price: 14, mom: 38, kid: 40 },
  lunch: { name: 'Горячий обед', icon: '🍲', price: 30, mom: 65, kid: 65 }
};

const HOUSES = [
  { name: 'Пустой участок', cost: 0, sleep: 3.5, comfort: 0, desc: '' },
  { name: 'Шалаш из веток', cost: 20, sleep: 6, comfort: 0.4, desc: 'Хоть какая-то крыша над головой. Сон станет лучше.' },
  { name: 'Палатка из брезента', cost: 100, sleep: 7, comfort: 0.7, desc: 'Не продувает и не промокает. Малышу спокойнее.' },
  { name: 'Деревянная хижина', cost: 300, sleep: 8, comfort: 1.1, desc: 'Настоящие стены! Можно поставить кровать, кроватку и стол.' },
  { name: 'Кирпичный домик', cost: 700, sleep: 9, comfort: 1.4, desc: 'Тёплый и крепкий. Можно поставить плиту и ковёр.' },
  { name: 'Дом с окнами и дверью', cost: 1400, sleep: 10, comfort: 1.8, desc: 'Светлый уютный дом. Можно поставить шкаф и телевизор.' },
  { name: 'Большой дом с садом', cost: 2600, sleep: 11, comfort: 2.2, desc: 'Мечта: просторный дом и цветущий сад.' }
];

const FURNITURE = {
  bedding: { name: 'Тёплая подстилка', icon: '🧺', price: 15, minStage: 1, maxStage: 2, desc: 'Сон лучше (+энергия)' },
  toys: { name: 'Игрушки', icon: '🧸', price: 30, minStage: 1, desc: 'Малыш меньше скучает дома' },
  bed: { name: 'Кровать', icon: '🛏️', price: 120, minStage: 3, desc: 'Сон заметно лучше' },
  crib: { name: 'Детская кроватка', icon: '👶', price: 100, minStage: 3, desc: 'Малыш просыпается весёлым' },
  table: { name: 'Стол и стулья', icon: '🪑', price: 70, minStage: 3, desc: 'Еда дома сытнее, малыш радуется' },
  stove: { name: 'Плита', icon: '🍳', price: 180, minStage: 4, desc: 'Еда дома намного сытнее' },
  rug: { name: 'Ковёр', icon: '🟥', price: 60, minStage: 4, desc: 'Дома уютнее' },
  wardrobe: { name: 'Шкаф', icon: '🚪', price: 150, minStage: 5, desc: 'Порядок дома — мама спит спокойнее' },
  tv: { name: 'Телевизор', icon: '📺', price: 300, minStage: 5, desc: 'Мультики! Малыш почти не скучает' }
};

const JOBS = {
  sweep: { name: 'Подметать улицу', loc: 'janitor', game: 'sweep', pay: 25, hours: 2, energy: 12, open: [6, 20], minExp: 0, desc: 'Смести листья и мусор с тротуара.' },
  floor: { name: 'Мыть полы в кафе', loc: 'cafe', game: 'scrub', pay: 32, hours: 2, energy: 13, open: [8, 22], minExp: 0, desc: 'Отмыть пол в зале после посетителей.' },
  sand: { name: 'Посыпать дорожки песком', loc: 'park', game: 'sand', pay: 40, hours: 2, energy: 14, open: [6, 17], minExp: 0, winter: true, desc: 'Зимняя работа: посыпать лёд в парке, чтобы никто не упал.' },
  dishes: { name: 'Мыть посуду в столовой', loc: 'canteen', game: 'dishes', pay: 40, hours: 3, energy: 14, open: [9, 20], minExp: 3, desc: 'Перемыть гору тарелок после обеда.' },
  shelves: { name: 'Раскладывать товар', loc: 'shop', game: 'shelves', pay: 45, hours: 3, energy: 15, open: [7, 21], minExp: 6, desc: 'Разложить привезённые продукты по полкам.' },
  office: { name: 'Уборщица в офисе', loc: 'office', game: 'office', pay: 95, hours: 3, energy: 16, open: [16, 24], minExp: 18, desc: 'Вечерняя уборка в бизнес-центре. Хорошо платят!' },
  cook: { name: 'Помощница повара', loc: 'restaurant', game: 'cook', pay: 150, hours: 4, energy: 18, open: [10, 22], minExp: 35, desc: 'Работа на кухне ресторана. Лучшая зарплата в городе!' }
};

let S = null;
function defaultState() {
  return {
    day: 1, time: 22.5, money: 12, earned: 0, exp: 0, jobsDone: 0,
    momHunger: 65, kidHunger: 55, energy: 45, kidMood: 35,
    stage: 0, furniture: {}, inv: { bread: 1, milk: 1, porridge: 0, lunch: 0 },
    kidFollow: true, ended: false, mom: [0.2, 0.5], kid: [0.9, 0.9], unlocked: {}
  };
}
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function fmtTime(t) { const h = Math.floor(t), m = Math.floor((t - h) * 60); return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }
function hasF(id) { return !!(S.furniture[id] && FURNITURE[id] && (!FURNITURE[id].maxStage || S.stage <= FURNITURE[id].maxStage) && S.stage >= FURNITURE[id].minStage); }

const Game = {
  mode: 'menu', busy: false, paused: false, cutaway: false, panelLoc: null,
  cam: { yaw: 0.785, pitch: 0.92, dist: 24, tx: 0, tz: 0 },
  trail: [], kidPath: [], pendingLoc: null, hoverId: null, labels: {},

  init: function () {
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.touch ? 1.5 : 2));
    r.setSize(window.innerWidth, window.innerHeight);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.domElement.id = 'view';
    document.body.insertBefore(r.domElement, document.body.firstChild);
    this.camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 400);
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight; this.camera.updateProjectionMatrix();
      r.setSize(window.innerWidth, window.innerHeight);
    });

    World.init();
    MG.init();
    this.mom = makeMom(); this.kid = makeKid();
    World.scene.add(this.mom); World.scene.add(this.kid);
    this.mom.visible = this.kid.visible = false;
    this.mom.userData.path = [];
    // маркер точки назначения
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.5, 24), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.08; ring.visible = false; World.scene.add(ring); this.marker = ring;

    this.makeLabels();
    this.bindInput();
    this.bindUI();
    World.setHome(0, {}); World.setSeason(0);
    this.showMenu();
    this.clock = new THREE.Clock();
    this.loop();
    this.runTestHooks();
  },

  /* ---------------- Меню ---------------- */
  showMenu: function () {
    this.mode = 'menu';
    document.getElementById('menu').classList.remove('hidden');
    document.getElementById('hud').classList.add('hidden');
    document.getElementById('btn-continue').disabled = !this.loadSave();
    this.mom.visible = this.kid.visible = false;
    if (S) World.setHome(S.stage, S.furniture);
  },
  newGame: function () {
    if (this.loadSave() && !window.confirm('Начать новую игру? Текущее сохранение будет удалено.')) return;
    localStorage.removeItem(SAVE_KEY);
    S = defaultState();
    document.getElementById('menu').classList.add('hidden');
    this.mode = 'cutscene';
    Cutscene.start(() => this.enterGame(true));
  },
  continueGame: function () {
    const d = this.loadSave(); if (!d) return;
    S = Object.assign(defaultState(), d);
    S.inv = Object.assign(defaultState().inv, d.inv || {});
    document.getElementById('menu').classList.add('hidden');
    this.fade(1, 0);
    this.enterGame(false);
  },
  setupWorldForIntro: function () {
    World.setHome(0, {}); World.setSeason(0);
    this.mom.visible = this.kid.visible = false;
  },
  enterGame: function (fresh) {
    this.mode = 'game';
    World.setHome(S.stage, S.furniture);
    World.setSeason(seasonOf(S.day));
    this.mom.visible = this.kid.visible = true;
    this.mom.position.set(S.mom[0], 0, S.mom[1]); this.kid.position.set(S.kid[0], 0, S.kid[1]);
    this.mom.userData.path = []; this.kidPath = []; this.trail = []; this.pendingLoc = null;
    this.cam.tx = S.mom[0]; this.cam.tz = S.mom[1];
    if (!S.kidFollow) this.sendKidHome(true);
    document.getElementById('hud').classList.remove('hidden');
    this.closePanel();
    this.paused = false; this.busy = false;
    setTimeout(() => this.fade(0), 100);
    if (fresh) {
      setTimeout(() => this.toast('Ночь. Денег почти нет. Нужно где-то переночевать…'), 1200);
      setTimeout(() => this.toast('Кликните по участку (🏠) и выберите «Спать».'), 4500);
    }
    this.updateHUD(true);
    this.save();
  },

  /* ---------------- Сохранение ---------------- */
  save: function () {
    if (this.mode !== 'game' && this.mode !== 'ending') return;
    S.mom = [+this.mom.position.x.toFixed(2), +this.mom.position.z.toFixed(2)];
    S.kid = [+this.kid.position.x.toFixed(2), +this.kid.position.z.toFixed(2)];
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { }
  },
  loadSave: function () { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } },

  /* ---------------- Ввод ---------------- */
  bindInput: function () {
    const el = this.renderer.domElement;
    let rdrag = false, lx = 0, ly = 0, downX = 0, downY = 0, ldown = false;
    // Сенсорное управление: тап — идти/выбрать, палец тянуть — вращать камеру, два пальца — приближать и вращать
    const touches = new Map();
    let tTap = false, tDrag = false, tx0 = 0, ty0 = 0, tlx = 0, tly = 0, gesture = null;
    const two = () => { const p = Array.from(touches.values()); return { d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y), a: Math.atan2(p[1].y - p[0].y, p[1].x - p[0].x) }; };
    el.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch') return;
      Sfx.ensure();
      try { el.setPointerCapture(e.pointerId); } catch (err) { }
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 1) { tTap = true; tDrag = false; tx0 = tlx = e.clientX; ty0 = tly = e.clientY; }
      else { tTap = false; const g = two(); gesture = { d0: g.d, a0: g.a, dist0: this.cam.dist, yaw0: this.cam.yaw }; }
    });
    el.addEventListener('pointermove', e => {
      if (e.pointerType !== 'touch' || !touches.has(e.pointerId)) return;
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size >= 2 && gesture) {
        const g = two();
        this.cam.dist = clamp(gesture.dist0 * gesture.d0 / Math.max(20, g.d), 7, 70);
        this.cam.yaw = gesture.yaw0 - (g.a - gesture.a0);
      } else if (touches.size === 1) {
        if (Math.hypot(e.clientX - tx0, e.clientY - ty0) > 12) { tDrag = true; tTap = false; }
        if (tDrag) {
          this.cam.yaw -= (e.clientX - tlx) * 0.008;
          this.cam.pitch = clamp(this.cam.pitch + (e.clientY - tly) * 0.005, 0.35, 1.4);
        }
        tlx = e.clientX; tly = e.clientY;
      }
    });
    const tEnd = e => {
      if (e.pointerType !== 'touch' || !touches.has(e.pointerId)) return;
      touches.delete(e.pointerId);
      if (e.type === 'pointerup' && tTap && touches.size === 0) this.onClick(e.clientX, e.clientY);
      if (touches.size < 2) gesture = null;
      if (touches.size === 1) { const p = Array.from(touches.values())[0]; tlx = p.x; tly = p.y; tDrag = true; }
      tTap = false;
    };
    el.addEventListener('pointerup', tEnd);
    el.addEventListener('pointercancel', tEnd);
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch') return;
      Sfx.ensure();
      if (e.button === 2 || e.button === 1) { rdrag = true; lx = e.clientX; ly = e.clientY; }
      if (e.button === 0) { ldown = true; downX = e.clientX; downY = e.clientY; }
    });
    window.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      this.mouseX = e.clientX; this.mouseY = e.clientY;
      if (rdrag) {
        this.cam.yaw -= (e.clientX - lx) * 0.006;
        this.cam.pitch = clamp(this.cam.pitch + (e.clientY - ly) * 0.004, 0.35, 1.4);
        lx = e.clientX; ly = e.clientY;
      }
    });
    window.addEventListener('pointerup', e => {
      if (e.pointerType === 'touch') return;
      if (e.button === 2 || e.button === 1) rdrag = false;
      if (e.button === 0 && ldown) {
        ldown = false;
        if (e.target === el && Math.hypot(e.clientX - downX, e.clientY - downY) < 8) this.onClick(e.clientX, e.clientY);
      }
    });
    el.addEventListener('wheel', e => {
      e.preventDefault();
      this.cam.dist = clamp(this.cam.dist * (e.deltaY > 0 ? 1.12 : 0.89), 7, 70);
    }, { passive: false });
    window.addEventListener('keydown', e => {
      if (e.code === 'Space' && this.mode === 'cutscene') { e.preventDefault(); Cutscene.skip(); }
      if (this.mode !== 'game') return;
      if (e.code === 'KeyQ') this.cam.yaw += 0.15;
      if (e.code === 'KeyE') this.cam.yaw -= 0.15;
      if (e.code === 'Escape') this.closePanel();
      if (e.code === 'KeyH') this.toggleCut();
    });
  },

  raycastScreen: function (x, y) {
    const v = new THREE.Vector2(x / window.innerWidth * 2 - 1, -(y / window.innerHeight) * 2 + 1);
    const rc = this.raycaster || (this.raycaster = new THREE.Raycaster());
    rc.setFromCamera(v, this.camera);
    return rc;
  },
  pickLoc: function (x, y) {
    const rc = this.raycastScreen(x, y);
    const hits = rc.intersectObjects(World.interactables, false);
    for (const h of hits) if (h.object.visible) return h.object.userData.locId;
    return null;
  },

  onClick: function (x, y) {
    if (this.mode !== 'game' || this.busy || MG.active) return;
    const locId = this.pickLoc(x, y);
    if (locId) { this.goToLoc(locId); return; }
    const rc = this.raycastScreen(x, y);
    const p = new THREE.Vector3();
    if (rc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p)) {
      this.closePanel();
      this.pendingLoc = null;
      this.walkTo(p.x, p.z);
    }
  },

  walkTo: function (x, z) {
    const m = this.mom.position;
    const path = World.findPath(m.x, m.z, x, z);
    this.mom.userData.path = path;
    const last = path[path.length - 1];
    if (last) { this.marker.position.set(last.x, 0.08, last.z); this.marker.visible = true; this.markerT = 1.2; }
  },

  goToLoc: function (id) {
    const L = World.locs[id]; if (!L) return;
    this.closePanel();
    const m = this.mom.position;
    if (Math.hypot(m.x - L.door.x, m.z - L.door.z) < 2.2) { this.pendingLoc = null; this.mom.userData.path = []; this.openPanel(id); return; }
    this.pendingLoc = id;
    this.walkTo(L.door.x, L.door.z);
  },

  /* ---------------- Цикл ---------------- */
  loop: function () {
    requestAnimationFrame(() => this.loop());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    let scene = World.scene;
    if (this.mode === 'cutscene') { Cutscene.update(dt); scene = Cutscene.scene(); }
    else if (this.mode === 'menu') this.updateMenu(dt);
    else if (this.mode === 'game') this.updateGame(dt);
    else if (this.mode === 'ending') { Ending.update(dt); this.animActors(dt); }
    if (MG.active) MG.update(dt);
    this.renderer.render(scene, this.camera);
    this.updateLabels();
  },

  updateMenu: function (dt) {
    this.menuT = (this.menuT || 0) + dt;
    const a = this.menuT * 0.05;
    this.camera.position.set(Math.sin(a) * 34, 16, -2 + Math.cos(a) * 34);
    this.camera.lookAt(0, 0, -6);
    World.updateTime(17.6, { x: 0, z: -6 }, dt);
  },

  updateGame: function (dt) {
    const running = !this.paused && !this.busy && !MG.active;
    if (running) {
      this.advance(dt * TIME_SPEED, 'awake');
      if (S.energy <= 0 && !this.busy) this.faint();
    }
    // движение мамы
    const mom = this.mom, path = mom.userData.path;
    let moving = false;
    if (path.length && !this.busy && !MG.active) {
      const p = path[0];
      const dx = p.x - mom.position.x, dz = p.z - mom.position.z, d = Math.hypot(dx, dz);
      const speed = (S.energy < 15 ? 2.6 : 4.4) * (S.momHunger <= 0 ? 0.8 : 1);
      const step = speed * dt;
      if (d <= step) { mom.position.x = p.x; mom.position.z = p.z; path.shift(); }
      else { mom.position.x += dx / d * step; mom.position.z += dz / d * step; faceTo(mom, p.x, p.z, Math.min(1, dt * 12)); }
      moving = true;
      if (!path.length && this.pendingLoc) {
        const id = this.pendingLoc; this.pendingLoc = null;
        const L = World.locs[id]; faceTo(mom, L.x, L.z);
        this.openPanel(id);
      }
    }
    animPerson(mom, moving, dt, 9);
    this.updateKid(dt, moving);
    // маркер
    if (this.marker.visible) { this.markerT -= dt; this.marker.material.opacity = Math.max(0, this.markerT / 1.2); if (this.markerT <= 0 || !path.length) this.marker.visible = false; }
    this.updateCamera(dt);
    World.updateTime(S.time, this.cam.tz !== undefined ? { x: this.cam.tx, z: this.cam.tz } : mom.position, dt);
    this.applyCutaway();
    // HUD и автосохранение
    this.hudT = (this.hudT || 0) - dt;
    if (this.hudT <= 0) { this.hudT = 0.25; this.updateHUD(); }
    this.saveT = (this.saveT || 0) + dt;
    if (this.saveT > 15) { this.saveT = 0; this.save(); }
    // подсветка зданий под курсором
    this.hoverT = (this.hoverT || 0) - dt;
    if (this.hoverT <= 0 && this.mouseX !== undefined) {
      this.hoverT = 0.1;
      this.hoverId = this.pickLoc(this.mouseX, this.mouseY);
      this.renderer.domElement.style.cursor = this.hoverId ? 'pointer' : 'default';
    }
  },

  animActors: function (dt) { animPerson(this.mom, false, dt); animPerson(this.kid, false, dt); },

  updateCamera: function (dt) {
    const c = this.cam, m = this.mom.position;
    const k = Math.min(1, dt * 4);
    c.tx += (m.x - c.tx) * k; c.tz += (m.z - c.tz) * k;
    const cp = Math.cos(c.pitch);
    this.camera.position.set(c.tx + Math.sin(c.yaw) * cp * c.dist, Math.sin(c.pitch) * c.dist, c.tz + Math.cos(c.yaw) * cp * c.dist);
    this.camera.lookAt(c.tx, 0.8, c.tz);
  },

  /* ---------------- Малыш ---------------- */
  kidNear: function () { return Math.hypot(this.kid.position.x - this.mom.position.x, this.kid.position.z - this.mom.position.z) < 5; },
  kidHomeSpot: function () {
    if (S.stage === 0) return { x: 0.9, z: 0.9 };
    const d = World.locs.home.door;
    return { x: d.x + 1.4, z: d.z - 0.3 };
  },
  sendKidHome: function (instant) {
    const h = this.kidHomeSpot();
    if (instant) { this.kid.position.set(h.x, 0, h.z); this.kidPath = []; }
    else this.kidPath = World.findPath(this.kid.position.x, this.kid.position.z, h.x, h.z);
  },
  updateKid: function (dt, momMoving) {
    const kid = this.kid, mom = this.mom;
    let moving = false;
    if (S.kidFollow) {
      const last = this.trail[this.trail.length - 1];
      if (!last || Math.hypot(last.x - mom.position.x, last.z - mom.position.z) > 0.3) this.trail.push({ x: mom.position.x, z: mom.position.z });
      if (this.trail.length > 400) this.trail.shift();
      const dm = Math.hypot(kid.position.x - mom.position.x, kid.position.z - mom.position.z);
      if (dm > 30) { kid.position.set(mom.position.x + 0.8, 0, mom.position.z + 0.6); this.trail = []; }
      else if (dm > 1.3) {
        let t = this.trail[0];
        while (t && Math.hypot(t.x - kid.position.x, t.z - kid.position.z) < 0.35 && this.trail.length > 1) { this.trail.shift(); t = this.trail[0]; }
        if (!t) t = { x: mom.position.x, z: mom.position.z };
        const dx = t.x - kid.position.x, dz = t.z - kid.position.z, d = Math.hypot(dx, dz);
        const speed = dm > 4 ? 5.6 : 4.3;
        if (d > 0.01) {
          const step = Math.min(d, speed * dt);
          kid.position.x += dx / d * step; kid.position.z += dz / d * step;
          faceTo(kid, t.x, t.z, Math.min(1, dt * 12));
          moving = true;
        }
      } else { this.trail = this.trail.slice(-3); faceTo(kid, mom.position.x, mom.position.z, Math.min(1, dt * 3)); }
    } else if (this.kidPath.length) {
      const p = this.kidPath[0];
      const dx = p.x - kid.position.x, dz = p.z - kid.position.z, d = Math.hypot(dx, dz), step = 3.8 * dt;
      if (d <= step) { kid.position.x = p.x; kid.position.z = p.z; this.kidPath.shift(); }
      else { kid.position.x += dx / d * step; kid.position.z += dz / d * step; faceTo(kid, p.x, p.z, Math.min(1, dt * 12)); }
      moving = true;
    } else {
      // играет дома
      const t = performance.now() / 1000;
      kid.userData.armR.rotation.x = -0.8 + Math.sin(t * 4) * 0.5;
      kid.rotation.y += Math.sin(t * 0.7) * dt * 0.6;
    }
    animPerson(kid, moving, dt, 13);
  },
  toggleKid: function () {
    if (S.kidFollow) {
      S.kidFollow = false; this.sendKidHome(false);
      this.toast('Малыш остался дома. Ему будет скучнее, но вы будете работать быстрее.');
    } else {
      if (!this.kidNear()) { this.toast('Малыш дома. Сначала дойдите до него.', 'bad'); return; }
      S.kidFollow = true; this.trail = []; this.kidPath = [];
      this.toast('Малыш идёт с вами 💛');
    }
    this.updateHUD(true);
  },

  /* ---------------- Время и показатели ---------------- */
  sleepRate: function () {
    return HOUSES[S.stage].sleep + (hasF('bedding') ? 1.5 : 0) + (hasF('bed') ? 3 : 0) + (hasF('wardrobe') ? 0.5 : 0);
  },
  kidMoodDecay: function (late) {
    let d;
    if (S.kidFollow) d = 1.0;
    else d = 3.2 - HOUSES[S.stage].comfort - (hasF('toys') ? 1 : 0) - (hasF('rug') ? 0.4 : 0) - (hasF('tv') ? 0.9 : 0);
    if (late) d += 1.5;
    return Math.max(0.2, d);
  },
  advance: function (h, mode) {
    const sleeping = mode === 'sleep' || mode === 'faint';
    const late = S.time >= 23 || S.time < 5;
    S.momHunger -= (sleeping ? 1.4 : 3.5) * h;
    S.kidHunger -= (sleeping ? 1.4 : 4) * h;
    if (mode === 'sleep') S.energy += this.sleepRate() * h;
    else if (mode === 'faint') S.energy += 3 * h;
    else S.energy -= (late ? 9 : 3.5) * h * (S.momHunger <= 0 ? 1.8 : 1);
    let md;
    if (sleeping) md = S.stage > 0 ? 1 + HOUSES[S.stage].comfort * 0.5 + (hasF('crib') ? 1 : 0) : -1;
    else md = -this.kidMoodDecay(late);
    if (S.kidHunger <= 0) md -= 5;
    S.kidMood += md * h;
    S.time += h;
    while (S.time >= 24) { S.time -= 24; S.day++; this.newDay(); }
    S.momHunger = clamp(S.momHunger, 0, 100); S.kidHunger = clamp(S.kidHunger, 0, 100);
    S.energy = clamp(S.energy, 0, 100); S.kidMood = clamp(S.kidMood, 0, 100);
    // предупреждения
    this.warnT = (this.warnT || 0) - h;
    if (this.warnT <= 0 && mode === 'awake') {
      if (S.kidHunger < 15) { this.toast('Малыш плачет — он голоден!', 'bad'); this.warnT = 2; }
      else if (S.momHunger < 12) { this.toast('Мама очень голодна.', 'bad'); this.warnT = 2; }
      else if (S.energy < 12) { this.toast('Мама еле держится на ногах. Пора спать!', 'bad'); this.warnT = 2; }
    }
  },
  advanceSteps: function (hours, mode) { let left = hours; while (left > 0.0001) { const h = Math.min(0.25, left); this.advance(h, mode); left -= h; } },
  newDay: function () {
    const se = seasonOf(S.day);
    if (seasonOf(S.day - 1) !== se) {
      World.setSeason(se);
      const extra = se === 1 ? ' Открыта сезонная работа — посыпать дорожки песком в парке.' : '';
      this.toast('Наступила ' + SEASONS[se].toLowerCase() + '.' + extra);
    }
  },

  sleep: function () {
    const t = S.time;
    let hours;
    if (t >= 19 || t < 5) hours = t >= 19 ? 24 - t + 7 : 7 - t;
    else if (S.energy < 60) hours = 2;
    else { this.toast('Спать днём не хочется — энергии ещё много.'); return; }
    this.closePanel();
    this.busy = true;
    this.fade(1);
    const night = hours > 2;
    setTimeout(() => {
      const e0 = S.energy;
      this.advanceSteps(hours, 'sleep');
      if (night && hasF('crib')) S.kidMood = clamp(S.kidMood + 10, 0, 100);
      const d = World.locs.home.door;
      this.mom.position.set(d.x, 0, d.z); this.mom.userData.path = [];
      if (S.kidFollow) { this.kid.position.set(d.x + 0.8, 0, d.z + 0.5); this.trail = []; }
      else this.sendKidHome(true);
      this.cam.tx = d.x; this.cam.tz = d.z;
      this.fade(0);
      this.busy = false;
      const gained = Math.round(S.energy - e0);
      let msg = (night ? 'Доброе утро! День ' + S.day + '.' : 'Мама немного вздремнула.') + ' Энергия +' + gained + '.';
      if (S.stage === 0) msg += ' Спать на голой земле холодно…';
      this.toast(msg, 'good');
      this.updateHUD(true);
      this.save();
    }, 900);
  },
  faint: function () {
    this.busy = true; this.closePanel();
    this.toast('Мама без сил уснула прямо на месте…', 'bad');
    this.fade(1);
    setTimeout(() => {
      const t = S.time;
      const hours = (t >= 19 || t < 5) ? (t >= 19 ? 24 - t + 7 : 7 - t) : 4;
      this.advanceSteps(hours, 'faint');
      S.energy = Math.max(S.energy, 25);
      S.kidMood = clamp(S.kidMood - 10, 0, 100);
      this.fade(0); this.busy = false; this.updateHUD(true); this.save();
    }, 1200);
  },

  /* ---------------- Еда ---------------- */
  atHome: function () { const d = World.locs.home.door; return Math.hypot(this.mom.position.x - d.x, this.mom.position.z - d.z) < 6; },
  eat: function (who) {
    if (this.busy) return;
    const stat = who === 'mom' ? 'momHunger' : 'kidHunger';
    if (who === 'kid' && !this.kidNear()) { this.toast('Малыш далеко — подойдите к нему.', 'bad'); return; }
    if (S[stat] > 92) { this.toast(who === 'mom' ? 'Мама не голодна.' : 'Малыш сыт и отворачивается от ложки 🙂'); return; }
    const order = who === 'mom' ? ['lunch', 'porridge', 'bread', 'milk'] : ['milk', 'porridge', 'lunch', 'bread'];
    const id = order.find(f => S.inv[f] > 0);
    if (!id) { this.toast('Нет еды! Купите в магазине «Продукты».', 'bad'); return; }
    let mult = 1;
    if (this.atHome()) mult += (hasF('table') ? 0.15 : 0) + (hasF('stove') ? 0.35 : 0);
    S.inv[id]--;
    S[stat] = clamp(S[stat] + FOODS[id][who] * mult, 0, 100);
    if (who === 'kid') S.kidMood = clamp(S.kidMood + 2 + (hasF('table') && this.atHome() ? 4 : 0), 0, 100);
    Sfx.blip();
    this.toast((who === 'mom' ? 'Мама съела: ' : 'Малыш поел: ') + FOODS[id].icon + ' ' + FOODS[id].name + (mult > 1 ? ' (дома сытнее!)' : ''));
    this.updateHUD(true); if (this.panelLoc) this.openPanel(this.panelLoc);
  },
  buyFood: function (id) {
    const f = FOODS[id];
    if (S.money < f.price) { this.toast('Не хватает денег.', 'bad'); Sfx.bad(); return; }
    S.money -= f.price; S.inv[id]++;
    Sfx.coin(); this.updateHUD(true); this.openPanel('shop');
  },
  play: function () {
    if (!this.kidNear()) { this.toast('Малыш далеко.', 'bad'); return; }
    if (S.energy < 8) { this.toast('Нет сил играть…', 'bad'); return; }
    this.closePanel(); this.busy = true; this.fade(1);
    setTimeout(() => {
      this.advanceSteps(1, 'awake');
      S.energy = clamp(S.energy - 4, 0, 100);
      S.kidMood = clamp(S.kidMood + 18 + (hasF('toys') ? 8 : 0), 0, 100);
      this.fade(0); this.busy = false;
      this.toast('Вы с малышом весело поиграли 💛', 'good'); this.updateHUD(true);
    }, 700);
  },

  /* ---------------- Работа ---------------- */
  jobAvailable: function (J) {
    if (S.exp < J.minExp) return 'Нужен опыт: ' + J.minExp + ' ⭐';
    if (J.winter && seasonOf(S.day) !== 1) return 'Только зимой';
    if (S.time < J.open[0] || S.time >= J.open[1]) return 'Открыто с ' + J.open[0] + ':00 до ' + J.open[1] + ':00';
    if (S.energy < J.energy) return 'Мало энергии (нужно ' + J.energy + ')';
    return null;
  },
  payFor: function (J, sc) { return Math.round(J.pay * (0.3 + 0.9 * sc) * (S.kidMood < 20 ? 0.85 : 1)); },
  startJob: function (id) {
    const J = JOBS[id];
    const why = this.jobAvailable(J); if (why) { this.toast(why, 'bad'); return; }
    this.closePanel();
    MG.start(J.game, { title: J.name, payFor: sc => this.payFor(J, sc), level: Math.min(3, Math.floor(S.exp / 10)) }, sc => this.finishJob(J, sc));
  },
  finishJob: function (J, sc) {
    const pay = this.payFor(J, sc);
    const hours = J.hours + (S.kidFollow ? 1 : 0);
    this.advanceSteps(hours, 'work');
    S.energy = clamp(S.energy - J.energy, 0, 100);
    if (S.kidFollow) S.kidMood = clamp(S.kidMood + 3, 0, 100);
    S.money += pay; S.earned += pay; S.jobsDone++;
    const before = S.exp;
    if (sc >= 0.3) S.exp += sc > 0.85 ? 2 : 1;
    this.toast('Заработано: +' + pay + ' 💰 (прошло ' + hours + ' ч)', 'good');
    for (const k in JOBS) {
      const j = JOBS[k];
      if (j.minExp > before && j.minExp <= S.exp) setTimeout(() => this.toast('Открыта новая работа: ' + j.name + '!', 'good'), 1500);
    }
    this.updateHUD(true); this.save();
  },

  /* ---------------- Строительство ---------------- */
  buildNext: function () {
    const next = S.stage + 1; if (next >= HOUSES.length) return;
    const H = HOUSES[next];
    if (S.money < H.cost) { this.toast('Не хватает денег.', 'bad'); Sfx.bad(); return; }
    this.closePanel(); this.busy = true; this.fade(1);
    setTimeout(() => {
      S.money -= H.cost; S.stage = next;
      this.advanceSteps(next <= 2 ? 1 : 3, 'awake');
      World.setHome(S.stage, S.furniture);
      const d = World.locs.home.door;
      this.mom.position.set(d.x - 0.6, 0, d.z + 0.6); this.mom.userData.path = []; faceTo(this.mom, 0, -1);
      if (S.kidFollow) this.kid.position.set(d.x + 0.8, 0, d.z + 0.8); else this.sendKidHome(true);
      this.fade(0); this.busy = false;
      Sfx.build();
      this.toast('Построено: ' + H.name + '! 🎉', 'good');
      this.updateHUD(true); this.save();
      if (next === HOUSES.length - 1 && !S.ended) setTimeout(() => this.startEnding(), 2500);
    }, 900);
  },
  buyFurniture: function (id) {
    const F = FURNITURE[id];
    if (S.money < F.price) { this.toast('Не хватает денег.', 'bad'); Sfx.bad(); return; }
    S.money -= F.price; S.furniture[id] = true;
    World.setHome(S.stage, S.furniture);
    Sfx.coin(); this.toast('Куплено: ' + F.name, 'good');
    this.updateHUD(true); this.openPanel('home'); this.save();
  },

  /* ---------------- Финал ---------------- */
  startEnding: function () {
    S.ended = true; this.save();
    this.closePanel();
    this.fade(1);
    setTimeout(() => {
      this.mode = 'ending';
      World.setSeason(3);
      Ending.start();
      this.fade(0);
    }, 1000);
  },
  endContinue: function () {
    Ending.stop(); World.setSeason(seasonOf(S.day));
    this.mode = 'game';
    document.getElementById('hud').classList.remove('hidden');
    const d = World.locs.home.door; this.mom.position.set(d.x, 0, d.z); this.kid.position.set(d.x + 0.8, 0, d.z + 0.6);
    S.kidFollow = true; this.trail = [];
    this.save();
  },
  endMenu: function () { Ending.stop(); this.save(); this.showMenu(); },

  /* ---------------- Интерфейс ---------------- */
  bindUI: function () {
    const $ = id => document.getElementById(id);
    $('btn-new').onclick = () => { Sfx.ensure(); Sfx.click(); this.newGame(); };
    $('btn-continue').onclick = () => { Sfx.ensure(); Sfx.click(); this.continueGame(); };
    $('hb-eat').onclick = () => this.eat('mom');
    $('hb-feed').onclick = () => this.eat('kid');
    $('hb-kid').onclick = () => this.toggleKid();
    $('hb-home').onclick = () => this.goToLoc('home');
    $('hb-cut').onclick = () => this.toggleCut();
    $('hb-menu').onclick = () => { this.save(); this.closePanel(); this.showMenu(); };
    $('skip').onclick = () => { if (this.mode === 'cutscene') Cutscene.skip(); };
    const fs = $('btn-fullscreen'), de = document.documentElement;
    if (de.requestFullscreen) fs.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else de.requestFullscreen().catch(() => { }); };
    else fs.classList.add('hidden');
    if (this.touch) document.querySelector('.menu-box .help').textContent = 'Тап — идти / выбрать место · Провести пальцем — вращать камеру · Два пальца — приблизить. Удобнее держать телефон горизонтально.';
    $('end-continue').onclick = () => this.endContinue();
    $('end-menu').onclick = () => this.endMenu();
  },
  toggleCut: function () { this.cutaway = !this.cutaway; document.getElementById('hb-cut').textContent = this.cutaway ? '👁 Показать крышу' : '👁 Заглянуть в дом'; },
  applyCutaway: function () {
    const on = this.cutaway || this.panelLoc === 'home';
    const sy = Math.sin(this.cam.yaw), cy = Math.cos(this.cam.yaw);
    World.homeGroup.traverse(o => {
      const n = o.userData.wallN; if (!n) return;
      if (!on) { o.visible = true; return; }
      if (n === 'roof') o.visible = false;
      else o.visible = n[0] * sy + n[1] * cy <= 0.25;
    });
  },
  fade: function (v, dur) {
    const f = document.getElementById('fade');
    if (dur === 0) { f.style.transition = 'none'; f.style.opacity = v; void f.offsetWidth; f.style.transition = ''; }
    else f.style.opacity = v;
  },
  toast: function (text, cls) {
    const box = document.getElementById('toasts');
    const t = document.createElement('div'); t.className = 'toast ' + (cls || ''); t.textContent = text;
    box.appendChild(t);
    while (box.children.length > 4) box.removeChild(box.firstChild);
    setTimeout(() => { t.style.transition = 'opacity .5s'; t.style.opacity = 0; }, 4200);
    setTimeout(() => t.remove(), 4800);
  },
  setBar: function (id, v) {
    const e = document.getElementById(id); e.style.width = v + '%';
    e.className = v < 25 ? 'low' : v < 50 ? 'mid' : '';
  },
  updateHUD: function () {
    if (!S) return;
    const $ = id => document.getElementById(id);
    const se = seasonOf(S.day);
    const icon = World.daylight(S.time) > 0.5 ? '☀️' : '🌙';
    $('hud-time').textContent = icon + ' День ' + S.day + ' · ' + SEASONS[se] + ' · ' + fmtTime(S.time);
    $('hud-money').textContent = '💰 ' + S.money;
    $('hud-exp').textContent = '⭐ Опыт: ' + S.exp + '   🏠 ' + HOUSES[S.stage].name;
    this.setBar('b-mh', S.momHunger); this.setBar('b-en', S.energy); this.setBar('b-kh', S.kidHunger); this.setBar('b-km', S.kidMood);
    $('hud-inv').textContent = 'Еда: ' + Object.keys(FOODS).map(k => FOODS[k].icon + '×' + S.inv[k]).join('  ');
    $('hb-kid').textContent = S.kidFollow ? '👶 Малыш со мной' : '👶 Малыш дома';
    // цель
    let g = '';
    const next = HOUSES[S.stage + 1];
    if (next) g += '<b>Цель:</b> построить «' + next.name + '» — ' + next.cost + ' 💰<br>';
    else g += '<b>Дом мечты построен!</b> 💛<br>';
    const hint = [];
    if (S.kidHunger < 25) hint.push('<span class="warn">Малыш голоден — покормите его!</span>');
    if (S.momHunger < 20) hint.push('<span class="warn">Маме нужно поесть.</span>');
    if (S.energy < 20) hint.push('<span class="warn">Мало сил — нужно поспать.</span>');
    if (S.kidMood < 20) hint.push('<span class="warn">Малышу грустно — поиграйте с ним.</span>');
    if (S.time >= 21 || S.time < 5) hint.push('Ночь — пора спать (🏠 → «Спать»).');
    else if (S.jobsDone === 0) hint.push('Работа: 🧹 Дворницкая у дороги — подметать улицу.');
    else if (S.inv.bread + S.inv.milk + S.inv.porridge + S.inv.lunch === 0) hint.push('Еда закончилась — загляните в 🛒 магазин.');
    if (next && S.money >= next.cost) hint.push('Хватает денег на стройку! Идите на участок 🏠.');
    const locked = Object.keys(JOBS).map(k => JOBS[k]).filter(j => j.minExp > S.exp).sort((a, b) => a.minExp - b.minExp)[0];
    if (locked) hint.push('<small>Следующая работа «' + locked.name + '» откроется при ' + locked.minExp + ' ⭐</small>');
    $('hud-goal').innerHTML = g + hint.join('<br>');
  },

  /* ---------------- Панели мест ---------------- */
  closePanel: function () { this.panelLoc = null; this.paused = false; document.getElementById('panel').classList.add('hidden'); },
  openPanel: function (id) {
    const L = World.locs[id]; if (!L) return;
    this.panelLoc = id; this.paused = true;
    const p = document.getElementById('panel');
    p.innerHTML = ''; p.classList.remove('hidden');
    const add = (html, cls) => { const d = document.createElement('div'); if (cls) d.className = cls; d.innerHTML = html; p.appendChild(d); return d; };
    const row = (title, sub, label, fn, disabled, primary) => {
      const r = add('<div class="info">' + title + (sub ? '<small>' + sub + '</small>' : '') + '</div>', 'row');
      if (label) { const b = document.createElement('button'); b.textContent = label; b.disabled = !!disabled; if (primary) b.className = 'primary'; b.onclick = () => { Sfx.click(); fn(); }; r.appendChild(b); }
      return r;
    };
    const close = document.createElement('button'); close.className = 'close'; close.textContent = '✕'; close.onclick = () => this.closePanel(); p.appendChild(close);
    add('<h3>' + L.icon + ' ' + (id === 'home' ? (S.stage ? HOUSES[S.stage].name : 'Пустой участок') : L.name) + '</h3>');
    add('💰 ' + S.money + ' · ' + fmtTime(S.time), 'note');

    if (id === 'home') {
      add('Дом', 'section');
      const night = S.time >= 19 || S.time < 5;
      row('😴 Спать', night ? 'До утра. Восстановление: ' + this.sleepRate().toFixed(1) + ' энергии/час' : 'Вздремнуть 2 часа (если устали)', 'Спать', () => this.sleep(), false, night);
      row('🧸 Поиграть с малышом', '1 час, настроение малыша +' + (18 + (hasF('toys') ? 8 : 0)), 'Играть', () => this.play(), !this.kidNear());
      row('👶 Малыш', S.kidFollow ? 'Сейчас идёт с вами' : 'Сейчас дома', S.kidFollow ? 'Оставить дома' : 'Взять с собой', () => { this.toggleKid(); this.openPanel('home'); });
      add('Стройка', 'section');
      const next = HOUSES[S.stage + 1];
      if (next) row('🔨 ' + next.name, next.desc + ' — ' + next.cost + ' 💰', 'Построить', () => this.buildNext(), S.money < next.cost, S.money >= next.cost);
      else add('Дом мечты построен! 💛', 'note');
      add('Мебель и вещи', 'section');
      let any = false;
      for (const fid in FURNITURE) {
        const F = FURNITURE[fid];
        if (F.maxStage && S.stage > F.maxStage) continue;
        any = true;
        if (S.stage < F.minStage) { row(F.icon + ' ' + F.name, F.desc + ' · нужен этап «' + HOUSES[F.minStage].name + '»', null); continue; }
        if (S.furniture[fid]) row(F.icon + ' ' + F.name, F.desc, '✔ Есть', () => { }, true);
        else row(F.icon + ' ' + F.name, F.desc + ' — ' + F.price + ' 💰', 'Купить', () => this.buyFurniture(fid), S.money < F.price);
      }
      if (!any) add('Пока нечего ставить.', 'note');
    }

    if (id === 'shop') {
      add('Продукты', 'section');
      for (const fid in FOODS) {
        const F = FOODS[fid];
        row(F.icon + ' ' + F.name + ' (есть: ' + S.inv[fid] + ')', 'Маме +' + F.mom + ', малышу +' + F.kid + ' сытости', F.price + ' 💰', () => this.buyFood(fid), S.money < F.price);
      }
    }

    // работы в этом месте
    const jobs = Object.keys(JOBS).filter(k => JOBS[k].loc === id);
    if (jobs.length) {
      add('Работа', 'section');
      for (const k of jobs) {
        const J = JOBS[k];
        const why = this.jobAvailable(J);
        const hrs = J.hours + (S.kidFollow ? 1 : 0);
        const sub = J.desc + '<br>Оплата: до ' + Math.round(J.pay * 1.2) + ' 💰 · ' + hrs + ' ч' + (S.kidFollow ? ' (с малышом дольше)' : '') + ' · энергия −' + J.energy + (why ? '<br><b>' + why + '</b>' : '');
        row('💼 ' + J.name, sub, 'Работать', () => this.startJob(k), !!why, !why);
      }
    }
  },

  /* ---------------- Подписи над зданиями ---------------- */
  makeLabels: function () {
    const box = document.getElementById('labels');
    for (const id in World.locs) {
      const d = document.createElement('div'); d.className = 'lbl'; box.appendChild(d);
      this.labels[id] = d;
    }
  },
  updateLabels: function () {
    const show = this.mode === 'game';
    const v = new THREE.Vector3();
    for (const id in this.labels) {
      const el = this.labels[id], L = World.locs[id];
      if (!show) { el.style.display = 'none'; continue; }
      v.set(L.x, L.labelY, L.z).project(this.camera);
      if (v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1) { el.style.display = 'none'; continue; }
      el.style.display = 'block';
      el.style.left = ((v.x + 1) / 2 * window.innerWidth) + 'px';
      el.style.top = ((1 - v.y) / 2 * window.innerHeight) + 'px';
      const jobOpen = Object.keys(JOBS).some(k => JOBS[k].loc === id && !this.jobAvailable(JOBS[k]));
      const name = id === 'home' ? (S && S.stage ? HOUSES[S.stage].name : 'Мой участок') : L.name;
      const txt = L.icon + ' ' + name + (jobOpen ? ' · 💼' : '');
      if (el.textContent !== txt) el.textContent = txt;
      el.className = 'lbl' + (jobOpen ? ' job' : '') + (this.hoverId === id ? ' hover' : '');
    }
  },

  /* ---------------- Тестовые параметры (#play, #cut, #mg=..., #stage=...) ---------------- */
  runTestHooks: function () {
    const q = new URLSearchParams(location.hash.slice(1));
    if (!location.hash) return;
    if (q.has('selftest')) { this.selfTest(); return; }
    if (q.has('cut')) {
      S = defaultState(); document.getElementById('menu').classList.add('hidden');
      this.mode = 'cutscene'; Cutscene.start(() => this.enterGame(true));
      if (q.get('t')) { const t = +q.get('t'); for (let i = 0; i < t * 20; i++) Cutscene.update(0.05); }
      return;
    }
    if (q.has('play')) {
      S = defaultState();
      if (q.get('stage')) S.stage = +q.get('stage');
      if (q.get('time')) S.time = +q.get('time');
      if (q.get('day')) S.day = +q.get('day');
      if (q.get('money')) S.money = +q.get('money');
      if (q.get('exp')) S.exp = +q.get('exp');
      if (q.get('furn')) q.get('furn').split(',').forEach(f => S.furniture[f] = true);
      if (q.get('pos')) { const p = q.get('pos').split(','); S.mom = [+p[0], +p[1]]; S.kid = [+p[0] + 1, +p[1]]; }
      document.getElementById('menu').classList.add('hidden');
      this.enterGame(false);
      if (q.get('cam')) this.cam.dist = +q.get('cam');
      if (q.get('yaw')) this.cam.yaw = +q.get('yaw');
      if (q.has('cutaway')) this.cutaway = true;
      if (q.get('panel')) this.openPanel(q.get('panel'));
      if (q.get('mg')) {
        MG.start(q.get('mg'), { title: 'Тест', payFor: () => 0, level: 1 }, () => { });
        if (q.has('mgplay')) { MG.begin(); for (let i = 0; i < 40; i++) MG.update(0.05); }
      }
      if (q.has('ending')) { S.stage = 6; World.setHome(6, S.furniture); this.mode = 'ending'; World.setSeason(3); Ending.start(); }
    }
  }
};

Game.selfTest = function () {
  const out = [], ok = (name, cond, extra) => out.push((cond ? 'OK   ' : 'FAIL ') + name + (extra ? ' — ' + extra : ''));
  const step = name => fn => { try { fn(); } catch (e) { out.push('ERR  ' + name + ': ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]); } };
  localStorage.removeItem(SAVE_KEY);
  S = defaultState(); S.time = 9;
  document.getElementById('menu').classList.add('hidden');
  this.enterGame(false);
  step('пути и панели')(() => {
    for (const id in World.locs) {
      const L = World.locs[id];
      this.mom.position.set(0.2, 0, 0.5); this.closePanel();
      this.goToLoc(id);
      let n = 0; while (this.mom.userData.path.length && n < 3000) { this.updateGame(0.05); n++; }
      const d = Math.hypot(this.mom.position.x - L.door.x, this.mom.position.z - L.door.z);
      ok('дойти до ' + L.name, this.panelLoc === id && d < 1.5, 'шагов ' + n + ', до двери ' + d.toFixed(2));
    }
    this.closePanel();
  });
  step('еда')(() => {
    S.money = 100; const m0 = S.money;
    this.buyFood('bread'); this.buyFood('milk');
    ok('покупка еды', S.money === m0 - 14 && S.inv.bread === 2);
    S.momHunger = 30; S.kidHunger = 30;
    this.kid.position.copy(this.mom.position);
    this.eat('mom'); this.eat('kid');
    ok('поесть/покормить', S.momHunger > 30 && S.kidHunger > 30, S.momHunger.toFixed(0) + '/' + S.kidHunger.toFixed(0));
  });
  step('работа подметать')(() => {
    S.time = 10; S.energy = 80; const m0 = S.money;
    this.startJob('sweep');
    ok('мини-игра открылась', MG.active);
    MG.begin(); let n = 0; while (MG.state === 'play' && n < 2000) { MG.update(0.05); n++; }
    MG.close();
    ok('оплата за работу', S.money > m0, '+' + (S.money - m0) + ', время ' + fmtTime(S.time));
  });
  for (const k in GAMES) step('игра ' + k)(() => {
    MG.start(k, { title: k, payFor: () => 1 }, () => { });
    MG.begin();
    for (let i = 0; i < 60; i++) {
      const x = 100 + (i * 37) % 520, y = 80 + (i * 53) % 320;
      MG.mdown = true;
      if (MG.game.down) MG.game.down(x, y);
      if (MG.game.move) MG.game.move(x, y, 12, 9, true);
      if (MG.game.key) MG.game.key(1 + i % 4);
      MG.update(0.05);
      if (MG.state !== 'play') break;
    }
    MG.mdown = false;
    ok('игра ' + k + ' работает', true, 'счёт ' + Math.round(MG.game.score() * 100) + '%');
    MG.active = false; MG.state = 'idle'; MG.el.classList.add('hidden');
  });
  step('этапы дома')(() => {
    const all = {}; for (const f in FURNITURE) all[f] = true;
    for (let s = 0; s <= 6; s++) {
      World.setHome(s, all);
      const d = World.locs.home.door;
      ok('дом этап ' + s, World.walkable(d.x, d.z), 'детей в группе ' + World.homeGroup.children.length);
    }
    S.stage = 6; S.furniture = all;
    this.mom.position.set(30, 0, 0); this.closePanel();
    this.goToLoc('home'); let n = 0; while (this.mom.userData.path.length && n < 3000) { this.updateGame(0.05); n++; }
    ok('путь к большому дому', this.panelLoc === 'home');
    this.closePanel();
  });
  step('сон и время')(() => {
    S.time = 22; S.energy = 20; const d0 = S.day;
    this.advanceSteps(9, 'sleep');
    ok('сон до утра', S.day === d0 + 1 && S.energy > 60, 'энергия ' + S.energy.toFixed(0) + ', ' + fmtTime(S.time));
    S.day = 6; this.newDay();
    ok('зима', seasonOf(6) === 1 && World.snow.visible);
  });
  step('сенсорное управление')(() => {
    S.stage = 0; World.setHome(0, {}); this.closePanel(); this.busy = false;
    this.mom.position.set(0, 0, 0); this.mom.userData.path = []; this.updateCamera(1);
    const el = this.renderer.domElement;
    const fire = (type, id, x, y) => el.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, isPrimary: id === 1, bubbles: true, button: 0 }));
    const W = window.innerWidth, H = window.innerHeight;
    fire('pointerdown', 1, W * 0.3, H * 0.7); fire('pointerup', 1, W * 0.3, H * 0.7);
    ok('тап пальцем — мама идёт', this.mom.userData.path.length > 0);
    this.mom.userData.path = [];
    const y0 = this.cam.yaw;
    fire('pointerdown', 1, 300, 300); fire('pointermove', 1, 340, 300); fire('pointermove', 1, 420, 310); fire('pointerup', 1, 420, 310);
    ok('провести пальцем — камера вращается, мама стоит', this.cam.yaw !== y0 && this.mom.userData.path.length === 0);
    const d0 = this.cam.dist;
    fire('pointerdown', 1, 400, 300); fire('pointerdown', 2, 500, 300);
    fire('pointermove', 2, 700, 300); fire('pointerup', 2, 700, 300); fire('pointerup', 1, 400, 300);
    ok('два пальца — приближение', this.cam.dist < d0 && this.mom.userData.path.length === 0, d0.toFixed(1) + ' → ' + this.cam.dist.toFixed(1));
    // мини-игра пальцем
    MG.start('office', { title: 't', payFor: () => 1 }, () => { }); MG.begin();
    MG.game.spots.push({ x: 300, y: 200, life: 2, kind: 'coffee', r: 0 });
    const r = MG.canvas.getBoundingClientRect();
    MG.canvas.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 5, pointerType: 'touch', clientX: r.left + 300 * r.width / 720, clientY: r.top + 200 * r.height / 440, bubbles: true }));
    ok('мини-игра: тап пальцем', MG.game.cleaned === 1, 'холст ' + Math.round(r.width) + '×' + Math.round(r.height));
    MG.active = false; MG.state = 'idle'; MG.el.classList.add('hidden');
  });
  step('сохранение')(() => {
    S.money = 777; this.save();
    const d = this.loadSave();
    ok('сохранение/загрузка', d && d.money === 777);
  });
  const el = document.getElementById('errlog');
  el.style.display = 'block'; el.style.background = '#123'; el.style.maxHeight = '100vh'; el.style.fontSize = '13px';
  el.textContent = out.join('\n');
  localStorage.removeItem(SAVE_KEY);
};

window.addEventListener('load', () => Game.init());
