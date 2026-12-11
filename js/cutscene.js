'use strict';
/* ============================================================
   Вступительная кат-сцена и финал
   ============================================================ */

const Cutscene = {
  active: false, t: 0, events: [], walkers: [], phase: 'room',

  buildRoom: function () {
    const s = new THREE.Scene();
    s.background = new THREE.Color(0x050505);
    s.add(new THREE.AmbientLight(0x6a6a8a, 0.35));
    const bulb = new THREE.PointLight(0xffc27a, 1.6, 14, 1.4); bulb.position.set(-0.5, 3.0, 0); bulb.castShadow = true; s.add(bulb);
    this.bulb = bulb;
    const moon = new THREE.DirectionalLight(0x6f8fd0, 0.25); moon.position.set(-2, 5, -8); s.add(moon);
    // пол, стены
    s.add(box(10, 0.1, 8, plankMaterial('#4a3626', 3, 1), 0, -0.05, 0));
    const wp = mat('#5d5847');
    s.add(box(10, 3.6, 0.2, wp, 0, 1.8, -4));
    s.add(box(0.2, 3.6, 8, wp, -5, 1.8, 0));
    // правая стена с дверным проёмом (z 1..2.4)
    s.add(box(0.2, 3.6, 5, wp, 5, 1.8, -1.5));
    s.add(box(0.2, 3.6, 1.6, wp, 5, 1.8, 3.2));
    s.add(box(0.2, 1.4, 1.4, wp, 5, 2.9, 1.7));
    // отклеившиеся обои, пятна
    s.add(box(0.8, 1.1, 0.02, '#4a463a', 2.5, 2.2, -3.88));
    s.add(box(0.5, 0.7, 0.02, '#3f3c32', -3.6, 0.8, -3.88));
    s.add(box(0.02, 0.9, 0.6, '#4a463a', -4.88, 2.5, 1.5));
    // окно с ночью
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.3), new THREE.MeshBasicMaterial({ color: 0x1a2a55 }));
    win.position.set(0.8, 2.1, -3.88); s.add(win);
    s.add(box(1.7, 0.08, 0.1, '#3a2a1a', 0.8, 2.1, -3.85)); s.add(box(0.08, 1.4, 0.1, '#3a2a1a', 0.8, 2.1, -3.85));
    s.add(box(1.8, 0.1, 0.25, '#3a2a1a', 0.8, 1.42, -3.8));
    // лампочка на проводе
    s.add(box(0.02, 0.6, 0.02, '#111', -0.5, 3.35, 0));
    s.add(sph(0.1, new THREE.MeshBasicMaterial({ color: 0xffd9a0 }), -0.5, 3.0, 0));
    // старое кресло
    const chair = new THREE.Group();
    chair.add(box(1.2, 0.45, 1.1, '#6b4a3a', 0, 0.25, 0));
    chair.add(box(1.2, 1.1, 0.25, '#5e4032', 0, 0.85, -0.45));
    chair.add(box(0.22, 0.75, 1.1, '#5e4032', -0.6, 0.45, 0));
    chair.add(box(0.22, 0.75, 1.1, '#5e4032', 0.6, 0.45, 0));
    chair.add(box(0.4, 0.3, 0.02, '#8a6a4a', 0.2, 0.9, -0.32)); // заплатка
    chair.position.set(-2.6, 0, -1.6); chair.rotation.y = 0.5; s.add(chair);
    this.chair = chair;
    // стол, бутылки, старый телевизор
    s.add(box(1.2, 0.06, 0.7, '#4a3a2a', 2.3, 0.75, -2.8)); s.add(box(0.06, 0.75, 0.06, '#3a2a1a', 1.8, 0.37, -3.05)); s.add(box(0.06, 0.75, 0.06, '#3a2a1a', 2.8, 0.37, -3.05)); s.add(box(0.06, 0.75, 0.06, '#3a2a1a', 1.8, 0.37, -2.55)); s.add(box(0.06, 0.75, 0.06, '#3a2a1a', 2.8, 0.37, -2.55));
    s.add(cyl(0.06, 0.06, 0.3, '#2f6b3a', 8, 2.1, 0.93, -2.8)); s.add(cyl(0.06, 0.06, 0.3, '#2f6b3a', 8, 2.5, 0.93, -2.7));
    const fallen = cyl(0.06, 0.06, 0.3, '#2f6b3a', 8, 1.2, 0.06, -1.4); fallen.rotation.z = Math.PI / 2; s.add(fallen);
    s.add(box(0.9, 0.7, 0.7, '#2a2a2a', -3.9, 1.0, -3.2)); s.add(box(0.7, 0.5, 0.02, '#1c2630', -3.9, 1.0, -2.84)); s.add(box(1, 0.65, 0.8, '#3a2a1a', -3.9, 0.32, -3.2));
    // дверь
    const doorPivot = new THREE.Group(); doorPivot.position.set(5, 0, 1.0);
    doorPivot.add(box(0.08, 2.2, 1.4, '#4a2f1e', 0, 1.1, 0.7));
    doorPivot.add(sph(0.05, '#bbb', -0.08, 1.05, 1.2));
    s.add(doorPivot); this.door = doorPivot;
    // за дверью — тёмный коридор
    s.add(box(3, 0.1, 3, '#2a2620', 6.5, -0.05, 1.7));
    // персонажи
    const mom = this.mom = makeMom(), kid = this.kid = makeKid(), dad = this.dad = makeHusband();
    s.add(mom); s.add(dad);
    this.sitMom();
    dad.position.set(7.2, 0, 1.7); dad.rotation.y = -Math.PI / 2;
    this.roomScene = s;
  },

  sitMom: function () {
    const mom = this.mom, kid = this.kid;
    setPose(mom, 'sit');
    mom.position.set(-2.55, -0.24, -1.45); mom.rotation.y = 0.5;
    mom.userData.armL.rotation.x = -0.9; mom.userData.armR.rotation.x = -0.9;
    mom.userData.armL.rotation.z = -0.4; mom.userData.armR.rotation.z = 0.4;
    // малыш спит на руках
    setPose(kid, 'stand');
    mom.add(kid);
    kid.position.set(-0.05, 1.08, 0.34); kid.rotation.set(0, 0, Math.PI / 2 - 0.15);
    kid.scale.setScalar(0.52 / 1);
    kid.userData.eyes.forEach(function (e) { e.scale.y = 0.2; }); // закрытые глазки
  },

  start: function (onEnd) {
    if (!this.roomScene) this.buildRoom();
    this.onEnd = onEnd;
    this.active = true; this.t = 0; this.phase = 'room'; this.walkers = [];
    this.sitMom();
    this.dad.position.set(7.2, 0, 1.7); this.dad.rotation.set(0, -Math.PI / 2, 0); setPose(this.dad, 'stand');
    this.door.rotation.y = 0;
    document.getElementById('cut-ui').classList.remove('hidden');
    Game.fade(1, 0); setTimeout(() => Game.fade(0), 50);
    const C = this;
    const ev = this.events = [];
    const at = function (t, fn) { ev.push({ t: t + 2.8, fn: fn, done: false }); }; // +2.8 с на заставку «Мама»
    ev.push({ t: 0.1, fn: () => C.big('<div class="title">Мама</div>'), done: false });
    ev.push({ t: 2.6, fn: () => C.big(''), done: false });
    at(0.8, () => C.sub('Поздний вечер. Малыш наконец-то уснул…', 'soft'));
    at(4.6, () => { C.sub(''); Sfx.door(); C.doorTarget = -1.6; C.shake = 0.4; });
    at(5.2, () => C.walk(C.dad, [[4.2, 1.7], [1.2, 0.6]], 1.5, () => { setPose(C.dad, 'stand'); }));
    at(6.4, () => { C.sub('Муж: Опять ты тут расселась?!', 'angry'); C.shake = 0.5; });
    at(9.6, () => { C.sub('Муж: Ты и твой ребёнок — мне надоели! Это мой дом!', 'angry'); C.shake = 0.6; });
    at(13.0, () => C.sub('Мама: Тише, пожалуйста… Он только уснул…', 'soft'));
    at(16.0, () => { C.sub('Муж: ВОН ОТСЮДА! ОБА! Чтоб я вас больше не видел!', 'angry'); C.shake = 1.0; C.point = true; Sfx.bad(); });
    at(19.4, () => { C.sub(''); C.point = false; C.standMom(); });
    at(19.8, () => C.walk(C.mom, [[-1.2, 1.6], [3.0, 2.2], [5.0, 1.7], [8.0, 1.7]], 1.2));
    at(25.0, () => { C.sub('', ''); Game.fade(1); });
    at(26.0, () => C.streetPhase());
    at(27.0, () => Game.fade(0));
    at(28.0, () => C.sub('Холодная ночь. Ни денег, ни крыши над головой.', 'soft'));
    at(32.5, () => { C.sub(''); C.big('Нам больше некуда идти.<br>Придётся начинать всё с нуля.'); });
    at(39.0, () => { C.big(''); Game.fade(1); });
    at(40.0, () => C.end());
  },

  sub: function (text, cls) {
    const el = document.getElementById('subtitle');
    if (!text) { el.classList.remove('show'); return; }
    el.textContent = text; el.className = 'show ' + (cls || '');
  },
  big: function (html) {
    const el = document.getElementById('bigtext');
    if (!html) { el.classList.remove('show'); return; }
    el.innerHTML = html; el.classList.add('show');
  },

  standMom: function () {
    const mom = this.mom, kid = this.kid;
    setPose(mom, 'carry');
    mom.position.y = 0;
    kid.position.set(0, 1.12, 0.34); kid.rotation.set(0, 0, Math.PI / 2 - 0.1);
  },

  walk: function (obj, pts, speed, cb) { this.walkers = this.walkers.filter(w => w.obj !== obj); this.walkers.push({ obj: obj, pts: pts.slice(), speed: speed, cb: cb }); },

  updateWalkers: function (dt) {
    for (const w of this.walkers) {
      if (!w.pts.length) continue;
      const p = w.pts[0], o = w.obj;
      const dx = p[0] - o.position.x, dz = p[1] - o.position.z, d = Math.hypot(dx, dz);
      const step = w.speed * dt;
      if (d <= step) { o.position.x = p[0]; o.position.z = p[1]; w.pts.shift(); if (!w.pts.length && w.cb) w.cb(); }
      else { o.position.x += dx / d * step; o.position.z += dz / d * step; faceTo(o, p[0], p[1], Math.min(1, dt * 8)); }
      if (this.phase === 'street') o.position.y = World.groundY(o.position.x, o.position.z);
      w.moving = w.pts.length > 0;
    }
    this.walkers = this.walkers.filter(w => w.pts.length > 0);
  },

  streetPhase: function () {
    this.phase = 'street';
    Game.setupWorldForIntro();
    const mom = this.mom, kid = this.kid;
    mom.parent && mom.parent.remove(mom);
    World.scene.add(mom);
    mom.position.set(-9, 0.16, -10.2); mom.rotation.set(0, Math.PI / 2, 0);
    setPose(mom, 'carry');
    this.walkers = [];
    this.walk(mom, [[-0.6, -10.2], [0, -8.9], [0.2, 0.5]], 1.25, () => {
      // опускает малыша на землю
      mom.remove(kid); World.scene.add(kid);
      kid.position.set(0.9, 0, 0.9); kid.rotation.set(0, -0.5, 0); kid.scale.setScalar(0.52);
      kid.userData.eyes.forEach(function (e) { e.scale.y = 1; });
      setPose(mom, 'stand'); mom.rotation.y = 0.2;
    });
  },

  update: function (dt) {
    if (!this.active) return;
    this.t += dt;
    for (const e of this.events) if (!e.done && this.t >= e.t) { e.done = true; e.fn(); }
    this.updateWalkers(dt);
    const cam = Game.camera;
    if (this.phase === 'room') {
      // дверь
      if (this.doorTarget !== undefined) this.door.rotation.y += (this.doorTarget - this.door.rotation.y) * Math.min(1, dt * 8);
      // мерцание лампы
      this.bulb.intensity = 1.5 + Math.sin(this.t * 13) * 0.05 + (Math.random() < 0.02 ? -0.8 : 0);
      // мама укачивает
      if (this.mom.userData.pose === 'sit') this.mom.userData.body.rotation.x = Math.sin(this.t * 1.6) * 0.05;
      // пьяный муж шатается
      const dad = this.dad;
      dad.userData.body.rotation.z = Math.sin(this.t * 2.1) * 0.09;
      const dadMoving = this.walkers.some(w => w.obj === dad);
      animPerson(dad, dadMoving, dt, 6);
      if (!dadMoving && this.t > 8.8) faceTo(dad, this.mom.position.x, this.mom.position.z, Math.min(1, dt * 3));
      if (this.point) { dad.userData.armR.rotation.x = -1.5 + Math.sin(this.t * 14) * 0.15; dad.userData.armL.rotation.x = -0.4; }
      else if (this.t > 8.8 && !dadMoving) { dad.userData.armR.rotation.x = -0.5 + Math.sin(this.t * 3) * 0.3; }
      const momMoving = this.walkers.some(w => w.obj === this.mom);
      if (this.mom.userData.pose !== 'sit') animPerson(this.mom, momMoving, dt, 7);
      // камера
      const k = Math.min(1, Math.max(0, this.t - 2.8) / 22);
      cam.position.set(6.5 - k * 1.5, 5.2 - k * 0.8, 7.5 - k * 1.5);
      const lx = this.t < 21.8 ? -1.0 + k : 2.5, lz = -0.6;
      cam.lookAt(lx, 1.0, lz);
      if (this.shake > 0) { this.shake -= dt; cam.position.x += (Math.random() - 0.5) * 0.12 * this.shake; cam.position.y += (Math.random() - 0.5) * 0.12 * this.shake; }
    } else {
      const mom = this.mom;
      const moving = this.walkers.some(w => w.obj === mom);
      animPerson(mom, moving, dt, 7);
      const tt = this.t - 28.8;
      cam.position.set(mom.position.x + 7 - tt * 0.05, 3.5 + tt * 0.12, mom.position.z + 9 + tt * 0.08);
      this.camLook = this.camLook || new THREE.Vector3();
      cam.lookAt(mom.position.x, 1.0, mom.position.z - 1);
      World.updateTime(23.2, mom.position, dt);
    }
  },

  scene: function () { return this.phase === 'room' ? this.roomScene : World.scene; },

  skip: function () { if (this.active) this.end(); },

  end: function () {
    if (!this.active) return;
    this.active = false;
    this.sub(''); this.big('');
    document.getElementById('cut-ui').classList.add('hidden');
    // вернуть малыша обратно к маме-модели кат-сцены, удалить модели из мира
    if (this.mom.parent) this.mom.parent.remove(this.mom);
    if (this.kid.parent) this.kid.parent.remove(this.kid);
    this.kid.userData.eyes.forEach(function (e) { e.scale.y = 1; });
    this.mom.add(this.kid);
    const cb = this.onEnd; this.onEnd = null;
    if (cb) cb();
  }
};

/* ===================== Финал ===================== */
const Ending = {
  active: false, t: 0,
  start: function () {
    this.active = true; this.t = 0;
    document.getElementById('hud').classList.add('hidden');
    const el = document.getElementById('ending');
    document.getElementById('ending-stats').textContent = 'Прошло дней: ' + S.day + ' · Заработано за всё время: ' + S.earned + ' 💰 · Выполнено работ: ' + S.jobsDone;
    setTimeout(() => el.classList.remove('hidden'), 2500);
    el.querySelector('h1').style.opacity = 1;
    // мама и малыш у дома
    Game.mom.position.set(-0.45, 0, 4.9); Game.mom.rotation.y = 0.3;
    Game.kid.position.set(0.55, 0, 5.3); Game.kid.rotation.y = -0.4;
    Game.mom.userData.path = []; Game.kidPath = [];
  },
  update: function (dt) {
    this.t += dt;
    const a = Math.sin(this.t * 0.12) * 0.75;
    const cam = Game.camera;
    const dist = Math.max(15, 26 - this.t * 1.2);
    cam.position.set(Math.sin(a) * dist, 5.5 + Math.sin(this.t * 0.2) * 0.8, 2 + Math.cos(a) * dist);
    cam.lookAt(0, 2.6, 1.5);
    // малыш радостно прыгает
    Game.kid.position.y = Math.abs(Math.sin(this.t * 5)) * 0.25;
    Game.kid.userData.armL.rotation.x = -2.6 + Math.sin(this.t * 10) * 0.3;
    Game.kid.userData.armR.rotation.x = -2.6 - Math.sin(this.t * 10) * 0.3;
    Game.mom.userData.armR.rotation.x = -0.6 + Math.sin(this.t * 3) * 0.3;
    World.updateTime(15, { x: 0, z: 0 }, dt);
  },
  stop: function () {
    this.active = false;
    document.getElementById('ending').classList.add('hidden');
    Game.kid.position.y = 0;
    setPose(Game.kid, 'stand'); setPose(Game.mom, 'stand');
  }
};
