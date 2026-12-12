'use strict';
/* ============================================================
   Основная логика игры
   ============================================================ */

const SAVE_KEY = 'superigra_save_v2';
const OLD_SAVE_KEY = 'superigra_save_v1';
const CP_KEY = SAVE_KEY + '_cp';
const TIME_SPEED = 4 / 60;              // игровых часов за 1 реальную секунду (4 игровые минуты)
const WALK_SPEED = 6.2;
const BUS_FARE = 5;
const SEASONS = ['Осень', 'Зима', 'Весна', 'Лето'];
const SEASON_LEN = 5;                   // дней в сезоне
function seasonOf(day) { return Math.floor((day - 1) / SEASON_LEN) % 4; }

const FOODS = {
  bread: { name: 'Хлеб', icon: '🍞', price: 8, mom: 30, kid: 22, desc: 'Простой и сытный. Хватит маме на полдня.' },
  milk: { name: 'Молоко', icon: '🥛', price: 10, mom: 15, kid: 35, desc: 'Лучшая еда для малыша.' },
  porridge: { name: 'Каша', icon: '🥣', price: 16, mom: 40, kid: 42, desc: 'Тёплая каша — сытно и маме, и малышу.' },
  lunch: { name: 'Горячий обед', icon: '🍲', price: 35, mom: 70, kid: 70, desc: 'Полноценный обед: суп, второе и компот.' },
  fruit: { name: 'Фрукты', icon: '🍎', price: 12, mom: 12, kid: 15, mood: 8, desc: 'Витамины! Малыш радуется (+настроение).' },
  candy: { name: 'Конфеты', icon: '🍬', price: 9, mom: 0, kid: 5, mood: 12, desc: 'Почти не кормят, зато малыш счастлив.' }
};

const HOUSES = [
  { name: 'Пустой участок', cost: 0, sleep: 3.5, comfort: 0, desc: '' },
  { name: 'Шалаш из веток', cost: 40, sleep: 6, comfort: 0.4, desc: 'Хоть какая-то крыша над головой. Сон станет лучше.' },
  { name: 'Палатка из брезента', cost: 180, sleep: 7, comfort: 0.7, desc: 'Не продувает и не промокает. Малышу спокойнее.' },
  { name: 'Деревянная хижина', cost: 550, sleep: 8, comfort: 1.1, desc: 'Настоящие стены! Можно поставить кровать, кроватку и стол.' },
  { name: 'Кирпичный домик', cost: 1300, sleep: 9, comfort: 1.4, desc: 'Тёплый и крепкий. Появятся счета за свет и воду.' },
  { name: 'Дом с окнами и дверью', cost: 3000, sleep: 10, comfort: 1.8, desc: 'Светлый уютный дом. Можно поставить шкаф и телевизор.' },
  { name: 'Большой дом с садом', cost: 6000, sleep: 11, comfort: 2.2, desc: 'Мечта: просторный дом и цветущий сад.' }
];
const BILLS = [0, 0, 0, 0, 12, 25, 40];   // свет и вода в день

const FURNITURE = {
  bedding: { name: 'Тёплая подстилка', icon: '🧺', price: 20, minStage: 1, maxStage: 2, desc: 'Сон лучше (+энергия ночью).' },
  toys: { name: 'Игрушки', icon: '🧸', price: 35, minStage: 1, desc: 'Малыш почти не скучает дома, игры веселее.' },
  bed: { name: 'Кровать', icon: '🛏️', price: 160, minStage: 3, desc: 'Сон заметно лучше.' },
  crib: { name: 'Детская кроватка', icon: '👶', price: 140, minStage: 3, desc: 'Малыш просыпается весёлым.' },
  table: { name: 'Стол и стулья', icon: '🪑', price: 90, minStage: 3, desc: 'Еда дома сытнее, малыш радуется.' },
  stove: { name: 'Плита', icon: '🍳', price: 240, minStage: 4, desc: 'Еда дома намного сытнее.' },
  rug: { name: 'Ковёр', icon: '🟥', price: 80, minStage: 4, desc: 'Дома уютнее.' },
  wardrobe: { name: 'Шкаф', icon: '🚪', price: 200, minStage: 5, desc: 'Порядок дома — мама спит спокойнее.' },
  tv: { name: 'Телевизор', icon: '📺', price: 380, minStage: 5, desc: 'Мультики! Малыш почти не скучает.' }
};

const VEHICLES = {
  scooter: { name: 'Самокат', icon: '🛴', price: 120, speed: 8, upkeep: 0, desc: 'Дёшево и быстрее, чем пешком.' },
  bike: { name: 'Велосипед', icon: '🚲', price: 320, speed: 10, upkeep: 0, desc: 'С детским креслом сзади.' },
  moped: { name: 'Мопед', icon: '🛵', price: 900, speed: 13, upkeep: 3, desc: 'Быстрый, но нужен бензин.' },
  oldcar: { name: 'Старая машина', icon: '🚗', price: 2400, speed: 15, upkeep: 8, desc: 'Ржавая, но едет. Часто ломается.' },
  newcar: { name: 'Новая машина', icon: '🚙', price: 5500, speed: 19, upkeep: 6, desc: 'Быстрая, надёжная и экономичная.' }
};
const VEH_ORDER = ['newcar', 'oldcar', 'moped', 'bike', 'scooter'];

const GEAR = {
  flashlight: { name: 'Фонарик', icon: '🔦', price: 30, desc: 'Ночью с ним светло: злодеи замечают маму позже и не решаются напасть.' },
  spray: { name: 'Перцовый баллончик', icon: '🧴', price: 45, desc: '+3 заряда. Если злодей подойдёт вплотную — баллончик его отпугнёт.' },
  lock: { name: 'Замок на дверь', icon: '🔒', price: 120, minStage: 3, desc: 'Воры больше не залезут в дом ночью.' }
};
const KID_AGES = [
  { name: 'Малыш', icon: '👶', from: 1 },
  { name: 'Дошкольник', icon: '🧒', from: 5 },
  { name: 'Школьник', icon: '🎒', from: 11 },
  { name: 'Подросток', icon: '🧑', from: 18 }
];
function kidAgeFor(day) { let a = 0; for (let i = 0; i < KID_AGES.length; i++) if (day >= KID_AGES[i].from) a = i; return a; }
const EDU = {
  kindergarten: { age: 1, name: 'детский сад', where: 'в садике', open: 7, dropEnd: 11, pickFrom: 15, close: 19 },
  school: { age: 2, name: 'школу', where: 'в школе', open: 7, dropEnd: 10, pickFrom: 13, close: 16 }
};
function isWorkday(day) { return day % 7 !== 0; }

const JOBS = {
  sweep: { name: 'Подметать улицу', loc: 'janitor', game: 'sweep', pay: 22, hours: 2, energy: 10, open: [6, 20], minExp: 0, minStage: 0, desc: 'Смести листья и мусор с тротуара.' },
  floor: { name: 'Мыть полы в кафе', loc: 'cafe', game: 'scrub', pay: 28, hours: 2, energy: 11, open: [8, 22], minExp: 0, minStage: 0, desc: 'Отмыть пол в зале после посетителей.' },
  sand: { name: 'Посыпать дорожки песком', loc: 'park', game: 'sand', pay: 34, hours: 2, energy: 12, open: [6, 17], minExp: 0, minStage: 0, winter: true, desc: 'Зимняя работа: посыпать лёд в парке.' },
  dishes: { name: 'Мыть посуду', loc: 'canteen', game: 'dishes', pay: 36, hours: 3, energy: 12, open: [9, 20], minExp: 3, minStage: 0, desc: 'Перемыть гору тарелок после обеда.' },
  carwash: { name: 'Мойщица машин', loc: 'carwash', game: 'carwash', pay: 40, hours: 2, energy: 12, open: [8, 20], minExp: 4, minStage: 1, desc: 'Отмыть машины клиентов до блеска.' },
  courier: { name: 'Курьер', loc: 'courier', game: null, pay: 45, hours: 0, energy: 10, open: [9, 21], minExp: 6, minStage: 1, desc: 'Разнести 3 посылки по адресам. На своём транспорте — быстрее и выгоднее!' },
  shelves: { name: 'Раскладывать товар', loc: 'shop', game: 'shelves', pay: 45, hours: 3, energy: 13, open: [7, 21], minExp: 8, minStage: 1, desc: 'Разложить продукты по полкам универмага.' },
  warehouse: { name: 'Работа на складе', loc: 'warehouse', game: 'warehouse', pay: 55, hours: 3, energy: 15, open: [6, 18], minExp: 12, minStage: 2, desc: 'Сортировать коробки на конвейере.' },
  florist: { name: 'Флористка', loc: 'florist', game: 'florist', pay: 60, hours: 3, energy: 10, open: [9, 19], minExp: 16, minStage: 2, desc: 'Собирать букеты по заказам.' },
  waitress: { name: 'Официантка', loc: 'cafe', game: 'waitress', pay: 70, hours: 3, energy: 13, open: [10, 22], minExp: 20, minStage: 3, desc: 'Разносить заказы гостям кафе.' },
  cashier: { name: 'Продавщица', loc: 'shop', game: 'cashier', pay: 95, hours: 3, energy: 12, open: [8, 21], minExp: 25, minStage: 3, desc: 'Работать на кассе и считать сдачу.' },
  seamstress: { name: 'Швея', loc: 'atelier', game: 'seamstress', pay: 98, hours: 3, energy: 10, open: [9, 19], minExp: 30, minStage: 3, desc: 'Шить одежду по выкройкам.' },
  office: { name: 'Уборщица в офисе', loc: 'office', game: 'office', pay: 100, hours: 3, energy: 14, open: [16, 24], minExp: 36, minStage: 4, desc: 'Вечерняя уборка в бизнес-центре.' },
  cook: { name: 'Помощница повара', loc: 'restaurant', game: 'cook', pay: 150, hours: 4, energy: 16, open: [10, 22], minExp: 45, minStage: 5, desc: 'Работа на кухне ресторана. Лучшая зарплата!' }
};

let S = null;
function defaultState() {
  return {
    v: 2, day: 1, time: 22.5, money: 12, earned: 0, exp: 0, jobsDone: 0,
    momHunger: 65, kidHunger: 55, energy: 45, kidMood: 35, momHealth: 100, kidHealth: 100,
    stage: 0, furniture: {}, inv: { bread: 1, milk: 1, porridge: 0, lunch: 0, fruit: 0, candy: 0 },
    vehicles: {}, riding: false,
    gear: { flashlight: false, spray: 0, lock: false },
    kidAge: 0, kidAt: null, kidBack: 0, eduLoc: null, edu: { attended: 0, missed: 0 }, daily: {}, cleanDay: -9,
    ledger: { inc: {}, exp: {} }, lastDay: null,
    kidFollow: true, ended: false, mom: [0.2, 0.5], kid: [0.9, 0.9]
  };
}
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function fmtTime(t) { const h = Math.floor(t), m = Math.floor((t - h) * 60); return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }
function hasF(id) { return !!(S.furniture[id] && FURNITURE[id] && (!FURNITURE[id].maxStage || S.stage <= FURNITURE[id].maxStage) && S.stage >= FURNITURE[id].minStage); }
function sumObj(o) { let s = 0; for (const k in o) s += o[k]; return s; }

const Game = {
  mode: 'menu', busy: false, paused: false, cutaway: false, panelLoc: null,
  cam: { yaw: 0.785, pitch: 0.92, dist: 24, tx: 0, tz: 0 },
  trail: [], kidPath: [], pendingLoc: null, pendingItem: null, hoverId: null, labels: {}, shopLabels: [],
  warn: {}, courier: null, vehMesh: null, vehId: null,

  init: function () {
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.touch ? 1.5 : 2));
    r.setSize(window.innerWidth, window.innerHeight);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.domElement.id = 'view';
    document.body.insertBefore(r.domElement, document.body.firstChild);
    this.camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 700);
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight; this.camera.updateProjectionMatrix();
      r.setSize(window.innerWidth, window.innerHeight);
    });

    World.init();
    Shop.build();
    MG.init();
    this.mom = makeMom(); this.kid = null; this.setKidModel(0);
    addMoodSprite(this.mom, '😊', 0.5);
    this.flash = new THREE.PointLight(0xfff2cc, 0, 10, 1.5); this.flash.position.set(0, 1.4, 0.8); this.mom.add(this.flash);
    Crime.init(World.scene);
    World.scene.add(this.mom); World.scene.add(this.kid);
    this.mom.visible = this.kid.visible = false;
    this.mom.userData.path = [];
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.5, 24), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.12; ring.visible = false; World.scene.add(ring); this.marker = ring;

    this.makeLabels();
    this.bindInput();
    this.bindUI();
    World.setHome(0, {}); World.setSeason(0);
    this.showMenu();
    this.clock = new THREE.Clock();
    this.loop();
    this.runTestHooks();
  },

  inGame: function () { return this.mode === 'game' || this.mode === 'shop'; },
  curScene: function () { return this.mode === 'shop' ? Shop.scene : World.scene; },
  curNav: function () { return this.mode === 'shop' ? Shop.nav : World.nav; },

  /* ---------------- Меню ---------------- */
  showMenu: function () {
    if (this.mode === 'shop') this.exitShop(true);
    this.stopCourier(true);
    Crime.clear();
    this.mode = 'menu';
    document.getElementById('menu').classList.remove('hidden');
    document.getElementById('hud').classList.add('hidden');
    document.getElementById('gameover').classList.add('hidden');
    document.getElementById('btn-continue').disabled = !this.loadSave();
    this.mom.visible = this.kid.visible = false;
    if (this.vehMesh) this.vehMesh.visible = false;
    this.setAlert(null); this.setVignette(0);
    if (S) World.setHome(S.stage, S.furniture);
  },
  newGame: function () {
    if (this.loadSave() && !window.confirm('Начать новую игру? Текущее сохранение будет удалено.')) return;
    localStorage.removeItem(SAVE_KEY); localStorage.removeItem(CP_KEY); localStorage.removeItem(OLD_SAVE_KEY);
    S = defaultState();
    document.getElementById('menu').classList.add('hidden');
    this.mode = 'cutscene';
    Cutscene.start(() => this.enterGame(true));
  },
  normalize: function (d) {
    const s = Object.assign(defaultState(), d);
    s.inv = Object.assign(defaultState().inv, d.inv || {});
    s.vehicles = Object.assign({}, d.vehicles || {});
    s.gear = Object.assign(defaultState().gear, d.gear || {});
    s.edu = Object.assign(defaultState().edu, d.edu || {});
    s.daily = d.daily || {};
    s.ledger = d.ledger && d.ledger.inc ? d.ledger : { inc: {}, exp: {} };
    s.v = 2;
    return s;
  },
  continueGame: function () {
    const d = this.loadSave(); if (!d) return;
    S = this.normalize(d);
    document.getElementById('menu').classList.add('hidden');
    document.getElementById('gameover').classList.add('hidden');
    this.fade(1, 0);
    this.enterGame(false);
  },
  setupWorldForIntro: function () {
    World.setHome(0, {}); World.setSeason(0);
    this.mom.visible = this.kid.visible = false;
  },
  enterGame: function (fresh) {
    this.mode = 'game';
    World.scene.add(this.mom); World.scene.add(this.kid); World.scene.add(this.marker);
    setPose(this.mom, 'stand'); setPose(this.kid, 'stand');
    this.mom.rotation.set(0, 0, 0); this.kid.rotation.set(0, 0, 0);
    World.setHome(S.stage, S.furniture);
    World.setSeason(seasonOf(S.day));
    S.kidAge = kidAgeFor(S.day); this.setKidModel(S.kidAge);
    Crime.clear(); Crime.policeUntil = -1;
    this.mom.visible = this.kid.visible = true;
    this.mom.position.set(S.mom[0], 0, S.mom[1]); this.kid.position.set(S.kid[0], 0, S.kid[1]);
    this.mom.userData.path = []; this.kidPath = []; this.trail = []; this.pendingLoc = null; this.pendingItem = null; this.pendingNPC = null;
    this.cam.tx = S.mom[0]; this.cam.tz = S.mom[1];
    if (!S.kidFollow && !S.kidAt) this.sendKidHome(true);
    if (S.kidAt) this.kid.visible = false;
    this.warn = {}; this.dead = false;
    document.getElementById('hud').classList.remove('hidden');
    document.getElementById('gameover').classList.add('hidden');
    this.closePanel(); this.closeCard();
    this.paused = false; this.busy = false;
    this.applyRide();
    setTimeout(() => this.fade(0), 100);
    if (fresh) {
      setTimeout(() => this.toast('Ночь. Денег почти нет. Нужно где-то переночевать…'), 1200);
      setTimeout(() => this.toast('Нажмите на участок (🏠) и выберите «Спать».'), 4500);
    }
    setTimeout(() => this.showBusTip(), fresh ? 7000 : 1500);
    this.updateHUD(true);
    this.save();
    if (fresh || !localStorage.getItem(CP_KEY)) this.saveCheckpoint();
  },

  /* ---------------- Сохранение ---------------- */
  save: function () {
    if (!this.inGame() && this.mode !== 'ending') return;
    if (this.dead) return;
    if (this.mode === 'shop') { const d = World.locs.shop.door; S.mom = [d.x, d.z]; S.kid = S.kidFollow ? [d.x + 0.8, d.z + 0.4] : [+this.kid.position.x.toFixed(2), +this.kid.position.z.toFixed(2)]; }
    else {
      S.mom = [+this.mom.position.x.toFixed(2), +this.mom.position.z.toFixed(2)];
      S.kid = [+this.kid.position.x.toFixed(2), +this.kid.position.z.toFixed(2)];
    }
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { }
  },
  saveCheckpoint: function () {
    this.save();
    try { localStorage.setItem(CP_KEY, JSON.stringify(S)); } catch (e) { }
  },
  loadSave: function () {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (d) return d;
      return JSON.parse(localStorage.getItem(OLD_SAVE_KEY));
    } catch (e) { return null; }
  },

  /* ---------------- Ввод ---------------- */
  bindInput: function () {
    const el = this.renderer.domElement;
    let rdrag = false, lx = 0, ly = 0, downX = 0, downY = 0, ldown = false;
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
        this.cam.dist = clamp(gesture.dist0 * gesture.d0 / Math.max(20, g.d), 6, 70);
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
      this.cam.dist = clamp(this.cam.dist * (e.deltaY > 0 ? 1.12 : 0.89), 6, 70);
    }, { passive: false });
    window.addEventListener('keydown', e => {
      if (e.code === 'Space' && this.mode === 'cutscene') { e.preventDefault(); Cutscene.skip(); }
      if (!this.inGame()) return;
      if (e.code === 'KeyQ') this.cam.yaw += 0.15;
      if (e.code === 'KeyE') this.cam.yaw -= 0.15;
      if (e.code === 'Escape') { this.closePanel(); this.closeCard(); }
      if (e.code === 'KeyH') this.toggleCut();
      if (e.code === 'KeyR') this.toggleRide();
    });
  },

  raycastScreen: function (x, y) {
    const v = new THREE.Vector2(x / window.innerWidth * 2 - 1, -(y / window.innerHeight) * 2 + 1);
    const rc = this.raycaster || (this.raycaster = new THREE.Raycaster());
    rc.setFromCamera(v, this.camera);
    return rc;
  },
  pickLoc: function (x, y) {
    if (this.mode === 'shop') { const it = Shop.pick(this.raycastScreen(x, y)); return it ? 'item:' + Shop.items.indexOf(it) : null; }
    const hit = this.raycastScreen(x, y).intersectObjects(World.interactables, false)[0];
    return hit ? hit.object.userData.locId : null;
  },

  onClick: function (x, y) {
    if (!this.inGame() || this.busy || MG.active || this.dead) return;
    if (this.mode === 'shop') {
      const it = Shop.pick(this.raycastScreen(x, y));
      if (it) { this.goToItem(it); return; }
    } else {
      const rc0 = this.raycastScreen(x, y);
      const npc = World.pickNPC(rc0);
      if (npc) { this.goToNPC(npc); return; }
      if (Crime.list.length && rc0.intersectObjects(Crime.list.map(v => v.o), true).length) { this.toast('😠 Это злодей. Лучше держаться от него подальше!', 'bad'); return; }
      const locId = this.pickLoc(x, y);
      if (locId) { this.goToLoc(locId); return; }
    }
    this.releaseNPC();
    const rc = this.raycastScreen(x, y);
    const p = new THREE.Vector3();
    if (rc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p)) {
      this.closePanel(); this.closeCard();
      this.pendingLoc = null; this.pendingItem = null;
      this.walkTo(p.x, p.z);
    }
  },

  walkTo: function (x, z) {
    const m = this.mom.position;
    const path = this.curNav().findPath(m.x, m.z, x, z);
    this.mom.userData.path = path;
    const last = path[path.length - 1];
    if (last) { this.marker.position.set(last.x, 0.12, last.z); this.marker.visible = true; this.markerT = 1.2; }
  },

  releaseNPC: function () { if (this.pendingNPC) { this.pendingNPC.hold = false; this.pendingNPC = null; } },
  goToNPC: function (npc) {
    this.closePanel(); this.closeCard(); this.pendingLoc = null; this.pendingItem = null;
    if (this.pendingNPC && this.pendingNPC !== npc) this.pendingNPC.hold = false;
    npc.hold = true; npc.holdT = 0; npc.holdAt = this.mom.position;
    const o = npc.o.position, m = this.mom.position, d = Math.hypot(o.x - m.x, o.z - m.z);
    if (d < 2) { this.pendingNPC = null; faceTo(this.mom, o.x, o.z); this.openNPC(npc); return; }
    this.pendingNPC = npc;
    this.walkTo(o.x + (m.x - o.x) / d * 1.1, o.z + (m.z - o.z) / d * 1.1);
  },
  openNPC: function (npc) { this.talkNPC = npc; npc.hold = true; npc.holdT = 0; npc.holdAt = this.mom.position; this.openPanel('npc'); },
  fillNPC: function (add, row) {
    const n = this.talkNPC; if (!n) return;
    const lines = ['«Хорошего дня!»', '«Простите, я спешу.»', '«Ну и погодка сегодня…»', '«Какой у вас славный ребёнок!»', '«Автобус опять опаздывает.»', '«Здравствуйте!»'];
    if (n.kind !== 'kind') { add('<h3>😐 Прохожий</h3>'); add(lines[(n.idx + S.day) % lines.length], 'note'); add('Обычный прохожий — идёт по своим делам.', 'note'); return; }
    add('<h3>😊 Добрый человек</h3>');
    const helped = this.npcHelped || (this.npcHelped = {});
    if (helped[n.idx] === S.day) { add('«Удачи вам! Держитесь, всё обязательно получится.»', 'note'); return; }
    const type = ['food', 'money', 'job'][(n.idx + S.day) % 3];
    const done = () => { helped[n.idx] = S.day; Sfx.coin(); this.updateHUD(true); };
    if (type === 'food') {
      add('«Возьмите, пожалуйста, для ребёнка — у меня лишнее.»', 'note');
      row('🥛🍞 Молоко и хлеб', 'Бесплатно', 'Взять', () => { S.inv.milk++; S.inv.bread++; done(); this.closePanel(); this.toast('Спасибо доброму человеку! +🥛 +🍞', 'good'); }, false, true);
    } else if (type === 'money') {
      const sum = 10 + (n.idx * 7 + S.day * 3) % 16;
      add('«Вот, возьмите немного — вам сейчас нужнее.»', 'note');
      row('💰 ' + sum + ' монет', 'Помощь от души', 'Взять', () => { this.earn(sum, '😊 Помощь добрых людей'); done(); this.closePanel(); this.toast('Добрый человек дал ' + sum + ' 💰', 'good'); }, false, true);
    } else {
      add('«Не поможете донести сумки до дома? Я заплачу!»', 'note');
      row('🛍 Помочь с сумками', '1 час · энергия −5 · оплата 20 💰', 'Помочь', () => this.npcJob(n), S.energy < 8, true);
    }
  },
  npcJob: function (n) {
    this.closePanel(); this.busy = true; this.fade(1);
    setTimeout(() => {
      this.advanceSteps(1, 'work'); if (this.dead) return;
      S.energy = clamp(S.energy - 5, 0, 100);
      this.earn(20, '😊 Подработка у прохожего'); this.npcHelped[n.idx] = S.day;
      this.fade(0); this.busy = false; Sfx.coin();
      this.toast('Вы помогли донести сумки: +20 💰', 'good'); this.updateHUD(true);
    }, 700);
  },

  goToLoc: function (id) {
    const L = World.locs[id]; if (!L) return;
    this.closePanel(); this.releaseNPC();
    const m = this.mom.position;
    if (Math.hypot(m.x - L.door.x, m.z - L.door.z) < 2.2) { this.pendingLoc = null; this.mom.userData.path = []; this.arrive(id); return; }
    this.pendingLoc = id;
    this.walkTo(L.door.x, L.door.z);
  },
  arrive: function (id) {
    if (id === 'shop') { this.enterShop(); return; }
    this.openPanel(id);
  },

  /* ---------------- Цикл ---------------- */
  loop: function () {
    requestAnimationFrame(() => this.loop());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.frame(dt);
  },
  frame: function (dt) {
    let scene = World.scene;
    const cityAlive = this.mode !== 'cutscene' || Cutscene.phase === 'street';
    if (cityAlive) {
      Traffic.peds = this.mode === 'game' ? [this.mom.position, this.kid.position] : [];
      Traffic.update(dt); World.updateNPCs(dt);
    }
    if (this.mode === 'cutscene') { Cutscene.update(dt); scene = Cutscene.scene(); }
    else if (this.mode === 'menu') this.updateMenu(dt);
    else if (this.mode === 'game' || this.mode === 'shop') { this.updateGame(dt); scene = this.curScene(); }
    else if (this.mode === 'ending') { Ending.update(dt); this.animActors(dt); }
    else if (this.mode === 'over') this.updateOver(dt);
    if (MG.active) MG.update(dt);
    if (this.selfTesting) return;
    this.renderer.render(scene, this.camera);
    this.updateLabels();
  },

  updateMenu: function (dt) {
    this.menuT = (this.menuT || 0) + dt;
    const a = this.menuT * 0.05;
    this.camera.position.set(Math.sin(a) * 34, 16, -6 + Math.cos(a) * 34);
    this.camera.lookAt(0, 0, -8);
    World.updateTime(18.6, { x: 0, z: -8 }, dt);
  },

  momSpeed: function () {
    if (S.riding && this.vehId) return VEHICLES[this.vehId].speed;
    return (S.energy < 15 ? 3.8 : WALK_SPEED) * (S.momHunger <= 0 ? 0.8 : 1);
  },

  updateGame: function (dt) {
    const running = !this.paused && !this.busy && !MG.active && !this.dead;
    if (running) {
      this.advance(dt * TIME_SPEED, 'awake');
      if (this.dead) return;
      if (S.energy <= 0 && !this.busy) this.faint();
      Crime.update(dt, this);
      if (this.dead) return;
      this.eduReminders();
    }
    this.flash.intensity = S.gear.flashlight && this.mode === 'game' && World.daylight(S.time) < 0.5 ? 1.4 : 0;
    const inShop = this.mode === 'shop';
    // движение мамы
    const mom = this.mom, path = mom.userData.path;
    let moving = false;
    this.waiting = false;
    if (path.length && !this.busy && !MG.active && !this.dead) {
      const p = path[0];
      const dx = p.x - mom.position.x, dz = p.z - mom.position.z, d = Math.hypot(dx, dz);
      const step = this.momSpeed() * dt;
      const nx = d <= step ? p.x : mom.position.x + dx / d * step, nz = d <= step ? p.z : mom.position.z + dz / d * step;
      if (!inShop && !Traffic.mayStep(mom.position.x, mom.position.z, nx, nz)) {
        this.waiting = true; this.waitCross = Traffic.crosswalkAt(nx, nz);
        faceTo(mom, p.x, p.z, Math.min(1, dt * 6));
        if (!this.pedWait && (!this.waitToastT || performance.now() - this.waitToastT > 15000)) { this.waitToastT = performance.now(); this.toast('🚦 Красный. Нажмите 🔘 кнопку светофора — зелёный загорится через пару секунд.'); }
      } else {
        mom.position.x = nx; mom.position.z = nz;
        if (d <= step) path.shift(); else faceTo(mom, p.x, p.z, Math.min(1, dt * 12));
        moving = true;
      }
      if (!path.length) this.onPathEnd();
    }
    this.updatePedButton();
    if (!S.riding || !this.vehId) animPerson(mom, moving, dt, 9 * Math.min(1.4, this.momSpeed() / WALK_SPEED));
    else animPerson(mom, false, dt);
    if (!inShop) mom.position.y = World.groundY(mom.position.x, mom.position.z);
    else mom.position.y = 0;
    this.updateVehicle(dt, moving);
    this.updateKid(dt, moving);
    if (!inShop) {
      this.updateCourier(dt);
      this.checkTraffic();
      if (this.dead) return;
    } else if (mom.position.z > Shop.exitPt.z + 0.3 && !this.busy) { this.exitShop(); return; }
    if (this.marker.visible) { this.markerT -= dt; this.marker.material.opacity = Math.max(0, this.markerT / 1.2); if (this.markerT <= 0 || !path.length) this.marker.visible = false; }
    this.updateCamera(dt);
    if (!inShop) { World.updateTime(S.time, { x: this.cam.tx, z: this.cam.tz }, dt); this.applyCutaway(); }
    this.hudT = (this.hudT || 0) - dt;
    if (this.hudT <= 0) { this.hudT = 0.25; this.updateHUD(); }
    this.saveT = (this.saveT || 0) + dt;
    if (this.saveT > 15) { this.saveT = 0; this.save(); }
    this.hoverT = (this.hoverT || 0) - dt;
    if (this.hoverT <= 0 && this.mouseX !== undefined) {
      this.hoverT = 0.1;
      this.hoverId = this.pickLoc(this.mouseX, this.mouseY);
      this.renderer.domElement.style.cursor = this.hoverId ? 'pointer' : 'default';
    }
  },
  onPathEnd: function () {
    if (this.pendingLoc) {
      const id = this.pendingLoc; this.pendingLoc = null;
      const L = World.locs[id]; faceTo(this.mom, L.x, L.z);
      this.arrive(id);
    } else if (this.pendingItem) {
      const it = this.pendingItem; this.pendingItem = null;
      faceTo(this.mom, it.x, it.z);
      this.openCard(it);
    } else if (this.pendingNPC) {
      const n = this.pendingNPC; this.pendingNPC = null;
      faceTo(this.mom, n.o.position.x, n.o.position.z);
      this.openNPC(n);
    }
  },

  animActors: function (dt) { animPerson(this.mom, false, dt); animPerson(this.kid, false, dt); },

  updateCamera: function (dt) {
    const c = this.cam, m = this.mom.position;
    const k = Math.min(1, dt * 4);
    c.tx += (m.x - c.tx) * k; c.tz += (m.z - c.tz) * k;
    let yaw = c.yaw, dist = c.dist;
    if (this.mode === 'shop') {
      // камера в магазине — со стороны входа, чтобы стены не мешали
      c.yaw = clamp(c.yaw, -0.9, 0.9); yaw = c.yaw;
      dist = clamp(c.dist, 6, 17);
    }
    const cp = Math.cos(c.pitch);
    this.camera.position.set(c.tx + Math.sin(yaw) * cp * dist, Math.sin(c.pitch) * dist, c.tz + Math.cos(yaw) * cp * dist);
    this.camera.lookAt(c.tx, 0.8, c.tz);
  },

  /* ---------------- Дорога: машины ---------------- */
  checkTraffic: function () {
    if (this.dead || this.busy) return;
    const inCar = S.riding && this.vehId && makeVehicleInfo(this.vehId).hidden;
    if (!inCar && Traffic.hitTest(this.mom.position.x, this.mom.position.z, 0.2)) { this.hitByCar('mom'); return; }
    if (this.kid.visible && this.kid.parent === World.scene && Traffic.hitTest(this.kid.position.x, this.kid.position.z, 0.15)) this.hitByCar('kid');
  },
  hitByCar: function (who) {
    Sfx.crash();
    const o = who === 'mom' ? this.mom : this.kid;
    this.lastHit = who + ' @' + o.position.x.toFixed(1) + ',' + o.position.z.toFixed(1) + ' cw=' + (Traffic.crosswalkAt(o.position.x, o.position.z) || {}).name + ' sigA=' + Traffic.sig.inter.t.toFixed(1) + ' a1=' + Traffic.sig.a1.t.toFixed(1) + ' a2=' + Traffic.sig.a2.t.toFixed(1) + ' b1=' + Traffic.sig.b1.t.toFixed(1) + ' cars:' + Traffic.cars.filter(c => c.v > 0.8 && Math.abs((c.lane.axis === 'x' ? o.position.x : o.position.z) - c.s) < 4).map(c => (c.bus ? 'BUS ' : '') + c.lane.axis + c.lane.dir + ' s=' + c.s.toFixed(1) + ' v=' + c.v.toFixed(1)).join(';');
    o.rotation.x = -Math.PI / 2; o.position.y = 0.2;
    this.gameOver(who === 'mom' ? 'Маму сбила машина. Переходите дорогу только по «зебре» на зелёный свет!' : 'Ребёнка сбила машина. Переходите дорогу только по «зебре» на зелёный свет!', true);
  },

  /* ---------------- Свой транспорт ---------------- */
  bestVehicle: function () { return VEH_ORDER.find(v => S.vehicles[v]) || null; },
  toggleRide: function () {
    if (this.mode !== 'game' || this.busy) return;
    const v = this.bestVehicle();
    if (!v) { this.toast('Своего транспорта пока нет. Самокат и другое можно купить в 🛒 Универмаге.', 'bad'); return; }
    S.riding = !S.riding;
    this.applyRide();
    this.toast(S.riding ? VEHICLES[v].icon + ' Мама едет: ' + VEHICLES[v].name + (S.kidFollow ? ' (ребёнок с ней)' : '') : '🚶 Мама идёт пешком');
    this.updateHUD(true);
  },
  applyRide: function () {
    const v = S && S.riding ? this.bestVehicle() : null;
    if (!v) { if (S) S.riding = false; }
    if (this.vehMesh && this.vehId !== v) { this.vehMesh.parent && this.vehMesh.parent.remove(this.vehMesh); this.vehMesh = null; }
    this.vehId = v;
    if (v && !this.vehMesh) { this.vehMesh = makeVehicle(v); World.scene.add(this.vehMesh); }
    const info = v ? makeVehicleInfo(v) : null;
    if (!v) {
      if (this.mom.userData.pose !== 'stand') setPose(this.mom, 'stand');
      this.mom.position.y = 0; this.mom.visible = this.inGame() || this.mode === 'ending';
      if (this.kid.userData.pose !== 'stand') { setPose(this.kid, 'stand'); this.kid.position.y = 0; this.trail = []; }
      this.kid.visible = true;
      return;
    }
    this.vehMesh.visible = this.mode === 'game';
    setPose(this.mom, info.pose === 'hidden' ? 'stand' : info.pose);
    this.mom.visible = info.pose !== 'hidden';
  },
  updateVehicle: function (dt, moving) {
    if (!S.riding || !this.vehId || !this.vehMesh || this.mode !== 'game') return;
    const u = this.vehMesh.userData, m = this.mom;
    const gy = World.groundY(m.position.x, m.position.z);
    this.vehMesh.position.set(m.position.x, gy, m.position.z);
    this.vehMesh.rotation.y = m.rotation.y;
    m.position.y = gy + (u.momY || 0);
    if (u.pose === 'ride' && moving) { m.userData.legL.rotation.x = -1.45 + Math.sin(performance.now() / 120) * 0.35; m.userData.legR.rotation.x = -1.45 - Math.sin(performance.now() / 120) * 0.35; }
    this.vehMesh.traverse(o => { if (o.geometry && o.geometry.type === 'TorusGeometry' && moving) o.rotation.x += dt * 12; });
  },

  /* ---------------- Ребёнок ---------------- */
  setKidModel: function (age) {
    if (this.kid && this.kid.userData.age === age) return;
    const old = this.kid, k = makeKid(age);
    k.userData.age = age; addMoodSprite(k, '😊', 0.45);
    if (old) {
      k.position.copy(old.position); k.rotation.copy(old.rotation); k.visible = old.visible;
      if (old.parent) { const p = old.parent; p.remove(old); p.add(k); }
    }
    this.kid = k;
  },
  kidAwayText: function () {
    if (S.kidAt === 'job') return 'Подросток на подработке.';
    return 'Ребёнок сейчас ' + (S.eduLoc === 'kindergarten' ? 'в садике' : 'в школе') + '.';
  },
  kidReturnHome: function () { S.kidAt = null; S.eduLoc = null; S.kidFollow = false; this.sendKidHome(true); },
  dropKid: function (id) {
    const E = EDU[id];
    S.kidAt = 'edu'; S.eduLoc = id; S.kidFollow = false; S.daily.checked = true; S.edu.attended++;
    S.kidMood = clamp(S.kidMood + 5, 0, 100);
    this.kid.visible = false; this.trail = [];
    this.closePanel(); Sfx.coin();
    this.toast('🎒 Ребёнок ' + E.where + '. Его там покормят. Заберите с ' + E.pickFrom + ':00 до ' + E.close + ':00!', 'good');
    this.updateHUD(true); this.save();
  },
  pickupKid: function (id) {
    S.kidAt = null; S.eduLoc = null; S.kidFollow = true;
    const k = this.kid; World.scene.add(k); setPose(k, 'stand'); k.visible = true;
    k.position.set(this.mom.position.x + 0.7, 0, this.mom.position.z + 0.5); this.trail = []; this.kidPath = [];
    S.kidMood = clamp(S.kidMood + 5, 0, 100);
    this.closePanel(); this.toast('Ребёнок снова с мамой 💛', 'good'); this.updateHUD(true);
  },
  teenJob: function () {
    S.daily.teenJob = true; S.kidAt = 'job'; S.kidBack = Crime.absTime() + 3; S.kidFollow = false;
    this.kid.visible = false; S.kidMood = clamp(S.kidMood - 6, 0, 100);
    this.closePanel(); this.toast('🧑 Подросток ушёл раздавать листовки. Вернётся через 3 часа.', 'good'); this.updateHUD(true);
  },
  teenClean: function () {
    S.daily.clean = true; this.closePanel(); this.busy = true; this.fade(1);
    setTimeout(() => {
      this.advanceSteps(1, 'awake'); if (this.dead) return;
      S.energy = clamp(S.energy + 12, 0, 100); S.kidMood = clamp(S.kidMood - 3, 0, 100); S.cleanDay = S.day;
      this.fade(0); this.busy = false;
      this.toast('🧹 Подросток убрал дом. Мама отдохнула (+12 энергии), ночью сон будет лучше.', 'good'); this.updateHUD(true);
    }, 700);
  },
  dailyChecks: function () {
    const D = S.daily, t = S.time, age = S.kidAge;
    if (S.kidAt === 'job' && Crime.absTime() >= S.kidBack) {
      this.kidReturnHome(); this.earn(30, '🧑 Подработка сына');
      this.toast('🧑 Подросток вернулся с подработки и принёс 30 💰!', 'good');
    }
    if (age === 3) {
      if (S.kidAt === 'edu' && Crime.absTime() >= S.kidBack) { this.kidReturnHome(); this.toast('🎒 Подросток вернулся из школы.'); }
      if (isWorkday(S.day) && t >= 8 && t < 14 && !D.teen) {
        D.teen = true;
        if (!S.kidFollow && !S.kidAt) { S.kidAt = 'edu'; S.eduLoc = 'school'; S.kidBack = Crime.absTime() + (14.5 - t); S.edu.attended++; this.kid.visible = false; this.toast('🎒 Подросток сам ушёл в школу.'); }
        else if (S.kidFollow) { S.edu.missed++; this.toast('Подросток сегодня пропустил школу — он с вами.', 'bad'); }
      }
      return;
    }
    const E = age === 1 ? EDU.kindergarten : age === 2 ? EDU.school : null;
    if (!E) return;
    if (isWorkday(S.day) && t >= E.dropEnd && !D.checked) {
      D.checked = true;
      if (S.kidAt !== 'edu') { S.edu.missed++; S.kidMood = clamp(S.kidMood - 8, 0, 100); this.toast((age === 1 ? 'Ребёнок пропустил садик' : 'Ребёнок пропустил школу') + '. Отводите его вовремя!', 'bad'); }
    }
    if (S.kidAt === 'edu' && t >= 12 && !D.fed) { D.fed = true; S.kidHunger = clamp(S.kidHunger + 45, 0, 100); }
    if (S.kidAt === 'edu' && (t >= E.close || t < 5)) {
      S.kidMood = clamp(S.kidMood - 15, 0, 100); this.kidReturnHome();
      this.toast((age === 1 ? 'Воспитательница' : 'Учительница') + ' сама привела ребёнка домой — его забыли забрать 😢', 'bad');
    }
  },
  // Подсказка про автобусы — показывается один раз в начале игры
  fillBusTip: function (add) {
    const p = document.getElementById('panel');
    add('<h3>🚌 Автобусы экономят время</h3>');
    add('Город большой, пешком далеко. На остановках 🚌 ходит автобус: доедете за несколько минут и без светофоров.');
    add('Как ехать', 'section');
    add('1. Нажмите на остановку 🚌 (у неё жёлтая подпись).<br>2. Мама сама дойдёт до неё.<br>3. Выберите, куда ехать, и нажмите «Поехать».', 'note');
    add('Проезд ' + BUS_FARE + ' 💰, ребёнок едет бесплатно.', 'note');
    add('Остановки', 'section');
    add(World.STOPS.map(s => '🚌 «' + s.name + '»').join('<br>'), 'note');
    add('Ближайшая — «Участок №7», прямо у вашего участка. Удобно ездить в школу, садик и на работу.', 'note');
    const b = document.createElement('button'); b.className = 'primary wide'; b.textContent = 'Понятно';
    b.onclick = () => { Sfx.click(); this.closePanel(); };
    p.appendChild(b);
  },
  showBusTip: function () {
    if (S.tips && S.tips.bus) return;
    if (this.selfTesting || location.hash || this.mode !== 'game' || this.dead || MG.active) return;
    if (this.panelLoc) { setTimeout(() => this.showBusTip(), 3000); return; }
    S.tips = Object.assign({}, S.tips, { bus: true }); this.save();
    this.openPanel('tipbus');
  },
  // Пешеходная кнопка: видна, пока мама ждёт у «зебры» на красный
  updatePedButton: function () {
    const el = document.getElementById('ped-btn');
    const show = this.waiting && this.waitCross && this.mode === 'game';
    if (!show) this.pedWait = null;
    el.classList.toggle('hidden', !show);
    el.classList.toggle('pressed', !!this.pedWait);
  },
  pressPedButton: function () {
    const c = this.waitCross;
    if (!this.waiting || !c) return;
    const sec = c.sig.request(c.road);
    this.pedWait = c;
    Sfx.tone(1200, 0.06, 'square', 0.03); setTimeout(() => Sfx.tone(1200, 0.06, 'square', 0.03), 120);
    this.toast(sec > 0 ? '🔘 Кнопка нажата. Зелёный через ' + Math.max(1, Math.round(sec)) + ' сек.' : '🟢 Зелёный — можно идти!', 'good');
    this.updatePedButton();
  },
  // Сколько игровых минут идти пешком до точки (по сетке, с запасом на светофоры)
  tripMinutes: function (to) {
    const m = this.mom.position, p = World.nav.findPath(m.x, m.z, to.x, to.z);
    let len = 0, x = m.x, z = m.z;
    for (const q of p) { len += Math.hypot(q.x - x, q.z - z); x = q.x; z = q.z; }
    const min = len / WALK_SPEED * TIME_SPEED * 60 + 10;
    return Math.max(5, Math.round(min / 5) * 5);
  },
  // Заранее напоминаем отвести ребёнка в садик/школу: утром, за 1,5 часа и за 45 минут
  eduReminders: function () {
    const age = S.kidAge, E = age === 1 ? EDU.kindergarten : age === 2 ? EDU.school : null;
    if (!E || this.selfTesting || !isWorkday(S.day) || S.daily.checked || S.kidAt === 'edu') return;
    const left = E.dropEnd - S.time;
    if (S.time < 6 || left <= 0) return;
    const lvl = left <= 0.75 ? 3 : left <= 1.5 ? 2 : 1;
    if (lvl <= (S.daily.eduRem || 0)) return;
    S.daily.eduRem = lvl;
    const place = age === 1 ? '🧸 детский сад' : '🏫 школу', till = E.dropEnd + ':00';
    const trip = this.tripMinutes(World.locs[age === 1 ? 'kindergarten' : 'school'].door);
    const kidHome = !S.kidFollow ? ' Сначала зайдите за ребёнком домой 🏠.' : '';
    if (lvl === 1) { this.toast('☀️ Сегодня ' + (age === 1 ? 'садик' : 'школа') + '! Отведите ребёнка в ' + place + ' до ' + till + '. Пешком отсюда ≈ ' + trip + ' мин.' + kidHome, 'good'); Sfx.chime(); }
    else if (lvl === 2) { this.toast('⏰ До ' + till + ' осталось полтора часа — пора выходить в ' + place + ' (пешком ≈ ' + trip + ' мин).' + kidHome); Sfx.alarm(); }
    else { this.toast('⚠ Осталось 45 минут! Скорее ведите ребёнка в ' + place + '. Быстрее всего — на автобусе 🚌.' + kidHome, 'bad'); Sfx.alarm(); }
  },
  kidNear: function () { if (S.kidAt) return false; return this.mode === 'shop' ? S.kidFollow : Math.hypot(this.kid.position.x - this.mom.position.x, this.kid.position.z - this.mom.position.z) < 5; },
  kidHomeSpot: function () {
    if (S.stage === 0) return { x: 0.9, z: 0.9 };
    const d = World.locs.home.door;
    return { x: d.x + 1.4, z: d.z - 0.3 };
  },
  sendKidHome: function (instant) {
    const h = this.kidHomeSpot();
    if (this.kid.parent !== World.scene) World.scene.add(this.kid);
    if (this.kid.userData.pose !== 'stand') setPose(this.kid, 'stand');
    this.kid.position.y = 0; this.kid.visible = true;
    if (instant) { this.kid.position.set(h.x, 0, h.z); this.kidPath = []; }
    else this.kidPath = World.nav.findPath(this.kid.position.x, this.kid.position.z, h.x, h.z);
  },
  updateKid: function (dt, momMoving) {
    const kid = this.kid, mom = this.mom;
    if (S.kidAt) { kid.visible = false; return; }
    let moving = false;
    const riding = S.riding && this.vehId && this.mode === 'game';
    if (S.kidFollow && riding) {
      const u = this.vehMesh.userData;
      if (u.pose === 'hidden') { kid.visible = false; kid.position.set(mom.position.x, 0, mom.position.z); }
      else {
        kid.visible = true;
        const want = u.pose === 'stand_ride' ? 'stand' : 'ride';
        if (kid.userData.pose !== want) setPose(kid, want);
        const off = new THREE.Vector3(u.kid[0], 0, u.kid[2]).applyAxisAngle(new THREE.Vector3(0, 1, 0), mom.rotation.y);
        kid.position.set(mom.position.x + off.x, this.vehMesh.position.y + u.kid[1] - (want === 'ride' ? 0.2 : 0), mom.position.z + off.z);
        kid.rotation.y = mom.rotation.y;
      }
      this.trail = [];
      animPerson(kid, false, dt);
      return;
    }
    if (kid.userData.pose !== 'stand' && kid.userData.pose !== 'carry') { setPose(kid, 'stand'); kid.position.y = 0; }
    if (!kid.visible && this.inGame()) { kid.visible = true; kid.position.set(mom.position.x + 0.8, 0, mom.position.z + 0.5); }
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
        const speed = Math.max(dm > 4 ? 5.6 : 4.3, this.momSpeed() * 1.05);
        if (d > 0.01) {
          const step = Math.min(d, speed * dt);
          const nx = kid.position.x + dx / d * step, nz = kid.position.z + dz / d * step;
          if (this.mode === 'shop' || Traffic.mayStep(kid.position.x, kid.position.z, nx, nz)) {
            kid.position.x = nx; kid.position.z = nz;
            moving = true;
          }
          faceTo(kid, t.x, t.z, Math.min(1, dt * 12));
        }
      } else { this.trail = this.trail.slice(-3); faceTo(kid, mom.position.x, mom.position.z, Math.min(1, dt * 3)); }
    } else if (this.kidPath.length) {
      const p = this.kidPath[0];
      const dx = p.x - kid.position.x, dz = p.z - kid.position.z, d = Math.hypot(dx, dz), step = 3.8 * dt;
      const nx = d <= step ? p.x : kid.position.x + dx / d * step, nz = d <= step ? p.z : kid.position.z + dz / d * step;
      if (Traffic.mayStep(kid.position.x, kid.position.z, nx, nz)) {
        kid.position.x = nx; kid.position.z = nz;
        if (d <= step) this.kidPath.shift();
        moving = true;
      }
      faceTo(kid, p.x, p.z, Math.min(1, dt * 12));
    } else {
      const t = performance.now() / 1000;
      kid.userData.armR.rotation.x = -0.8 + Math.sin(t * 4) * 0.5;
      kid.rotation.y += Math.sin(t * 0.7) * dt * 0.6;
    }
    kid.position.y = this.mode === 'shop' ? 0 : World.groundY(kid.position.x, kid.position.z);
    animPerson(kid, moving, dt, 13);
  },
  toggleKid: function () {
    if (this.mode === 'shop') { this.toast('Сначала выйдите из магазина.'); return; }
    if (S.kidAt) { this.toast(this.kidAwayText() + (S.kidAt === 'edu' ? ' Заберите его там.' : '')); return; }
    if (S.kidFollow) {
      S.kidFollow = false; this.sendKidHome(false);
      this.toast('Ребёнок пошёл домой. Ему будет скучнее, зато работа займёт меньше времени.');
    } else {
      if (!this.kidNear()) { this.toast('Ребёнок дома. Сначала дойдите до него.', 'bad'); return; }
      S.kidFollow = true; this.trail = []; this.kidPath = [];
      this.toast('Ребёнок идёт с вами 💛');
    }
    this.updateHUD(true);
  },

  /* ---------------- Время и показатели ---------------- */
  sleepRate: function () {
    const clean = S.cleanDay === S.day || (S.cleanDay === S.day - 1 && S.time < 12);
    return HOUSES[S.stage].sleep + (hasF('bedding') ? 1.5 : 0) + (hasF('bed') ? 3 : 0) + (hasF('wardrobe') ? 0.5 : 0) + (clean ? 1 : 0);
  },
  kidMoodDecay: function (late) {
    if (S.kidAt === 'edu') return -0.4;
    if (S.kidAt === 'job') return 0.6;
    let d;
    if (S.kidFollow) d = 0.4;
    else d = Math.max(0.1, 1.6 - HOUSES[S.stage].comfort * 0.5 - (hasF('toys') ? 0.6 : 0) - (hasF('rug') ? 0.2 : 0) - (hasF('tv') ? 0.5 : 0)) * (S.kidAge >= 3 ? 0.5 : 1);
    if (late) d += 0.5;
    if (S.kidHunger < 20) d += 1.5;
    return d;
  },
  advance: function (h, mode) {
    const sleeping = mode === 'sleep' || mode === 'faint';
    const late = S.time >= 23 || S.time < 5;
    S.momHunger -= (sleeping ? 0.5 : 1.4) * h;
    S.kidHunger -= (sleeping ? 0.5 : 1.7 + 0.1 * S.kidAge) * h;
    if (mode === 'sleep') S.energy += this.sleepRate() * h;
    else if (mode === 'faint') S.energy += 3 * h;
    else S.energy -= (late ? 4 : 1.5) * h * (S.momHunger <= 0 ? 1.6 : 1);
    let md;
    if (sleeping) md = S.stage > 0 ? 0.5 + HOUSES[S.stage].comfort * 0.5 + (hasF('crib') ? 1 : 0) : -0.3;
    else md = -this.kidMoodDecay(late);
    S.kidMood += md * h;
    // здоровье
    if (S.momHunger <= 0) S.momHealth -= 5 * h; else if (S.momHunger > 30) S.momHealth += 4 * h;
    if (S.kidHunger <= 0) S.kidHealth -= 6 * h; else if (S.kidHunger > 30) S.kidHealth += 4 * h;
    S.time += h;
    while (S.time >= 24) { S.time -= 24; S.day++; this.newDay(); }
    this.dailyChecks();
    S.momHunger = clamp(S.momHunger, 0, 100); S.kidHunger = clamp(S.kidHunger, 0, 100);
    S.energy = clamp(S.energy, 0, 100); S.kidMood = clamp(S.kidMood, 0, 100);
    S.momHealth = clamp(S.momHealth, 0, 100); S.kidHealth = clamp(S.kidHealth, 0, 100);
    if (S.momHealth <= 0 && !this.dead) { this.gameOver('Мама слишком долго голодала и не выдержала истощения. Не забывайте есть!'); return; }
    if (S.kidHealth <= 0 && !this.dead) { this.gameOver('Ребёнок слишком долго голодал и не выжил. Кормите ребёнка вовремя!'); return; }
    this.checkWarnings(mode);
  },
  checkWarnings: function (mode) {
    if (mode !== 'awake' || this.selfTesting) return;
    const lv = (v, th) => { let n = 0; for (const t of th) if (v <= t) n++; return n; };
    const H = [40, 20, 10, 0.001];
    const msgs = {
      kidHunger: ['Ребёнок проголодался 🍼', 'Ребёнок хнычет — он очень голоден!', 'Ребёнок плачет от голода! Срочно покормите!', '⚠ Ребёнок голодает — его здоровье падает!'],
      momHunger: ['Мама проголодалась.', 'Мама очень голодна.', 'У мамы кружится голова от голода!', '⚠ Мама голодает — здоровье падает!'],
      energy: ['Мама устала.', 'Мама еле держится на ногах. Пора спать!'],
      momHealth: ['❤ Здоровье мамы ухудшается.', '❤ Маме плохо! Срочно поешьте!', '❤ Мама на грани! Ещё немного — и всё…'],
      kidHealth: ['❤ Ребёнок ослаб от голода.', '❤ Ребёнку очень плохо! Срочно покормите!', '❤ Ребёнок на грани! Срочно еду!']
    };
    const th = { kidHunger: H, momHunger: H, energy: [20, 10], momHealth: [75, 50, 25], kidHealth: [75, 50, 25] };
    for (const k in th) {
      const l = lv(S[k], th[k]), prev = this.warn[k] || 0;
      if (l > prev) { this.toast(msgs[k][l - 1], l >= 2 ? 'bad' : ''); if (l >= 3 || k.indexOf('Health') > 0) Sfx.alarm(); }
      this.warn[k] = l;
    }
    // баннер и мигание
    const crit = [];
    if (S.kidHunger <= 0) crit.push('Ребёнок голодает!'); else if (S.kidHunger < 10) crit.push('Ребёнок очень голоден!');
    if (S.momHunger <= 0) crit.push('Мама голодает!'); else if (S.momHunger < 10) crit.push('Мама очень голодна!');
    if (S.kidHealth < 70) crit.push('Здоровье ребёнка: ' + Math.round(S.kidHealth) + '%');
    if (S.momHealth < 70) crit.push('Здоровье мамы: ' + Math.round(S.momHealth) + '%');
    this.setAlert(crit.length ? '⚠ ' + crit.join(' · ') + ' — нужна еда (🛒 Универмаг)' : null);
    const minH = Math.min(S.momHealth, S.kidHealth);
    this.setVignette(minH < 50 ? (50 - minH) / 50 : 0);
    if ((S.kidHunger <= 0 || S.momHunger <= 0) && performance.now() - (this.beepT || 0) > 6000) { this.beepT = performance.now(); Sfx.alarm(); }
  },
  setAlert: function (text) {
    const el = document.getElementById('alert');
    if (!text) { el.classList.add('hidden'); return; }
    if (el.textContent !== text) el.textContent = text;
    el.classList.remove('hidden');
  },
  setVignette: function (v) { document.getElementById('vignette').style.opacity = v.toFixed(2); },
  advanceSteps: function (hours, mode) { let left = hours; while (left > 0.0001 && !this.dead) { const h = Math.min(0.25, left); this.advance(h, mode); left -= h; } },

  /* ---------------- Деньги и учёт ---------------- */
  earn: function (n, cat) { S.money += n; S.ledger.inc[cat] = (S.ledger.inc[cat] || 0) + n; },
  spend: function (n, cat) { S.money -= n; S.ledger.exp[cat] = (S.ledger.exp[cat] || 0) + n; },
  canPay: function (n) {
    if (S.money < 0) { this.toast('У вас долг (' + S.money + ' 💰). Сначала заработайте денег.', 'bad'); Sfx.bad(); return false; }
    if (S.money < n) { this.toast('Не хватает денег: нужно ' + n + ' 💰.', 'bad'); Sfx.bad(); return false; }
    return true;
  },
  upkeep: function () { let u = 0; for (const v in S.vehicles) if (S.vehicles[v]) u += VEHICLES[v].upkeep; return u; },
  dailyCosts: function () { return BILLS[S.stage] + this.upkeep(); },
  newDay: function () {
    S.daily = {};
    const age = kidAgeFor(S.day);
    if (age !== S.kidAge) {
      S.kidAge = age; this.setKidModel(age);
      const msg = ['', 'Малыш подрос! Теперь по будням его нужно водить в 🧸 детский сад (привести ' + EDU.kindergarten.open + ':00–' + EDU.kindergarten.dropEnd + ':00, забрать ' + EDU.kindergarten.pickFrom + ':00–' + EDU.kindergarten.close + ':00).', 'Ребёнок пошёл в школу! Отводите его в 🏫 Школу № 1 (привести ' + EDU.school.open + ':00–' + EDU.school.dropEnd + ':00, забрать ' + EDU.school.pickFrom + ':00–' + EDU.school.close + ':00).', 'Ребёнок стал подростком! В школу ходит сам и может помогать маме: подработка и уборка дома (🏠).'][age];
      setTimeout(() => this.toast('🎂 ' + msg, 'good'), 1500);
    }
    const b = BILLS[S.stage];
    if (b) { const el = Math.round(b * 0.55); this.spend(el, '💡 Свет'); this.spend(b - el, '🚿 Вода'); }
    const u = this.upkeep(); if (u) this.spend(u, '⛽ Бензин и ремонт');
    S.lastDay = { day: S.day - 1, inc: S.ledger.inc, exp: S.ledger.exp, money: S.money };
    S.ledger = { inc: {}, exp: {} };
    this.pendingSummary = true;
    if (S.money < 0) setTimeout(() => this.toast('Денег не хватило на счета — у вас долг ' + S.money + ' 💰.', 'bad'), 600);
    const se = seasonOf(S.day);
    if (seasonOf(S.day - 1) !== se) {
      World.setSeason(se);
      const extra = se === 1 ? ' Открыта сезонная работа — посыпать дорожки песком в парке.' : '';
      this.toast('Наступила ' + SEASONS[se].toLowerCase() + '.' + extra);
    }
    if (!this.busy && this.inGame() && !this.selfTesting) setTimeout(() => this.showDaySummary(), 300);
  },
  showDaySummary: function () {
    if (!this.pendingSummary || !S.lastDay) return;
    this.pendingSummary = false;
    if (MG.active || this.dead) return;
    this.openPanel('daysum');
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
      if (this.dead) return;
      if (night && hasF('crib')) S.kidMood = clamp(S.kidMood + 10, 0, 100);
      const theft = night ? Crime.homeTheft() : null;
      if (theft) setTimeout(() => this.toast('🦹 Ночью, пока все спали, пришли воры! Украли: ' + theft + '. ' + (S.stage >= 3 ? 'Купите замок 🔒 в универмаге.' : 'В настоящем доме с замком безопаснее.'), 'bad'), 2500);
      if (S.riding) { S.riding = false; this.applyRide(); }
      const d = World.locs.home.door;
      this.mom.position.set(d.x, 0, d.z); this.mom.userData.path = [];
      if (S.kidFollow) { this.kid.position.set(d.x + 0.8, 0, d.z + 0.5); this.trail = []; }
      else if (!S.kidAt) this.sendKidHome(true);
      Crime.clear();
      this.cam.tx = d.x; this.cam.tz = d.z;
      this.fade(0);
      this.busy = false;
      const gained = Math.round(S.energy - e0);
      let msg = (night ? 'Доброе утро! День ' + S.day + '.' : 'Мама немного вздремнула.') + ' Энергия +' + gained + '.';
      if (S.stage === 0) msg += ' Спать на голой земле холодно…';
      if (night && S.day <= 3) msg += ' Далеко идти? Садитесь на автобус 🚌 — остановка прямо у участка.';
      this.toast(msg, 'good');
      this.warn = {};
      this.updateHUD(true);
      if (night) this.saveCheckpoint(); else this.save();
      if (this.pendingSummary) setTimeout(() => this.showDaySummary(), 500);
    }, 900);
  },
  faint: function () {
    this.busy = true; this.closePanel(); this.closeCard();
    this.toast('Мама без сил уснула прямо на месте… (здоровье −5)', 'bad');
    this.fade(1);
    setTimeout(() => {
      const t = S.time;
      const hours = (t >= 19 || t < 5) ? (t >= 19 ? 24 - t + 7 : 7 - t) : 4;
      this.advanceSteps(hours, 'faint');
      if (this.dead) return;
      S.energy = Math.max(S.energy, 25);
      S.momHealth = clamp(S.momHealth - 5, 0, 100);
      S.kidMood = clamp(S.kidMood - 10, 0, 100);
      this.fade(0); this.busy = false; this.updateHUD(true); this.save();
      if (this.pendingSummary) setTimeout(() => this.showDaySummary(), 500);
    }, 1200);
  },

  /* ---------------- Конец игры ---------------- */
  gameOver: function (reason, crash) {
    if (this.dead) return;
    this.dead = true;
    this.stopCourier(true);
    this.closePanel(); this.closeCard();
    if (MG.active) { MG.active = false; MG.state = 'idle'; MG.el.classList.add('hidden'); }
    this.mom.userData.path = [];
    this.setAlert(null);
    const cp = localStorage.getItem(CP_KEY);
    if (cp) localStorage.setItem(SAVE_KEY, cp); else localStorage.removeItem(SAVE_KEY);
    let cpDay = null; try { cpDay = cp ? JSON.parse(cp).day : null; } catch (e) { }
    this.overT = 0; this.mode = 'over';
    if (!crash) { Sfx.bad(); }
    const f = document.getElementById('fade'); f.classList.add('red');
    this.fade(crash ? 0.55 : 0.75);
    document.getElementById('go-reason').textContent = reason;
    document.getElementById('hud').classList.add('hidden');
    const lb = document.getElementById('go-load');
    if (cpDay) { lb.textContent = '↺ Загрузить сохранение (утро дня ' + cpDay + ')'; lb.classList.remove('hidden'); }
    else lb.classList.add('hidden');
    setTimeout(() => document.getElementById('gameover').classList.remove('hidden'), this.selfTesting ? 0 : 1400);
  },
  updateOver: function (dt) {
    this.overT += dt;
    // камера медленно отъезжает
    this.cam.dist = Math.min(this.cam.dist + dt * 0.8, 30);
    this.updateCamera(0);
    World.updateTime(S.time, { x: this.cam.tx, z: this.cam.tz }, dt);
  },
  loadAfterDeath: function () {
    document.getElementById('gameover').classList.add('hidden');
    document.getElementById('fade').classList.remove('red');
    this.mom.rotation.set(0, 0, 0); this.kid.rotation.set(0, 0, 0);
    this.dead = false;
    this.continueGame();
  },
  menuAfterDeath: function () {
    document.getElementById('gameover').classList.add('hidden');
    document.getElementById('fade').classList.remove('red');
    this.fade(0, 0);
    this.mom.rotation.set(0, 0, 0); this.kid.rotation.set(0, 0, 0);
    this.dead = false;
    this.showMenu();
  },

  /* ---------------- Еда ---------------- */
  atHome: function () { const d = World.locs.home.door; return this.mode === 'game' && Math.hypot(this.mom.position.x - d.x, this.mom.position.z - d.z) < 6; },
  eat: function (who) {
    if (this.busy || this.dead) return;
    const stat = who === 'mom' ? 'momHunger' : 'kidHunger';
    if (who === 'kid' && S.kidAt) { this.toast(this.kidAwayText() + (S.kidAt === 'edu' ? ' Там его покормят.' : '')); return; }
    if (who === 'kid' && !this.kidNear()) { this.toast('Ребёнок далеко — подойдите к нему.', 'bad'); return; }
    if (S[stat] > 92) { this.toast(who === 'mom' ? 'Мама не голодна.' : 'Ребёнок сыт и отворачивается от ложки 🙂'); return; }
    const order = who === 'mom' ? ['lunch', 'porridge', 'bread', 'fruit', 'milk'] : ['milk', 'porridge', 'lunch', 'bread', 'fruit', 'candy'];
    const id = order.find(f => S.inv[f] > 0);
    if (!id) { this.toast('Нет еды! Купите в 🛒 Универмаге.', 'bad'); return; }
    let mult = 1;
    if (this.atHome()) mult += (hasF('table') ? 0.15 : 0) + (hasF('stove') ? 0.35 : 0);
    S.inv[id]--;
    S[stat] = clamp(S[stat] + FOODS[id][who] * mult, 0, 100);
    if (who === 'kid') S.kidMood = clamp(S.kidMood + 2 + (FOODS[id].mood || 0) + (hasF('table') && this.atHome() ? 4 : 0), 0, 100);
    Sfx.blip();
    this.toast((who === 'mom' ? 'Мама съела: ' : 'Ребёнок поел: ') + FOODS[id].icon + ' ' + FOODS[id].name + (mult > 1 ? ' (дома сытнее!)' : ''));
    this.updateHUD(true); if (this.panelLoc && this.panelLoc !== 'daysum' && this.panelLoc !== 'fin') this.openPanel(this.panelLoc);
  },
  treat: function () {
    if (!this.kidNear()) { this.toast('Ребёнок далеко.', 'bad'); return; }
    const id = ['candy', 'fruit'].find(f => S.inv[f] > 0);
    if (!id) { this.toast('Нет ни конфет, ни фруктов.', 'bad'); return; }
    S.inv[id]--; S.kidMood = clamp(S.kidMood + FOODS[id].mood + 2, 0, 100); S.kidHunger = clamp(S.kidHunger + FOODS[id].kid, 0, 100);
    Sfx.blip(); this.toast('Ребёнок радуется: ' + FOODS[id].icon + ' 😊', 'good'); this.updateHUD(true);
  },
  buyFood: function (id, n) {
    n = n || 1;
    const f = FOODS[id], cost = f.price * n;
    if (!this.canPay(cost)) return false;
    this.spend(cost, '🍞 Еда'); S.inv[id] += n;
    Sfx.buy(); this.updateHUD(true);
    return true;
  },
  play: function () {
    if (S.kidAt) { this.toast(this.kidAwayText()); return; }
    if (!this.kidNear()) { this.toast('Ребёнок далеко.', 'bad'); return; }
    if (S.energy < 6) { this.toast('Нет сил играть…', 'bad'); return; }
    if (this.mode === 'shop') { this.toast('В магазине не поиграешь — выйдите на улицу.'); return; }
    this.closePanel(); this.busy = true; this.fade(1);
    setTimeout(() => {
      this.advanceSteps(1, 'awake');
      S.energy = clamp(S.energy - 3, 0, 100);
      const add = 35 + (hasF('toys') ? 15 : 0);
      S.kidMood = clamp(S.kidMood + add, 0, 100);
      this.fade(0); this.busy = false;
      this.toast('Вы с ребёнком весело поиграли 💛 (настроение +' + add + ')', 'good'); this.updateHUD(true);
    }, 700);
  },

  /* ---------------- Работа ---------------- */
  jobAvailable: function (J) {
    if (S.exp < J.minExp) return 'Нужен опыт: ' + J.minExp + ' ⭐';
    if (S.stage < J.minStage) return 'Берут только с жильём: нужен «' + HOUSES[J.minStage].name + '»';
    if (J.winter && seasonOf(S.day) !== 1) return 'Только зимой';
    if (S.time < J.open[0] || S.time >= J.open[1]) return 'Открыто с ' + J.open[0] + ':00 до ' + J.open[1] + ':00';
    if (S.energy < J.energy) return 'Мало энергии (нужно ' + J.energy + ')';
    if (this.courier) return 'Сначала закончите доставку';
    return null;
  },
  payFor: function (J, sc) { return Math.round(J.pay * (0.3 + 0.9 * sc) * (S.kidMood < 20 ? 0.85 : 1)); },
  startJob: function (id) {
    const J = JOBS[id];
    const why = this.jobAvailable(J); if (why) { this.toast(why, 'bad'); return; }
    this.closePanel(); this.closeCard();
    if (id === 'courier') { this.startCourier(); return; }
    MG.start(J.game, { title: J.name, payFor: sc => this.payFor(J, sc), level: Math.min(3, Math.floor(S.exp / 10)) }, sc => this.finishJob(J, sc));
  },
  finishJob: function (J, sc, payOverride, hoursOverride) {
    const pay = payOverride !== undefined ? payOverride : this.payFor(J, sc);
    const hours = hoursOverride !== undefined ? hoursOverride : J.hours + (S.kidFollow ? 1 : 0);
    this.advanceSteps(hours, 'work');
    if (this.dead) return;
    S.energy = clamp(S.energy - J.energy, 0, 100);
    if (S.kidFollow) S.kidMood = clamp(S.kidMood + 3, 0, 100);
    this.earn(pay, '💼 ' + J.name); S.earned += pay; S.jobsDone++;
    const before = S.exp;
    if (sc >= 0.3) S.exp += sc > 0.85 ? 2 : 1;
    this.toast('Заработано: +' + pay + ' 💰' + (hours ? ' (прошло ' + hours + ' ч)' : ''), 'good');
    this.announceUnlocks(before, S.stage, S.exp, S.stage);
    this.updateHUD(true); this.save();
    if (this.pendingSummary) setTimeout(() => this.showDaySummary(), 1200);
  },
  announceUnlocks: function (exp0, st0, exp1, st1) {
    let k = 0;
    for (const id in JOBS) {
      const j = JOBS[id];
      const was = exp0 >= j.minExp && st0 >= j.minStage, now = exp1 >= j.minExp && st1 >= j.minStage;
      if (!was && now) setTimeout(() => this.toast('Открыта новая работа: ' + j.name + '! 💼', 'good'), 1500 + 1200 * k++);
    }
  },

  /* ---------------- Курьер ---------------- */
  startCourier: function () {
    const pts = World.deliveryPoints.slice().sort(() => Math.random() - 0.5);
    const m = this.mom.position, chosen = [];
    for (const p of pts) { if (chosen.length >= 3) break; if (Math.hypot(p.x - m.x, p.z - m.z) > 12 && Math.hypot(p.x - m.x, p.z - m.z) < 70) chosen.push(p); }
    while (chosen.length < 3) chosen.push(pts[chosen.length]);
    const limit = 150;
    const c = this.courier = { pts: chosen.map((p, i) => ({ x: p.x, z: p.z, done: false, mesh: null, name: 'Посылка ' + (i + 1) })), t: limit, limit: limit, delivered: 0, t0: S.time };
    for (const p of c.pts) {
      const g = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.7, 1.0, 28), new THREE.MeshBasicMaterial({ color: 0xffb300, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.2; g.add(ring);
      const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.8, 8), new THREE.MeshBasicMaterial({ color: 0xffb300 }));
      arrow.rotation.x = Math.PI; arrow.position.y = 2.6; g.add(arrow);
      const pkg = box(0.5, 0.4, 0.5, '#a1887f', 0, 1.6, 0); g.add(pkg);
      g.position.set(p.x, 0, p.z); World.scene.add(g); p.mesh = g;
      const el = document.createElement('div'); el.className = 'lbl dlv'; el.textContent = '📦 ' + p.name; document.getElementById('labels').appendChild(el); p.el = el;
    }
    document.getElementById('courier').classList.remove('hidden');
    Sfx.click();
    this.toast('📦 Доставьте 3 посылки по адресам (жёлтые стрелки). Быстрее — больше чаевых!' + (S.riding ? '' : this.bestVehicle() ? ' Сядьте на транспорт (кнопка «Ехать»)!' : ''), 'good');
    this.updateCourierHUD();
  },
  updateCourier: function (dt) {
    const c = this.courier; if (!c) return;
    if (!this.paused && !this.busy) c.t -= dt;
    const tt = performance.now() / 1000;
    for (const p of c.pts) {
      if (p.done) continue;
      p.mesh.children[1].position.y = 2.6 + Math.sin(tt * 3) * 0.25;
      p.mesh.rotation.y += dt;
      if (Math.hypot(this.mom.position.x - p.x, this.mom.position.z - p.z) < 1.8) {
        p.done = true; c.delivered++; World.scene.remove(p.mesh); p.el.remove();
        Sfx.coin(); this.toast('📦 Посылка доставлена! (' + c.delivered + '/3)', 'good');
      }
    }
    this.cHudT = (this.cHudT || 0) - dt;
    if (this.cHudT <= 0) { this.cHudT = 0.2; this.updateCourierHUD(); }
    if (c.delivered >= 3 || c.t <= 0) this.finishCourier();
  },
  updateCourierHUD: function () {
    const c = this.courier; if (!c) return;
    document.getElementById('courier-text').textContent = '📦 Доставлено ' + c.delivered + '/3 · ⏱ ' + Math.max(0, Math.ceil(c.t)) + ' с';
    document.getElementById('courier-bar').style.width = (Math.max(0, c.t / c.limit) * 100) + '%';
  },
  stopCourier: function (silent) {
    const c = this.courier; if (!c) return;
    for (const p of c.pts) { if (p.mesh) World.scene.remove(p.mesh); if (p.el) p.el.remove(); }
    this.courier = null;
    document.getElementById('courier').classList.add('hidden');
    if (!silent) this.toast('Доставка отменена.', 'bad');
  },
  finishCourier: function () {
    const c = this.courier; if (!c) return;
    const J = JOBS.courier;
    const frac = Math.max(0, c.t / c.limit);
    const pay = c.delivered ? Math.round(J.pay * (0.4 + 0.6 * c.delivered / 3) * (1 + 0.35 * frac) * (S.kidMood < 20 ? 0.85 : 1)) : 0;
    this.stopCourier(true);
    const sc = c.delivered / 3 * (0.75 + 0.25 * frac);
    if (c.delivered === 0) { this.toast('Время вышло — ни одной посылки не доставлено.', 'bad'); S.energy = clamp(S.energy - 4, 0, 100); return; }
    this.finishJob(J, sc, pay, 1);
    if (c.t <= 0) this.toast('Время вышло. Доставлено ' + c.delivered + ' из 3.');
    else if (frac > 0.3) this.toast('Быстрая доставка — чаевые! 🎉', 'good');
  },

  /* ---------------- Автобус ---------------- */
  rideBus: function (fromId, toId) {
    if (!this.canPay(BUS_FARE)) return;
    const A = World.locs[fromId], B = World.locs[toId];
    this.closePanel(); this.busy = true; this.fade(1); Sfx.honk();
    this.spend(BUS_FARE, '🚌 Проезд');
    setTimeout(() => {
      const dist = Math.hypot(A.x - B.x, A.z - B.z);
      this.advanceSteps(dist / 100 + 0.25, 'awake');
      if (this.dead) return;
      const d = B.door;
      this.mom.position.set(d.x, 0, d.z); this.mom.userData.path = [];
      if (S.kidFollow) { this.kid.position.set(d.x + 0.6, 0, d.z + 0.5); this.trail = []; }
      this.cam.tx = d.x; this.cam.tz = d.z;
      this.fade(0); this.busy = false;
      this.toast('🚌 Приехали: «' + B.stopName + '»', 'good');
      this.updateHUD(true);
    }, 1000);
  },

  /* ---------------- Магазин изнутри ---------------- */
  enterShop: function () {
    this.busy = true; this.fade(1); Sfx.chime();
    setTimeout(() => {
      this.mode = 'shop';
      this.worldCamDist = this.cam.dist; this.worldYaw = this.cam.yaw;
      Shop.scene.add(this.mom); Shop.scene.add(this.marker);
      if (this.vehMesh) this.vehMesh.visible = false;
      setPose(this.mom, 'stand'); this.mom.visible = true; this.mom.position.set(Shop.spawn.x, 0, Shop.spawn.z); this.mom.rotation.set(0, Math.PI, 0);
      this.mom.userData.path = [];
      if (S.kidFollow) { Shop.scene.add(this.kid); setPose(this.kid, 'stand'); this.kid.visible = true; this.kid.position.set(Shop.spawn.x + 0.8, 0, Shop.spawn.z + 0.4); this.trail = []; }
      this.cam.tx = Shop.spawn.x; this.cam.tz = Shop.spawn.z - 2; this.cam.dist = 15; this.cam.yaw = 0;
      this.makeShopLabels();
      document.getElementById('hud').classList.add('in-shop');
      this.fade(0); this.busy = false;
      this.toast('🛒 Добро пожаловать в «Семью»! Нажмите на товар, чтобы подойти и посмотреть.', 'good');
    }, 600);
  },
  exitShop: function (instant) {
    if (this.mode !== 'shop') return;
    this.closeCard(); this.closePanel();
    const go = () => {
      this.mode = 'game';
      const d = World.locs.shop.door;
      World.scene.add(this.mom); World.scene.add(this.marker);
      this.mom.position.set(d.x, 0, d.z + 0.6); this.mom.rotation.set(0, 0, 0); this.mom.userData.path = [];
      if (S.kidFollow) { World.scene.add(this.kid); this.kid.position.set(d.x + 0.8, 0, d.z + 1.0); this.trail = []; }
      this.cam.dist = this.worldCamDist || 24; this.cam.yaw = this.worldYaw !== undefined ? this.worldYaw : 0.785;
      this.cam.tx = d.x; this.cam.tz = d.z;
      this.clearShopLabels();
      document.getElementById('hud').classList.remove('in-shop');
      this.applyRide();
      this.busy = false; this.fade(0);
    };
    if (instant) { go(); return; }
    this.busy = true; this.fade(1); Sfx.chime();
    setTimeout(go, 500);
  },
  goToItem: function (it) {
    this.closeCard(); this.closePanel();
    const m = this.mom.position;
    if (Math.hypot(m.x - it.stand.x, m.z - it.stand.z) < 1.2) { faceTo(this.mom, it.x, it.z); this.openCard(it); return; }
    this.pendingItem = it;
    this.walkTo(it.stand.x, it.stand.z);
  },
  openCard: function (it) {
    if (it.kind === 'counter') { this.openPanel('shop'); return; }
    this.cardItem = it;
    const c = document.getElementById('card');
    let icon, name, desc, price, btns = [], note = '';
    if (it.kind === 'food') {
      const F = FOODS[it.id]; icon = F.icon; name = F.name; price = F.price;
      desc = F.desc + '<br>Сытость: маме +' + F.mom + ', ребёнку +' + F.kid + (F.mood ? ' · настроение +' + F.mood : '');
      note = 'Дома в запасе: ' + S.inv[it.id];
      btns.push(['Купить · ' + F.price + ' 💰', () => { if (this.buyFood(it.id, 1)) this.openCard(it); }, true]);
      btns.push(['Купить ×5 · ' + F.price * 5 + ' 💰', () => { if (this.buyFood(it.id, 5)) this.openCard(it); }]);
    } else if (it.kind === 'furniture') {
      const F = FURNITURE[it.id]; icon = F.icon; name = F.name; price = F.price; desc = F.desc;
      if (S.furniture[it.id]) note = '✔ Уже есть дома';
      else if (S.stage < F.minStage) note = '🔒 Нужен дом: «' + HOUSES[F.minStage].name + '»';
      else if (F.maxStage && S.stage > F.maxStage) note = 'В новом доме уже не нужно';
      else btns.push(['Купить · ' + F.price + ' 💰', () => this.buyFurniture(it.id), true]);
      if (!note) note = 'Привезут домой сразу после покупки.';
    } else if (it.kind === 'vehicle') {
      const V = VEHICLES[it.id]; icon = V.icon; name = V.name; price = V.price;
      desc = V.desc + '<br>Скорость: ' + V.speed + ' (пешком ' + WALK_SPEED + ')' + (V.upkeep ? ' · содержание ' + V.upkeep + ' 💰/день' : ' · без расходов');
      if (S.vehicles[it.id]) note = '✔ Уже ваш';
      else btns.push(['Купить · ' + V.price + ' 💰', () => this.buyVehicle(it.id), true]);
    } else if (it.kind === 'gear') {
      const G = GEAR[it.id]; icon = G.icon; name = G.name; price = G.price; desc = G.desc;
      if (it.id === 'spray') { note = 'Зарядов сейчас: ' + S.gear.spray; btns.push(['Купить · ' + G.price + ' 💰', () => this.buyGear('spray'), true]); }
      else if (S.gear[it.id]) note = '✔ Уже есть';
      else if (G.minStage && S.stage < G.minStage) note = '🔒 Замок ставят только на дом с дверью: «' + HOUSES[G.minStage].name + '» и лучше';
      else btns.push(['Купить · ' + G.price + ' 💰', () => this.buyGear(it.id), true]);
    }
    let html = '<button class="close" id="card-close">✕</button><div class="card-head"><span class="card-icon">' + icon + '</span><div><b>' + name + '</b><div class="price">' + price + ' 💰</div></div></div>';
    html += '<div class="card-desc">' + desc + '</div>';
    if (note) html += '<div class="card-note">' + note + '</div>';
    html += '<div class="card-btns"></div><div class="card-money">У вас: ' + S.money + ' 💰</div>';
    c.innerHTML = html;
    const bb = c.querySelector('.card-btns');
    for (const b of btns) { const e = document.createElement('button'); e.textContent = b[0]; if (b[2]) e.className = 'primary'; e.onclick = () => { Sfx.click(); b[1](); }; bb.appendChild(e); }
    c.querySelector('#card-close').onclick = () => this.closeCard();
    c.classList.remove('hidden');
  },
  closeCard: function () { this.cardItem = null; document.getElementById('card').classList.add('hidden'); },
  buyFurniture: function (id) {
    const F = FURNITURE[id];
    if (S.furniture[id]) return;
    if (S.stage < F.minStage) { this.toast('Сначала постройте «' + HOUSES[F.minStage].name + '».', 'bad'); return; }
    if (!this.canPay(F.price)) return;
    this.spend(F.price, '🛋 Мебель'); S.furniture[id] = true;
    World.setHome(S.stage, S.furniture);
    Sfx.buy(); this.toast('Куплено: ' + F.icon + ' ' + F.name + '. Уже дома!', 'good');
    this.updateHUD(true); this.save();
    if (this.cardItem) this.openCard(this.cardItem);
  },
  buyGear: function (id) {
    const G = GEAR[id];
    if (!this.canPay(G.price)) return;
    this.spend(G.price, '🛡 Безопасность');
    if (id === 'spray') S.gear.spray += 3; else S.gear[id] = true;
    Sfx.buy(); this.toast('Куплено: ' + G.icon + ' ' + G.name + (id === 'spray' ? ' (зарядов: ' + S.gear.spray + ')' : ''), 'good');
    this.updateHUD(true); this.save();
    if (this.cardItem) this.openCard(this.cardItem);
  },
  buyVehicle: function (id) {
    const V = VEHICLES[id];
    if (S.vehicles[id]) return;
    if (!this.canPay(V.price)) return;
    this.spend(V.price, '🚲 Транспорт'); S.vehicles[id] = true;
    Sfx.buy(); this.toast('Куплено: ' + V.icon + ' ' + V.name + '! На улице нажмите «Ехать».', 'good');
    this.updateHUD(true); this.save();
    if (this.cardItem) this.openCard(this.cardItem);
  },

  /* ---------------- Строительство ---------------- */
  buildNext: function () {
    const next = S.stage + 1; if (next >= HOUSES.length) return;
    const H = HOUSES[next];
    if (!this.canPay(H.cost)) return;
    this.closePanel(); this.busy = true; this.fade(1);
    setTimeout(() => {
      this.spend(H.cost, '🔨 Стройка'); const st0 = S.stage; S.stage = next;
      this.advanceSteps(next <= 2 ? 1 : 3, 'awake');
      World.setHome(S.stage, S.furniture);
      const d = World.locs.home.door;
      this.mom.position.set(d.x - 0.6, 0, d.z + 0.6); this.mom.userData.path = []; faceTo(this.mom, 0, -1);
      if (S.kidFollow) this.kid.position.set(d.x + 0.8, 0, d.z + 0.8); else this.sendKidHome(true);
      this.fade(0); this.busy = false;
      Sfx.build();
      this.toast('Построено: ' + H.name + '! 🎉', 'good');
      if (BILLS[next] && !BILLS[st0]) setTimeout(() => this.toast('Теперь каждый день приходят счета за свет и воду: ' + BILLS[next] + ' 💰.'), 1800);
      this.announceUnlocks(S.exp, st0, S.exp, S.stage);
      this.updateHUD(true); this.save();
      if (next === HOUSES.length - 1 && !S.ended) setTimeout(() => this.startEnding(), 2500);
    }, 900);
  },

  /* ---------------- Финал ---------------- */
  startEnding: function () {
    S.ended = true; this.save();
    this.closePanel(); this.stopCourier(true);
    if (S.riding) { S.riding = false; this.applyRide(); }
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
    this.loadFolds();
    $('fold-left').onclick = e => { e.stopPropagation(); this.toggleFold('left'); };
    $('hud-mini').onclick = e => { e.stopPropagation(); this.toggleFold('left'); };
    $('goal-mini').onclick = e => { e.stopPropagation(); this.toggleFold('right'); };
    $('hud-goal').addEventListener('click', e => { if (e.target.closest('[data-fold]')) { e.stopPropagation(); this.toggleFold('right'); } });
    const on = (id, fn) => { $(id).onclick = () => { Sfx.ensure(); Sfx.click(); fn(); }; };
    on('btn-new', () => this.newGame());
    on('btn-continue', () => this.continueGame());
    on('hb-eat', () => this.eat('mom'));
    on('hb-feed', () => this.eat('kid'));
    on('hb-play', () => this.play());
    on('hb-kid', () => this.toggleKid());
    on('hb-ride', () => this.toggleRide());
    on('ped-btn', () => this.pressPedButton());
    on('hb-home', () => { if (this.mode === 'shop') this.exitShop(); else this.goToLoc('home'); });
    on('hb-fin', () => { if (this.panelLoc === 'fin') this.closePanel(); else this.openPanel('fin'); });
    on('hb-cut', () => this.toggleCut());
    on('hb-menu', () => { this.save(); this.closePanel(); this.closeCard(); this.showMenu(); });
    on('hb-exit', () => this.exitShop());
    on('courier-cancel', () => this.stopCourier());
    on('go-load', () => this.loadAfterDeath());
    on('go-menu', () => this.menuAfterDeath());
    $('skip').onclick = () => { if (this.mode === 'cutscene') Cutscene.skip(); };
    const fs = $('btn-fullscreen'), de = document.documentElement;
    if (de.requestFullscreen) fs.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else de.requestFullscreen().catch(() => { }); };
    else fs.classList.add('hidden');
    if (this.touch) document.querySelector('.menu-box .help').textContent = 'Тап — идти / выбрать место · Провести пальцем — вращать камеру · Два пальца — приблизить. Удобнее держать телефон горизонтально.';
    on('end-continue', () => this.endContinue());
    on('end-menu', () => this.endMenu());
  },
  toggleCut: function () { this.cutaway = !this.cutaway; document.getElementById('hb-cut').innerHTML = this.cutaway ? '<i>🏠</i><span>Крыша</span>' : '<i>👁</i><span>В дом</span>'; },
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
    if (dur === 0 || this.selfTesting) { f.style.transition = 'none'; f.style.opacity = v; void f.offsetWidth; f.style.transition = ''; }
    else f.style.opacity = v;
  },
  toast: function (text, cls) {
    if (this.selfTesting) return;
    const box = document.getElementById('toasts');
    const t = document.createElement('div'); t.className = 'toast ' + (cls || ''); t.textContent = text;
    box.appendChild(t);
    while (box.children.length > 4) box.removeChild(box.firstChild);
    setTimeout(() => t.classList.add('out'), 4200);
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
    const mEl = $('hud-money'); mEl.textContent = '💰 ' + S.money; mEl.className = S.money < 0 ? 'debt' : '';
    $('hud-exp').textContent = '⭐ ' + S.exp + '  ·  🏠 ' + HOUSES[S.stage].name;
    this.setBar('b-mh', S.momHunger); this.setBar('b-en', S.energy); this.setBar('b-kh', S.kidHunger); this.setBar('b-km', S.kidMood);
    this.setBar('b-mhp', S.momHealth); this.setBar('b-khp', S.kidHealth);
    $('row-mhp').classList.toggle('hidden', S.momHealth >= 99.5);
    $('row-khp').classList.toggle('hidden', S.kidHealth >= 99.5);
    const gearHtml = (S.gear.flashlight ? '<span>🔦</span>' : '') + (S.gear.spray ? '<span>🧴×' + S.gear.spray + '</span>' : '') + (S.gear.lock ? '<span>🔒</span>' : '');
    $('hud-inv').innerHTML = (Object.keys(FOODS).filter(k => S.inv[k] > 0).map(k => '<span>' + FOODS[k].icon + '×' + S.inv[k] + '</span>').join('') || '<span class="warn">Еды нет</span>') + gearHtml;
    const KA = KID_AGES[S.kidAge];
    $('who-kid').textContent = KA.icon + ' ' + KA.name + (S.kidAt === 'edu' ? ' · ' + (S.eduLoc === 'kindergarten' ? 'в садике' : 'в школе') : S.kidAt === 'job' ? ' · на подработке' : '');
    $('hb-kid').innerHTML = S.kidAt ? '<i>' + (S.kidAt === 'job' ? '💼' : '🏫') + '</i><span>' + (S.kidAt === 'job' ? 'Подработка' : S.eduLoc === 'kindergarten' ? 'В садике' : 'В школе') + '</span>' : S.kidFollow ? '<i>' + KA.icon + '</i><span>Со мной</span>' : '<i>🏠</i><span>Дома</span>';
    const mm = Math.min(S.momHunger, S.energy, S.momHealth);
    setMood(this.mom, S.momHealth < 40 || mm < 12 ? '😫' : mm < 30 ? '😟' : mm < 60 ? '😐' : '😊');
    const kk = Math.min(S.kidMood, S.kidHunger * 1.2, S.kidHealth);
    setMood(this.kid, kk < 15 ? '😭' : kk < 35 ? '😢' : kk < 65 ? '😐' : '😄');
    const v = this.bestVehicle();
    $('hb-ride').classList.toggle('hidden', !v || this.mode === 'shop');
    if (v) $('hb-ride').innerHTML = S.riding ? '<i>🚶</i><span>Пешком</span>' : '<i>' + VEHICLES[v].icon + '</i><span>Ехать</span>';
    $('hb-exit').classList.toggle('hidden', this.mode !== 'shop');
    $('hb-home').classList.toggle('hidden', this.mode === 'shop');
    let g = '';
    const next = HOUSES[S.stage + 1];
    if (next) {
      const pct = clamp(S.money / next.cost * 100, 0, 100);
      g += '<b>Цель:</b> «' + next.name + '» — ' + next.cost + ' 💰<div class="goalbar"><i style="width:' + pct.toFixed(1) + '%"></i></div>';
    } else g += '<b>Дом мечты построен!</b> 💛<br>';
    const hint = [];
    if (S.kidHunger < 25) hint.push('<span class="warn">Ребёнок голоден — покормите его!</span>');
    if (S.momHunger < 20) hint.push('<span class="warn">Маме нужно поесть.</span>');
    if (S.energy < 20) hint.push('<span class="warn">Мало сил — нужно поспать.</span>');
    if (S.kidMood < 25) hint.push('<span class="warn">Ребёнку грустно — поиграйте с ним.</span>');
    if (S.money < 0) hint.push('<span class="warn">Долг! Нужно заработать.</span>');
    const E = S.kidAge === 1 ? EDU.kindergarten : S.kidAge === 2 ? EDU.school : null;
    if (E && isWorkday(S.day) && !S.daily.checked && S.kidAt !== 'edu' && S.time >= 6 && S.time < E.dropEnd) hint.push('<span class="warn">Отведите ребёнка в ' + (S.kidAge === 1 ? '🧸 детский сад' : '🏫 школу') + ' до ' + E.dropEnd + ':00!</span>');
    if (E && S.kidAt === 'edu' && S.time >= E.pickFrom) hint.push('<span class="warn">Заберите ребёнка ' + E.where + ' до ' + E.close + ':00!</span>');
    if (World.daylight(S.time) < 0.35 && S.day >= 2) hint.push('<small>Ночью на улицах злодеи 😠 — держитесь фонарей, звоните в полицию ☎️.</small>');
    if (this.mode === 'shop') hint.push('Нажмите на товар, чтобы посмотреть. Выход — внизу.');
    else if (S.time >= 21 || S.time < 5) hint.push('Ночь — пора спать (🏠 → «Спать»).');
    else if (S.jobsDone === 0) hint.push('Работа: 🧹 Дворницкая через дорогу. Переходите по «зебре»!');
    else if (sumObj(S.inv) === 0) hint.push('Еда закончилась — загляните в 🛒 Универмаг.');
    if (next && S.money >= next.cost) hint.push('Хватает денег на стройку! Идите на участок 🏠.');
    const dc = this.dailyCosts(); if (dc) hint.push('<small>Расходы каждый день: ' + dc + ' 💰 (счета, транспорт)</small>');
    const locked = Object.keys(JOBS).map(k => JOBS[k]).filter(j => j.minExp > S.exp || j.minStage > S.stage).sort((a, b) => a.minExp - b.minExp)[0];
    if (locked) hint.push('<small>Скоро: «' + locked.name + '» — ' + locked.minExp + ' ⭐' + (locked.minStage > S.stage ? ' и «' + HOUSES[locked.minStage].name + '»' : '') + '</small>');
    $('hud-goal').innerHTML = '<button class="fold" data-fold="right" title="Свернуть">▴</button>' + g + hint.join('<br>');
    // свёрнутые плашки
    $('mini-money').textContent = '💰 ' + S.money; $('mini-money').className = S.money < 0 ? 'debt' : '';
    [['mb-mh', S.momHunger], ['mb-en', S.energy], ['mb-kh', S.kidHunger], ['mb-km', S.kidMood]].forEach(b => { const e = $(b[0]); e.style.width = clamp(b[1], 0, 100) + '%'; e.className = b[1] < 25 ? 'low' : b[1] < 50 ? 'mid' : ''; });
    const crit = this.criticals();
    $('hud-mini').classList.toggle('crit', crit.some(c => c[2] === 'left'));
    $('goal-mini').classList.toggle('crit', crit.some(c => c[2] === 'right'));
    this.critPopups(crit);
  },
  // критичные состояния: [ключ, текст, какая плашка мигает]
  criticals: function () {
    const c = [], kn = KID_AGES[S.kidAge || 0].name;
    if (S.kidHunger < 25) c.push(['kh', '🍼 ' + kn + ' голоден!', 'left']);
    if (S.momHunger < 20) c.push(['mh', '🍞 Мама голодна!', 'left']);
    if (S.energy < 20) c.push(['en', '⚡ Мало сил — пора спать!', 'left']);
    if (S.kidMood < 20) c.push(['km', '😢 ' + kn + ' грустит — поиграйте!', 'left']);
    if (S.momHealth < 50 || S.kidHealth < 50) c.push(['hp', '❤ Здоровье в опасности!', 'left']);
    if (S.money < 0) c.push(['debt', '💰 Долг! Нужно заработать.', 'left']);
    if (typeof Crime !== 'undefined' && Crime.list.some(v => v.state === 'chase')) c.push(['villain', '😠 Опасность! Злодей рядом!', 'left']);
    const E = S.kidAge === 1 ? EDU.kindergarten : S.kidAge === 2 ? EDU.school : null;
    if (E && isWorkday(S.day) && !S.daily.checked && S.kidAt !== 'edu' && S.time >= 6 && S.time < E.dropEnd) c.push(['drop', (S.kidAge === 1 ? '🧸 Отведите ребёнка в садик' : '🏫 Отведите ребёнка в школу') + ' до ' + E.dropEnd + ':00', 'right']);
    if (E && S.kidAt === 'edu' && S.time >= E.pickFrom) c.push(['pick', '🎒 Заберите ребёнка ' + E.where + ' до ' + E.close + ':00', 'right']);
    return c;
  },
  // новое критичное предупреждение при свёрнутой панели — всплывает сверху на 3 секунды
  critPopups: function (crit) {
    const seen = this.critSeen || {}, now = {};
    const hud = document.getElementById('hud');
    for (const c of crit) {
      now[c[0]] = true;
      if (seen[c[0]]) continue;
      if (this.mode === 'game' && hud.classList.contains(c[2] === 'left' ? 'left-min' : 'right-min')) this.showCritPop(c[1]);
    }
    this.critSeen = now;
  },
  showCritPop: function (text) {
    const el = document.getElementById('crit-pop');
    el.textContent = text; el.classList.remove('hidden', 'out');
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    clearTimeout(this.critTimer1); clearTimeout(this.critTimer2);
    this.critTimer1 = setTimeout(() => el.classList.add('out'), 2600);
    this.critTimer2 = setTimeout(() => el.classList.add('hidden'), 3000);
  },
  // свернуть/развернуть панели; состояние хранится отдельно от сохранения игры
  HUD_KEY: 'mama_hud_folds',
  isPhone: function () { return window.matchMedia('(max-width: 820px), (max-height: 520px)').matches; },
  loadFolds: function () {
    let f = null;
    try { f = JSON.parse(localStorage.getItem(this.HUD_KEY)); } catch (e) { f = null; }
    if (!f || typeof f.left !== 'boolean') { const p = this.isPhone(); f = { left: p, right: p }; }
    this.applyFolds(f, false);
  },
  applyFolds: function (f, store) {
    this.folds = f;
    const hud = document.getElementById('hud');
    hud.classList.toggle('left-min', f.left); hud.classList.toggle('right-min', f.right);
    document.body.classList.toggle('hud-min', f.left && f.right);
    if (store) try { localStorage.setItem(this.HUD_KEY, JSON.stringify(f)); } catch (e) {}
  },
  toggleFold: function (side) {
    const f = Object.assign({}, this.folds); f[side] = !f[side];
    this.applyFolds(f, true); Sfx.click();
  },

  callPolice: function (id) {
    const L = World.locs[id];
    this.closePanel();
    const n = Crime.callPolice(L.x, L.z);
    [880, 660, 880, 660].forEach((f, i) => setTimeout(() => Sfx.tone(f, 0.2, 'square', 0.04), i * 220));
    this.toast(n ? '🚓 Полиция приехала и задержала злодеев: ' + n + '. Патруль пробудет рядом 3 часа.' : '🚓 Полиция осмотрела район. Патруль пробудет рядом 3 часа.', 'good');
  },
  fillEdu: function (id, add, row) {
    const E = EDU[id], age = S.kidAge;
    add('Ребёнок', 'section');
    add((id === 'kindergarten' ? 'Приём детей ' : 'Привести к урокам ') + E.open + ':00–' + E.dropEnd + ':00, забрать ' + E.pickFrom + ':00–' + E.close + ':00. Каждый 7-й день — выходной.' + (isWorkday(S.day) ? '' : ' <b>Сегодня выходной.</b>'), 'note');
    if (S.kidAt === 'edu' && S.eduLoc === id) {
      const can = S.time >= E.pickFrom || age === 3;
      row('🏠 Забрать ребёнка', can ? 'Занятия закончились' : 'Занятия до ' + E.pickFrom + ':00', 'Забрать', () => this.pickupKid(id), !can, can);
    } else if (id === 'school' && age === 3) add('Подросток ходит в школу сам.', 'note');
    else if (age !== E.age) add(age < E.age ? 'Ребёнок пока слишком мал для этого.' : 'Ребёнок уже вырос из садика.', 'note');
    else {
      const why = !isWorkday(S.day) ? 'Сегодня выходной' : S.time < E.open || S.time >= E.dropEnd ? 'Приводить с ' + E.open + ':00 до ' + E.dropEnd + ':00' : S.daily.checked ? 'Сегодня уже поздно' : !S.kidFollow || !this.kidNear() ? 'Ребёнок должен быть рядом с вами' : null;
      row('🎒 Отвести ребёнка', why ? '<b>' + why + '</b>' : 'Ребёнок проведёт там день, его покормят. Мама свободна!', 'Отвести', () => this.dropKid(id), !!why, !why);
    }
    add('Посещений: ' + S.edu.attended + ' · пропусков: ' + S.edu.missed, 'note');
  },
  /* ---------------- Панели мест ---------------- */
  closePanel: function () {
    const was = this.panelLoc;
    this.panelLoc = null; this.paused = false; document.getElementById('panel').classList.add('hidden');
    if (this.talkNPC) { this.talkNPC.hold = false; this.talkNPC = null; }
    if (was === 'daysum' && this.pendingSummary) this.pendingSummary = false;
  },
  openPanel: function (id) {
    const L = World.locs[id];
    if (!L && id !== 'fin' && id !== 'daysum' && id !== 'npc' && id !== 'tipbus') return;
    this.panelLoc = id; this.paused = true;
    const p = document.getElementById('panel');
    p.innerHTML = ''; p.classList.remove('hidden');
    p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop');
    const add = (html, cls) => { const d = document.createElement('div'); if (cls) d.className = cls; d.innerHTML = html; p.appendChild(d); return d; };
    const row = (title, sub, label, fn, disabled, primary) => {
      const r = add('<div class="info">' + title + (sub ? '<small>' + sub + '</small>' : '') + '</div>', 'row');
      if (label) { const b = document.createElement('button'); b.textContent = label; b.disabled = !!disabled; if (primary) b.className = 'primary'; b.onclick = () => { Sfx.click(); fn(); }; r.appendChild(b); }
      return r;
    };
    const close = document.createElement('button'); close.className = 'close'; close.textContent = '✕'; close.onclick = () => this.closePanel(); p.appendChild(close);

    if (id === 'fin' || id === 'daysum') { this.fillFinance(id, add, row); return; }
    if (id === 'npc') { this.fillNPC(add, row); return; }
    if (id === 'tipbus') { this.fillBusTip(add); return; }

    add('<h3>' + L.icon + ' ' + (id === 'home' ? (S.stage ? HOUSES[S.stage].name : 'Пустой участок') : L.name) + '</h3>');
    add('💰 ' + S.money + ' · ' + fmtTime(S.time), 'note');

    if (id === 'home') {
      add('Дом', 'section');
      const night = S.time >= 19 || S.time < 5;
      row('😴 Спать', night ? 'До утра. Восстановление: ' + this.sleepRate().toFixed(1) + ' энергии/час' : 'Вздремнуть 2 часа (если устали)', 'Спать', () => this.sleep(), false, night);
      const KA = KID_AGES[S.kidAge];
      row('🧸 Поиграть с ребёнком', '1 час, настроение +' + (35 + (hasF('toys') ? 15 : 0)), 'Играть', () => this.play(), !this.kidNear());
      if (S.kidAt) row(KA.icon + ' ' + KA.name, this.kidAwayText(), null);
      else row(KA.icon + ' ' + KA.name, S.kidFollow ? 'Сейчас идёт с вами' : 'Сейчас дома', S.kidFollow ? 'Оставить дома' : 'Взять с собой', () => { this.toggleKid(); this.openPanel('home'); });
      if (S.kidAge === 3) {
        add('Подросток помогает', 'section');
        const here = !S.kidAt && this.kidNear();
        row('💼 Подработка (листовки)', '3 часа · принесёт 30 💰 · раз в день, 10:00–18:00', 'Отправить', () => this.teenJob(), !here || S.daily.teenJob || S.time < 10 || S.time >= 18);
        row('🧹 Уборка дома', '1 час · мама отдохнёт (+12 энергии), ночью сон лучше', 'Убраться', () => this.teenClean(), !here || S.daily.clean || S.stage === 0);
      }
      add('Безопасность', 'section');
      add(S.gear.lock && S.stage >= 3 ? '🔒 Дверь на замке — воры не залезут.' : S.stage >= 3 ? 'Воры могут залезть ночью. Купите замок 🔒 в универмаге.' : 'В ' + (S.stage ? 'шалаше и палатке' : 'открытом месте') + ' ночью могут украсть вещи. Настоящий дом безопаснее.', 'note');
      add('Стройка', 'section');
      const next = HOUSES[S.stage + 1];
      if (next) row('🔨 ' + next.name, next.desc + ' — ' + next.cost + ' 💰' + (BILLS[S.stage + 1] ? '<br>Счета за свет и воду: ' + BILLS[S.stage + 1] + ' 💰/день' : ''), 'Построить', () => this.buildNext(), S.money < next.cost, S.money >= next.cost);
      else add('Дом мечты построен! 💛', 'note');
      add('Мебель и вещи', 'section');
      const have = Object.keys(FURNITURE).filter(f => hasF(f)).map(f => FURNITURE[f].icon + ' ' + FURNITURE[f].name);
      add(have.length ? 'Дома есть: ' + have.join(', ') : 'Дома пока ничего нет.', 'note');
      add('Мебель продаётся в 🛒 Универмаге «Семья».', 'note');
    }

    if (L.bus) {
      add('Автобус · проезд ' + BUS_FARE + ' 💰 (ребёнок бесплатно)', 'section');
      for (const sp of World.STOPS) {
        if (sp.id === id) continue;
        const B = World.locs[sp.id];
        const mins = Math.round((Math.hypot(L.x - B.x, L.z - B.z) / 100 + 0.25) * 60);
        row('🚌 «' + sp.name + '»', 'В пути ~' + mins + ' мин', 'Поехать', () => this.rideBus(id, sp.id), S.money < BUS_FARE, true);
      }
    }

    if (id === 'shop') add('Кассир: «Подработка есть, если есть опыт!»', 'note');
    if (L.police) {
      add('Безопасность', 'section');
      const patrol = Crime.absTime() < Crime.policeUntil;
      row('🚓 Позвать полицию', patrol ? 'Патруль уже в районе' : 'Задержат злодеев поблизости, патруль пробудет 3 часа', 'Позвонить', () => this.callPolice(id), false, !patrol);
      add('Советы: ночью держитесь освещённых улиц, ходите днём, носите 🔦 фонарик и 🧴 баллончик (универмаг).', 'note');
    }
    if (EDU[id]) this.fillEdu(id, add, row);

    const jobs = Object.keys(JOBS).filter(k => JOBS[k].loc === id);
    if (jobs.length) {
      add('Работа', 'section');
      for (const k of jobs) {
        const J = JOBS[k];
        const why = this.jobAvailable(J);
        const hrs = J.hours ? J.hours + (S.kidFollow ? 1 : 0) : 0;
        const sub = J.desc + '<br>Оплата: до ' + Math.round(J.pay * (k === 'courier' ? 1.35 : 1.2)) + ' 💰' + (hrs ? ' · ' + hrs + ' ч' + (S.kidFollow ? ' (с ребёнком дольше)' : '') : ' · ~1 ч') + ' · энергия −' + J.energy + (why ? '<br><b>' + why + '</b>' : '');
        row('💼 ' + J.name, sub, 'Работать', () => this.startJob(k), !!why, !why);
      }
    }
  },
  fillFinance: function (id, add, row) {
    const list = (o, sign) => { const ks = Object.keys(o); if (!ks.length) return '<div class="fin-row muted">—</div>'; return ks.map(k => '<div class="fin-row"><span>' + k + '</span><b class="' + (sign > 0 ? 'pos' : 'neg') + '">' + (sign > 0 ? '+' : '−') + o[k] + '</b></div>').join(''); };
    const block = (title, led) => {
      const inc = sumObj(led.inc), exp = sumObj(led.exp), net = inc - exp;
      add('<div class="fin"><div class="fin-col"><h4>Доходы</h4>' + list(led.inc, 1) + '</div><div class="fin-col"><h4>Расходы</h4>' + list(led.exp, -1) + '</div></div>' +
        '<div class="fin-total">Итого за ' + title + ': <b class="' + (net >= 0 ? 'pos' : 'neg') + '">' + (net >= 0 ? '+' : '−') + Math.abs(net) + ' 💰</b></div>');
    };
    if (id === 'daysum') {
      const L = S.lastDay;
      add('<h3>🌅 Итоги дня ' + L.day + '</h3>');
      block('день', L);
      add('Баланс: <b>' + S.money + ' 💰</b>', 'note');
    } else {
      add('<h3>📊 Деньги</h3>');
      add('Сегодня (день ' + S.day + ')', 'section');
      block('сегодня', S.ledger);
      if (S.lastDay) { add('Вчера (день ' + S.lastDay.day + ')', 'section'); block('вчера', S.lastDay); }
      add('Обязательные расходы каждый день', 'section');
      const parts = [];
      if (BILLS[S.stage]) parts.push('💡🚿 Свет и вода: ' + BILLS[S.stage] + ' 💰');
      for (const v in S.vehicles) if (S.vehicles[v] && VEHICLES[v].upkeep) parts.push(VEHICLES[v].icon + ' ' + VEHICLES[v].name + ': ' + VEHICLES[v].upkeep + ' 💰');
      parts.push('🍞 Еда на двоих: ~20–30 💰');
      add(parts.join('<br>'), 'note');
    }
    const next = HOUSES[S.stage + 1];
    if (next) add('До «' + next.name + '» осталось: <b>' + Math.max(0, next.cost - S.money) + ' 💰</b>', 'note');
    const b = document.createElement('button'); b.className = 'primary wide'; b.textContent = 'Хорошо'; b.onclick = () => { Sfx.click(); this.closePanel(); };
    document.getElementById('panel').appendChild(b);
  },

  /* ---------------- Подписи над зданиями ---------------- */
  makeLabels: function () {
    const box = document.getElementById('labels');
    for (const id in World.locs) {
      const d = document.createElement('div'); d.className = 'lbl'; box.appendChild(d);
      this.labels[id] = d;
    }
  },
  makeShopLabels: function () {
    this.clearShopLabels();
    const box = document.getElementById('labels');
    for (const it of Shop.items) {
      const d = document.createElement('div'); d.className = 'lbl tag';
      let t = '';
      if (it.kind === 'food') t = FOODS[it.id].icon + ' ' + FOODS[it.id].name + ' · ' + FOODS[it.id].price + ' 💰';
      else if (it.kind === 'furniture') t = FURNITURE[it.id].icon + ' ' + FURNITURE[it.id].name + ' · ' + FURNITURE[it.id].price + ' 💰';
      else if (it.kind === 'vehicle') t = VEHICLES[it.id].icon + ' ' + VEHICLES[it.id].name + ' · ' + VEHICLES[it.id].price + ' 💰';
      else if (it.kind === 'gear') t = GEAR[it.id].icon + ' ' + GEAR[it.id].name + ' · ' + GEAR[it.id].price + ' 💰';
      else { t = '💼 Касса · работа'; d.className = 'lbl tag job'; }
      d.textContent = t; d.onclick = () => this.goToItem(it);
      box.appendChild(d); this.shopLabels.push({ el: d, it: it });
    }
  },
  clearShopLabels: function () { for (const s of this.shopLabels) s.el.remove(); this.shopLabels = []; },
  project: function (x, y, z, el) {
    const v = this.tmpV || (this.tmpV = new THREE.Vector3());
    v.set(x, y, z).project(this.camera);
    if (v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1) { el.style.display = 'none'; return false; }
    el.style.display = 'block';
    el.style.transform = 'translate(' + ((v.x + 1) / 2 * window.innerWidth).toFixed(1) + 'px,' + ((1 - v.y) / 2 * window.innerHeight).toFixed(1) + 'px) translate(-50%,-100%)';
    return true;
  },
  updateLabels: function () {
    const show = this.mode === 'game';
    for (const id in this.labels) {
      const el = this.labels[id], L = World.locs[id];
      if (!show) { el.style.display = 'none'; continue; }
      const far = Math.hypot(L.x - this.cam.tx, L.z - this.cam.tz);
      if (((L.bus || L.police) && far > 28) || far > 75) { el.style.display = 'none'; continue; }
      if (!this.project(L.x, L.labelY, L.z, el)) continue;
      const jobOpen = Object.keys(JOBS).some(k => JOBS[k].loc === id && !this.jobAvailable(JOBS[k]));
      const name = id === 'home' ? (S && S.stage ? HOUSES[S.stage].name : 'Мой участок') : L.name;
      const txt = L.icon + ' ' + name + (jobOpen ? ' · 💼' : '');
      if (el.textContent !== txt) el.textContent = txt;
      const cls = 'lbl' + (jobOpen ? ' job' : '') + (L.bus ? ' bus' : '') + (this.hoverId === id ? ' hover' : '');
      if (el.className !== cls) el.className = cls;
    }
    if (this.mode === 'shop') for (const s of this.shopLabels) this.project(s.it.x, s.it.labelY, s.it.z, s.el);
    if (this.courier) for (const p of this.courier.pts) if (!p.done) this.project(p.x, 3.4, p.z, p.el);
  },

  /* ---------------- Тестовые параметры ---------------- */
  runTestHooks: function () {
    const q = new URLSearchParams(location.hash.slice(1));
    if (!location.hash) return;
    if (q.has('selftest')) { setTimeout(() => this.selfTest(), 50); return; }
    if (q.has('stress')) { setTimeout(() => this.stressTest(+q.get('stress') || 60, q.get('crime'), q.get('to')), 50); return; }
    if (q.has('cut')) {
      S = defaultState(); document.getElementById('menu').classList.add('hidden');
      this.mode = 'cutscene'; Cutscene.start(() => this.enterGame(true));
      if (q.get('t')) { const t = +q.get('t'); for (let i = 0; i < t * 20; i++) this.frame(0.05); }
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
      if (q.get('veh')) { S.vehicles[q.get('veh')] = true; S.riding = q.has('ride'); }
      if (q.get('hunger')) { S.kidHunger = S.momHunger = +q.get('hunger'); }
      if (q.get('health')) { S.kidHealth = +q.get('health'); }
      if (q.get('pos')) { const p = q.get('pos').split(','); S.mom = [+p[0], +p[1]]; S.kid = [+p[0] + 1, +p[1]]; }
      document.getElementById('menu').classList.add('hidden');
      this.enterGame(false);
      if (q.has('villain')) { const o = makeVillain(); addMoodSprite(o, '😠', 0.6); o.position.set(this.mom.position.x + 3, 0, this.mom.position.z + 1.5); World.scene.add(o); Crime.list.push({ o: o, state: 'wander', path: [], repath: 9, chaseT: 0, fleeT: 0, wait: 99 }); Crime.enabled = false; }
      if (q.get('fold')) this.applyFolds({ left: q.get('fold').indexOf('l') >= 0, right: q.get('fold').indexOf('r') >= 0 }, false);
      if (q.get('cam')) this.cam.dist = +q.get('cam');
      if (q.get('yaw')) this.cam.yaw = +q.get('yaw');
      if (q.get('pitch')) this.cam.pitch = +q.get('pitch');
      if (q.has('cutaway')) this.cutaway = true;
      if (q.get('warm')) for (let i = 0; i < +q.get('warm') * 20; i++) this.frame(0.05);
      if (q.has('shop')) { this.enterShop(); setTimeout(() => { if (q.get('cam')) this.cam.dist = +q.get('cam'); if (q.get('item')) this.openCard(Shop.items[+q.get('item')]); }, 700); }
      if (q.has('courier')) this.startCourier();
      if (q.get('panel')) this.openPanel(q.get('panel'));
      if (q.has('daysum')) { this.newDay(); this.pendingSummary = false; this.openPanel('daysum'); }
      if (q.has('gameover')) this.gameOver('Ребёнок слишком долго голодал и не выжил. Кормите ребёнка вовремя!');
      if (q.get('mg')) {
        MG.start(q.get('mg'), { title: 'Тест', payFor: () => 0, level: 1 }, () => { });
        if (q.has('mgplay')) { MG.begin(); for (let i = 0; i < 40; i++) MG.update(0.05); }
      }
      if (q.has('ending')) { S.stage = 6; World.setHome(6, S.furniture); this.mode = 'ending'; World.setSeason(3); Ending.start(); }
    }
  }
};

// Описание посадки для транспорта (без создания модели)
function makeVehicleInfo(id) { return { pose: id === 'oldcar' || id === 'newcar' ? 'hidden' : id === 'scooter' ? 'stand_ride' : 'ride', hidden: id === 'oldcar' || id === 'newcar' }; }

Game.selfTest = function () {
  const out = [], ok = (name, cond, extra) => out.push((cond ? 'OK   ' : 'FAIL ') + name + (extra ? ' — ' + extra : ''));
  const step = name => fn => { try { fn(); } catch (e) { out.push('ERR  ' + name + ': ' + e.message + ' @ ' + (e.stack || '').split('\n')[1]); } };
  const feed = () => { S.momHunger = S.kidHunger = S.energy = 100; S.momHealth = S.kidHealth = 100; };
  const runUntil = (cond, max) => { let n = 0; while (!cond() && n < (max || 4000)) { feed(); this.frame(0.05); n++; } return n; };
  const realSetTimeout = window.setTimeout;
  this.selfTesting = true;
  localStorage.removeItem(SAVE_KEY); localStorage.removeItem(CP_KEY);
  S = defaultState(); S.time = 9;
  Crime.enabled = false;
  document.getElementById('menu').classList.add('hidden');
  this.enterGame(false);
  // таймеры в тесте выполняем сразу
  window.setTimeout = function (fn) { fn(); return 0; };
  step('пути')(() => {
    for (const id in World.locs) {
      const L = World.locs[id];
      this.mode = 'game'; World.scene.add(this.mom); this.closePanel();
      this.mom.position.set(0.2, 0, 0.5); this.kid.position.set(0.8, 0, 0.8); this.trail = []; this.dead = false;
      this.goToLoc(id);
      const n = runUntil(() => !this.mom.userData.path.length || this.dead);
      const d = Math.hypot(this.mom.position.x - L.door.x, this.mom.position.z - L.door.z);
      const arrived = id === 'shop' ? this.mode === 'shop' : this.panelLoc === id && d < 1.5;
      const pth = World.nav.findPath(-40, -40, L.door.x, L.door.z).concat(World.nav.findPath(40, 30, L.door.x, L.door.z));
      ok('безопасный путь: ' + L.name, !World.nav.hazard(L.door.x, L.door.z) && pth.every(p => !World.nav.hazard(p.x, p.z)));
      ok('дойти: ' + L.name, arrived && !this.dead, 'шагов ' + n + (this.dead ? ' СБИТА! ' + this.lastHit : ''));
      if (id === 'shop') this.exitShop(true);
      if (this.dead) { this.dead = false; this.mode = 'game'; document.getElementById('gameover').classList.add('hidden'); this.mom.rotation.set(0, 0, 0); this.kid.rotation.set(0, 0, 0); }
    }
    this.closePanel();
  });
  step('светофор')(() => {
    // мама стоит у «зебры» и ждёт зелёного
    this.mom.position.set(4, 0, -10.0); this.kid.position.set(4.6, 0, -9.6); this.trail = [];
    Traffic.sig.a1.t = 2; // машины едут
    this.mom.userData.path = [{ x: 4, z: -18 }];
    for (let i = 0; i < 10; i++) { feed(); this.frame(0.05); }
    ok('ждёт зелёный на красный', this.mom.position.z > -11.05 && this.waiting);
    let n = 0; while (this.mom.userData.path.length && n < 1200 && !this.dead) { feed(); this.frame(0.05); n++; }
    ok('перешла по зебре на зелёный', !this.dead && this.mom.position.z < -17, 'шагов ' + n);
  });
  step('машины')(() => {
    const c = Traffic.cars[1], s0 = c.s;
    for (let i = 0; i < 20; i++) Traffic.update(0.05);
    ok('машины едут', Traffic.cars.some(x => x.v > 1) && Traffic.cars.length >= 15, 'машин ' + Traffic.cars.length);
    const st = Traffic.cars.filter(x => x.lane.axis === 'x' && !x.bus);
    ok('автобусы есть', Traffic.cars.some(x => x.bus) && st.length > 0);
  });
  step('магазин')(() => {
    this.dead = false; this.mode = 'game'; this.closePanel();
    S.money = 2000; S.stage = 3;
    this.enterShop();
    ok('вход в магазин', this.mode === 'shop' && this.mom.parent === Shop.scene);
    const bread = Shop.items.find(i => i.id === 'bread');
    this.goToItem(bread);
    runUntil(() => !this.mom.userData.path.length, 800);
    ok('подойти к хлебу — карточка', this.cardItem === bread && !document.getElementById('card').classList.contains('hidden'));
    const m0 = S.money, b0 = S.inv.bread;
    document.querySelector('#card .card-btns button').click();
    ok('купить хлеб', S.money === m0 - FOODS.bread.price && S.inv.bread === b0 + 1);
    const bed = Shop.items.find(i => i.id === 'bed');
    this.goToItem(bed); runUntil(() => !this.mom.userData.path.length, 800);
    document.querySelector('#card .card-btns button').click();
    ok('купить кровать', S.furniture.bed === true);
    const sc = Shop.items.find(i => i.id === 'scooter');
    this.goToItem(sc); runUntil(() => !this.mom.userData.path.length, 800);
    document.querySelector('#card .card-btns button').click();
    ok('купить самокат', S.vehicles.scooter === true);
    const counter = Shop.items.find(i => i.kind === 'counter');
    this.goToItem(counter); runUntil(() => !this.mom.userData.path.length, 800);
    ok('касса — панель работы', this.panelLoc === 'shop');
    this.closePanel();
    this.walkTo(0, 9.5); runUntil(() => this.mode !== 'shop', 800);
    ok('выход из магазина', this.mode === 'game' && this.mom.parent === World.scene);
  });
  step('транспорт')(() => {
    this.mom.position.set(-8, 0, -10); this.kid.position.set(-7.5, 0, -9.6); this.trail = [];
    S.riding = false; this.toggleRide();
    ok('сесть на самокат', S.riding && this.vehMesh && this.vehMesh.visible && this.momSpeed() > 6);
    const x0 = this.mom.position.x;
    this.mom.userData.path = [{ x: -30, z: -10 }];
    for (let i = 0; i < 20; i++) { feed(); this.frame(0.05); }
    ok('едет быстрее пешком', x0 - this.mom.position.x > 6, 'проехала ' + (x0 - this.mom.position.x).toFixed(1));
    S.vehicles.newcar = true; S.riding = true; this.applyRide();
    ok('машина: мама внутри', !this.mom.visible && this.momSpeed() === 19);
    S.riding = false; this.applyRide(); delete S.vehicles.newcar; this.applyRide();
    ok('слезть', this.mom.visible && this.mom.userData.pose === 'stand');
    this.mom.userData.path = [];
  });
  step('автобус')(() => {
    S.money = 50; const m0 = S.money;
    this.rideBus('bus_home', 'bus_office');
    const d = World.locs.bus_office.door;
    ok('поездка на автобусе', S.money === m0 - BUS_FARE && Math.hypot(this.mom.position.x - d.x, this.mom.position.z - d.z) < 0.5);
  });
  step('курьер')(() => {
    S.exp = 10; S.stage = 1; S.time = 12; S.energy = 90; this.closePanel();
    const m0 = S.money;
    this.startJob('courier');
    ok('курьер: 3 адреса', this.courier && this.courier.pts.length === 3);
    for (const p of this.courier.pts) { this.mom.position.set(p.x, 0, p.z); this.frame(0.05); if (!this.courier) break; }
    ok('курьер: доставка и оплата', !this.courier && S.money > m0, '+' + (S.money - m0));
  });
  step('еда')(() => {
    S.money = 100; S.inv.milk = 2; S.inv.bread = 2;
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
    for (let i = 0; i < 200; i++) {
      const x = 40 + (i * 37) % 640, y = 60 + (i * 53) % 370;
      MG.mdown = true;
      if (MG.game.down) MG.game.down(x, y);
      if (MG.game.move) MG.game.move(x, y, 12, 9, true);
      if (MG.game.key) MG.game.key(1 + i % 4);
      MG.update(0.05);
      if (MG.state !== 'play') break;
    }
    MG.mdown = false;
    const sc = MG.game.score();
    ok('игра ' + k + ' работает', isFinite(sc), 'счёт ' + Math.round(sc * 100) + '%');
    MG.active = false; MG.state = 'idle'; MG.el.classList.add('hidden');
  });
  step('этапы дома')(() => {
    const all = {}; for (const f in FURNITURE) all[f] = true;
    for (let s = 0; s <= 6; s++) {
      World.setHome(s, all);
      const d = World.locs.home.door;
      ok('дом этап ' + s, World.walkable(d.x, d.z), 'объектов ' + World.homeGroup.children.length);
    }
    S.stage = 6; S.furniture = all;
    this.mom.position.set(30, 0, 0); this.closePanel();
    this.goToLoc('home'); runUntil(() => !this.mom.userData.path.length);
    ok('путь к большому дому', this.panelLoc === 'home' && !this.dead);
    this.closePanel();
  });
  step('сон, счета, итоги дня')(() => {
    S.time = 22; S.energy = 20; S.stage = 5; S.money = 100; const d0 = S.day;
    S.momHunger = S.kidHunger = 90; S.vehicles = { moped: true }; S.ledger = { inc: {}, exp: {} };
    this.advanceSteps(9, 'sleep');
    ok('сон до утра', S.day === d0 + 1 && S.energy > 60, 'энергия ' + S.energy.toFixed(0) + ', ' + fmtTime(S.time));
    ok('счета списаны', S.money === 100 - BILLS[5] - 3 && S.lastDay && sumObj(S.lastDay.exp) === BILLS[5] + 3, 'деньги ' + S.money);
    this.openPanel('daysum');
    ok('окно итогов дня', document.getElementById('panel').textContent.indexOf('Итоги дня') >= 0);
    this.closePanel(); this.openPanel('fin');
    ok('окно финансов', document.getElementById('panel').textContent.indexOf('Обязательные') >= 0);
    this.closePanel();
    S.day = 6; this.newDay();
    ok('зима', seasonOf(6) === 1 && World.snow.visible);
  });
  step('голод: медленнее')(() => {
    S.momHunger = S.kidHunger = S.energy = 100; S.kidMood = 100; S.time = 8; S.kidFollow = true; S.day = 7; // выходной
    this.advanceSteps(10, 'awake');
    ok('за 10 ч сытость > 70', S.momHunger > 80 && S.kidHunger > 75, S.momHunger.toFixed(0) + '/' + S.kidHunger.toFixed(0));
    ok('настроение с мамой почти не падает', S.kidMood > 90, S.kidMood.toFixed(0));
  });
  step('голод: смерть и загрузка')(() => {
    this.selfTesting = true;
    S.day = 3; S.momHunger = 50; S.kidHunger = 0; S.kidHealth = 30; S.time = 10; this.dead = false; this.mode = 'game';
    this.saveCheckpoint();
    this.advanceSteps(8, 'awake');
    ok('ребёнок без еды — конец игры', this.dead && this.mode === 'over' && !document.getElementById('gameover').classList.contains('hidden'));
    ok('кнопка загрузки', document.getElementById('go-load').textContent.indexOf('дня 3') >= 0);
    this.loadAfterDeath();
    ok('загрузка после смерти', this.mode === 'game' && !this.dead && S.kidHealth === 30);
  });
  step('сбила машина')(() => {
    S.kidHunger = S.momHunger = 90; this.dead = false;
    const car = Traffic.cars.find(c => c.lane.axis === 'x' && c.lane.dir === 1 && !c.bus);
    car.v = 9;
    this.mom.userData.path = []; S.riding = false; this.applyRide();
    this.mom.position.set(car.s + 1, 0, car.lane.fixed);
    this.checkTraffic();
    ok('на дороге — конец игры', this.dead && this.mode === 'over');
    this.menuAfterDeath();
    ok('выход в меню', this.mode === 'menu');
    this.continueGame();
  });
  step('злодеи')(() => {
    Crime.enabled = true; this.dead = false; this.mode = 'game'; this.closePanel();
    S.day = 4; S.time = 23; S.money = 100; S.gear = { flashlight: false, spray: 1, lock: false };
    const dark = World.darkSpots[0];
    this.mom.position.set(dark.x, 0, dark.z);
    const mk = () => { const o = makeVillain(); addMoodSprite(o, '😠', 0.6); o.position.set(this.mom.position.x + 0.5, 0, this.mom.position.z); World.scene.add(o); const v = { o: o, state: 'chase', path: [], repath: 0, chaseT: 0, fleeT: 0, wait: 0 }; Crime.list.push(v); return v; };
    let v = mk(), r = Crime.contact(v, this);
    ok('баллончик отпугивает злодея', r === 'spray' && S.gear.spray === 0 && v.state === 'flee');
    S.time = 12; v = mk(); const m0 = S.money; r = Crime.contact(v, this);
    ok('днём — только ограбление', r === 'rob' && S.money < m0, m0 + ' → ' + S.money);
    S.time = 23; const r0 = Math.random; Math.random = () => 0.1; v = mk(); r = Crime.contact(v, this); Math.random = r0;
    ok('ночью в темноте — нападение, конец игры', r === 'attack' && this.dead && this.mode === 'over');
    document.getElementById('gameover').classList.add('hidden'); document.getElementById('fade').classList.remove('red'); document.getElementById('hud').classList.remove('hidden');
    this.dead = false; this.mode = 'game'; this.mom.rotation.set(0, 0, 0);
    S.gear.flashlight = true; Math.random = () => 0.1; v = mk(); r = Crime.contact(v, this); Math.random = r0;
    ok('с фонариком не нападают', r === 'rob' && !this.dead);
    S.gear.flashlight = false;
    const lamp = World.lamps[0], nDark = Crime.noticeRange(this.mom.position), nLit = Crime.noticeRange({ x: lamp.x, z: lamp.z });
    ok('у фонарей безопаснее', nLit < nDark, nLit + ' < ' + nDark);
    const vv = mk(); vv.state = 'wander'; vv.o.position.set(dark.x + 5, 0, dark.z);
    Crime.step(vv, 0.05, this, 5);
    ok('злодей замечает маму в темноте', vv.state === 'chase');
    const n = Crime.callPolice(this.mom.position.x, this.mom.position.z);
    ok('полиция задерживает злодеев', n >= 1 && Crime.wanted() === 0, 'задержано ' + n);
    Crime.clear(); Crime.policeUntil = -1;
    const pol = World.locs.police0; this.openPanel('police0');
    ok('будка полиции', pol && document.getElementById('panel').textContent.indexOf('полицию') >= 0);
    this.closePanel();
    S.stage = 0; S.inv.bread = 4; S.money = 100; Math.random = () => 0.01; const st = Crime.homeTheft(); Math.random = r0;
    ok('кража из шалаша ночью', st && S.inv.bread === 2 && S.money === 85, st);
    S.stage = 4; S.gear.lock = true; Math.random = () => 0; const st2 = Crime.homeTheft(); Math.random = r0;
    ok('замок защищает дом', st2 === null);
    Crime.enabled = false;
  });
  step('смайлики и добрые люди')(() => {
    S.energy = 80; S.time = 12;
    const npc = World.npcs.find(n => n.kind === 'kind');
    ok('добрые 😊 и обычные 😐 прохожие', !!npc && npc.o.userData.moodE === '😊' && World.npcs.some(n => n.kind === 'normal' && n.o.userData.moodE === '😐'));
    this.npcHelped = {}; const before = S.money + sumObj(S.inv);
    this.openNPC(npc); const btn = document.querySelector('#panel .row button'); if (btn) btn.click();
    ok('добрый человек помогает', S.money + sumObj(S.inv) > before);
    S.momHunger = 5; this.updateHUD();
    ok('смайлики над мамой и ребёнком', this.mom.userData.moodE === '😫' && !!this.kid.userData.mood);
    S.momHunger = 90;
  });
  step('ребёнок растёт')(() => {
    this.dead = false; this.mode = 'game'; this.closePanel();
    S.momHunger = S.kidHunger = 90; S.momHealth = S.kidHealth = 100;
    S.day = 4; S.kidAge = 0; S.kidAt = null; S.kidFollow = true; this.setKidModel(0);
    S.day = 5; this.newDay();
    ok('малыш → дошкольник', S.kidAge === 1 && this.kid.userData.age === 1);
    S.day = 8; S.daily = {}; S.time = 8;
    const L = World.locs.kindergarten;
    this.mom.position.set(L.door.x, 0, L.door.z); this.kid.position.set(L.door.x + 0.5, 0, L.door.z);
    this.openPanel('kindergarten');
    const b = Array.from(document.querySelectorAll('#panel button')).find(x => x.textContent === 'Отвести');
    ok('кнопка «Отвести в садик» активна', b && !b.disabled);
    b.click();
    ok('отвести в садик', S.kidAt === 'edu' && !this.kid.visible);
    S.kidHunger = 20; this.advanceSteps(5, 'awake');
    ok('в садике кормят', S.kidHunger > 40, S.kidHunger.toFixed(0));
    S.time = 15.5; this.pickupKid('kindergarten');
    ok('забрать из садика', S.kidAt === null && S.kidFollow && this.kid.visible);
    S.day = 9; S.daily = {}; S.time = EDU.kindergarten.dropEnd - 0.1; const m0 = S.edu.missed; this.advanceSteps(0.3, 'awake');
    ok('пропуск садика замечен', S.edu.missed === m0 + 1);
    S.day = 10; S.daily = {}; S.time = 8; S.kidHunger = 90; this.dropKid('kindergarten'); this.advanceSteps(11.5, 'awake');
    ok('забыли забрать — привели домой', S.kidAt === null && !S.kidFollow);
    S.day = 11; this.newDay();
    ok('дошкольник → школьник', S.kidAge === 2 && this.kid.userData.age === 2);
    S.day = 18; this.newDay();
    ok('школьник → подросток', S.kidAge === 3);
    S.day = 21; S.daily = { teen: true }; S.time = 11; S.kidFollow = false; S.kidAt = null; S.kidHunger = 90; const mm = S.money;
    this.teenJob(); this.advanceSteps(3.2, 'awake');
    ok('подросток подрабатывает', S.money === mm + 30 && S.kidAt === null, '+' + (S.money - mm));
    S.energy = 50; S.stage = 3; this.teenClean();
    ok('подросток убирает дом', S.energy > 50 && S.daily.clean);
    S.day = 22; S.daily = {}; S.time = 7.9; S.kidFollow = false; S.kidAt = null; this.advanceSteps(0.3, 'awake');
    ok('подросток сам идёт в школу', S.kidAt === 'edu');
    this.advanceSteps(7, 'awake');
    ok('подросток вернулся из школы', S.kidAt === null);
    S.day = 2; S.kidAge = 0; this.setKidModel(0); S.kidFollow = true; S.kidAt = null; this.kid.visible = true; S.daily = {};
  });
  step('сворачиваемые панели')(() => {
    const hud = document.getElementById('hud'), saved = localStorage.getItem(this.HUD_KEY);
    localStorage.removeItem(this.HUD_KEY); this.loadFolds();
    const phone = this.isPhone();
    ok('по умолчанию: ' + (phone ? 'телефон — свёрнуты' : 'компьютер — развёрнуты'), hud.classList.contains('left-min') === phone && hud.classList.contains('right-min') === phone);
    this.applyFolds({ left: false, right: false }, false);
    document.getElementById('fold-left').click();
    ok('кнопка сворачивает левую панель', hud.classList.contains('left-min') && getComputedStyle(document.getElementById('hud-stats')).display === 'none' && getComputedStyle(document.getElementById('hud-mini')).display !== 'none');
    this.updateHUD(); document.querySelector('#hud-goal [data-fold]').click();
    ok('кнопка сворачивает правую панель', hud.classList.contains('right-min') && getComputedStyle(document.getElementById('goal-mini')).display !== 'none');
    this.applyFolds({ left: false, right: false }, false); this.loadFolds();
    ok('состояние запоминается', hud.classList.contains('left-min') && hud.classList.contains('right-min'));
    this.mode = 'game'; S.kidHunger = 10; this.critSeen = {}; this.updateHUD();
    ok('плашка мигает красным при опасности', document.getElementById('hud-mini').classList.contains('crit'));
    const pop = document.getElementById('crit-pop');
    ok('предупреждение всплывает', pop.textContent.indexOf('голоден') >= 0);
    S.kidHunger = 90; this.updateHUD();
    ok('мигание прекращается', !document.getElementById('hud-mini').classList.contains('crit'));
    document.getElementById('hud-mini').click(); document.getElementById('goal-mini').click();
    ok('плашки разворачивают панели', !hud.classList.contains('left-min') && !hud.classList.contains('right-min'));
    if (saved) localStorage.setItem(this.HUD_KEY, saved); else localStorage.removeItem(this.HUD_KEY);
    this.loadFolds();
  });
  step('сенсорное управление')(() => {
    S.stage = 0; World.setHome(0, {}); this.closePanel(); this.busy = false; this.dead = false; this.mode = 'game';
    this.mom.position.set(0, 0, 0); this.mom.userData.path = []; this.updateCamera(1);
    const el = this.renderer.domElement;
    const fire = (type, id, x, y) => el.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, isPrimary: id === 1, bubbles: true, button: 0 }));
    const W = window.innerWidth, H = window.innerHeight;
    fire('pointerdown', 1, W * 0.5, H * 0.62); fire('pointerup', 1, W * 0.5, H * 0.62);
    ok('тап пальцем — мама идёт', this.mom.userData.path.length > 0 || this.panelLoc);
    this.mom.userData.path = []; this.closePanel();
    const y0 = this.cam.yaw;
    fire('pointerdown', 1, 300, 300); fire('pointermove', 1, 340, 300); fire('pointermove', 1, 420, 310); fire('pointerup', 1, 420, 310);
    ok('провести пальцем — камера вращается', this.cam.yaw !== y0 && this.mom.userData.path.length === 0);
    const d0 = this.cam.dist;
    fire('pointerdown', 1, 400, 300); fire('pointerdown', 2, 500, 300);
    fire('pointermove', 2, 700, 300); fire('pointerup', 2, 700, 300); fire('pointerup', 1, 400, 300);
    ok('два пальца — приближение', this.cam.dist < d0 && this.mom.userData.path.length === 0, d0.toFixed(1) + ' → ' + this.cam.dist.toFixed(1));
    MG.start('office', { title: 't', payFor: () => 1 }, () => { }); MG.begin();
    MG.game.spots.push({ x: 300, y: 200, life: 2, kind: 'coffee', r: 0 });
    const r = MG.canvas.getBoundingClientRect();
    MG.canvas.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 5, pointerType: 'touch', clientX: r.left + 300 * r.width / 720, clientY: r.top + 200 * r.height / 440, bubbles: true }));
    ok('мини-игра: тап пальцем', MG.game.cleaned === 1, 'холст ' + Math.round(r.width) + '×' + Math.round(r.height));
    MG.active = false; MG.state = 'idle'; MG.el.classList.add('hidden');
  });
  step('обновление по отзывам')(() => {
    this.closePanel(); this.busy = false; this.dead = false; this.mode = 'game'; S.riding = false; this.applyRide();
    // пешеходная кнопка
    this.mom.position.set(4, 0, -10.0); this.kid.position.set(4.6, 0, -9.6); this.trail = [];
    Traffic.sig.a1.t = 2; this.mom.userData.path = [{ x: 4, z: -18 }];
    for (let i = 0; i < 6; i++) { feed(); this.frame(0.05); }
    const btn = document.getElementById('ped-btn');
    ok('кнопка светофора появилась на красный', this.waiting && !btn.classList.contains('hidden'));
    btn.click();
    let n = 0; while (this.waiting && n < 400) { feed(); this.frame(0.05); n++; }
    ok('после кнопки зелёный через пару секунд', !this.waiting && n * 0.05 <= 5.2, (n * 0.05).toFixed(1) + ' сек');
    runUntil(() => !this.mom.userData.path.length || this.dead, 600);
    ok('перешла по кнопке безопасно', !this.dead && this.mom.position.z < -17);
    ok('кнопка спрятана после перехода', btn.classList.contains('hidden'));
    // входы в здания свободны
    const blocked = [];
    for (const id in World.LOCS) {
      const L = World.LOCS[id], d = World.locs[id].door;
      const hits = World.staticRects.filter(r => r[0] < d.x + 2 && r[2] > d.x - 2 && r[1] < d.z + 4 && r[3] > L.z + L.d / 2 + 0.41);
      let plen = 0, px = d.x, pz = d.z + 4; for (const q of World.nav.findPath(d.x, d.z + 4, d.x, d.z)) { plen += Math.hypot(q.x - px, q.z - pz); px = q.x; pz = q.z; }
      const straight = plen < 4 * 1.1;
      if (hits.length || !straight) blocked.push(id);
    }
    ok('входы во все здания свободны', blocked.length === 0, blocked.join(', '));
    const detour = [];
    for (const id in World.LOCS) {
      const d = World.locs[id].door;
      for (const a of [-30, 0, 30]) {
        const sx = d.x + Math.sin(a * Math.PI / 180) * 6, sz = d.z + Math.cos(a * Math.PI / 180) * 6;
        if (!World.nav.walkable(sx, sz) || World.nav.hazard(sx, sz)) continue;
        let len = 0, x = sx, z = sz; for (const q of World.nav.findPath(sx, sz, d.x, d.z)) { len += Math.hypot(q.x - x, q.z - z); x = q.x; z = q.z; }
        if (len > 6 * 1.12) detour.push(id + ' ' + a + '° ×' + (len / 6).toFixed(2));
      }
    }
    ok('к дверям идёт напрямую, без обхода', detour.length === 0, detour.join(', '));
    // ходьба
    ok('ходьба быстрее', WALK_SPEED >= 6 && VEHICLES.scooter.speed > WALK_SPEED, 'пешком ' + WALK_SPEED);
    // напоминания о школе
    const sv = { day: S.day, age: S.kidAge, time: S.time, at: S.kidAt, fol: S.kidFollow, daily: S.daily };
    S.day = 2; S.kidAge = 2; S.kidAt = null; S.kidFollow = true; S.daily = {}; S.time = 6.5;
    let said = ''; const toast0 = this.toast; this.toast = t => { said = t; };
    this.selfTesting = false; this.eduReminders(); const t1 = said;
    S.time = EDU.school.dropEnd - 1.4; this.eduReminders(); const t2 = said;
    S.time = EDU.school.dropEnd - 0.7; this.eduReminders(); const t3 = said; this.selfTesting = true; this.toast = toast0;
    ok('школа до 10:00 и напоминания заранее', EDU.school.dropEnd >= 10 && t1.indexOf('Сегодня школа') >= 0 && t2.indexOf('полтора часа') >= 0 && t3.indexOf('45 минут') >= 0, 'уровень ' + S.daily.eduRem);
    Object.assign(S, { day: sv.day, kidAge: sv.age, time: sv.time, kidAt: sv.at, kidFollow: sv.fol, daily: sv.daily });
    // подсказка про автобусы
    this.openPanel('tipbus');
    ok('подсказка про автобусы', this.panelLoc === 'tipbus' && document.getElementById('panel').textContent.indexOf('Участок №7') >= 0);
    this.closePanel();
    // касса: легко пройти на 100%
    MG.start('cashier', { title: 'к', payFor: sc => this.payFor(JOBS.cashier, sc) }, () => { }); MG.begin();
    const coins = [50, 20, 10, 5, 2, 1], idx = [1, 2, 5, 10, 20, 50];
    let guard = 0;
    while (MG.state === 'play' && guard++ < 200) {
      let left = MG.game.need() - MG.game.given;
      for (const c of coins) while (left >= c) { MG.game.down(30 + idx.indexOf(c) * 112 + 50, 377); left -= c; }
      MG.update(0.4);
    }
    ok('касса: 5 покупателей за минуту, 100%', MG.game.done === 5 && MG.game.score() === 1 && MG.state === 'result', MG.resultText);
    ok('касса платит больше', JOBS.cashier.pay >= 90, 'макс ' + this.payFor(JOBS.cashier, 1) + ' 💰');
    MG.active = false; MG.state = 'idle'; MG.el.classList.add('hidden');
    ok('тихий колокольчик', typeof Sfx.chime === 'function');
  });
  step('сохранение')(() => {
    S.money = 777; this.save();
    const d = this.loadSave();
    ok('сохранение/загрузка', d && d.money === 777 && d.v === 2);
    localStorage.removeItem(SAVE_KEY);
    localStorage.setItem(OLD_SAVE_KEY, JSON.stringify({ day: 4, money: 55, stage: 2, inv: { bread: 3 } }));
    const old = this.normalize(this.loadSave());
    ok('старое сохранение подхватывается', old.money === 55 && old.inv.candy === 0 && old.momHealth === 100);
    localStorage.removeItem(OLD_SAVE_KEY);
  });
  window.setTimeout = realSetTimeout;
  this.selfTesting = false;
  const el = document.getElementById('errlog');
  el.style.display = 'block'; el.style.background = '#123'; el.style.maxHeight = '100vh'; el.style.fontSize = '13px';
  el.textContent = out.join('\n');
  localStorage.removeItem(SAVE_KEY); localStorage.removeItem(CP_KEY);
};

// Проверка безопасности переходов: много случайных поездок по городу
Game.stressTest = function (trips, crimeHour, onlyTo) {
  const ids = Object.keys(World.locs), out = [];
  this.selfTesting = true;
  const realSetTimeout = window.setTimeout; window.setTimeout = function (fn) { fn(); return 0; };
  S = defaultState(); S.time = 9; Crime.enabled = false; this.enterGame(false);
  const stats = { rob: 0, spray: 0, attack: 0 };
  if (crimeHour) { Crime.enabled = true; S.day = 3; const c0 = Crime.contact.bind(Crime); Crime.contact = (v, g) => { const r = c0(v, g); stats[r]++; return r; }; }
  let deaths = 0, stuck = 0, frames = 0;
  for (let i = 0; i < trips; i++) {
    const id = onlyTo && i % 2 ? onlyTo : ids[Math.floor(Math.random() * ids.length)];
    if (onlyTo && id === onlyTo) { const p = this.mom.userData.path; }
    this.closePanel(); if (this.mode === 'shop') this.exitShop(true);
    S.vehicles.moped = true; S.riding = i % 2 === 0; this.applyRide();
    this.dbgFrom = this.mom.position.x.toFixed(1) + ',' + this.mom.position.z.toFixed(1); this.goToLoc(id);
    if (onlyTo && id === onlyTo) this.dbgFrom += ' путь ' + this.mom.userData.path.filter((p, k) => k % 3 === 0).map(p => p.x.toFixed(0) + ',' + p.z.toFixed(0)).join(' ');
    let n = 0;
    while (this.mom.userData.path.length && n < 6000 && !this.dead) { S.momHunger = S.kidHunger = S.energy = 100; if (crimeHour) { S.time = +crimeHour; S.money = 100; } this.frame(0.05); n++; }
    frames += n;
    if (this.dead) { deaths++; out.push('ИЗ ' + (this.dbgFrom || '') + ' СБИТА по пути к ' + id + (S.riding ? ' (мопед)' : '') + ': ' + this.lastHit); this.dead = false; this.mode = 'game'; this.mom.rotation.set(0, 0, 0); this.kid.rotation.set(0, 0, 0); document.getElementById('gameover').classList.add('hidden'); const hd = World.locs.home.door; this.mom.position.set(hd.x, 0, hd.z); this.kid.position.set(hd.x + 0.6, 0, hd.z); this.trail = []; }
    if (n >= 6000) { stuck++; out.push('ЗАСТРЯЛА: ' + id); }
  }
  window.setTimeout = realSetTimeout; this.selfTesting = false;
  out.push('ограблений ' + stats.rob + ', нападений ' + stats.attack + ', злодеев сейчас ' + Crime.list.length);
  out.push('поездок ' + trips + ', сбита ' + deaths + ', застряла ' + stuck + ', игровых минут ' + Math.round(frames * 0.05 / 60));
  const el = document.getElementById('errlog'); el.style.display = 'block'; el.textContent = out.join('\n');
};

window.addEventListener('load', () => Game.init());
