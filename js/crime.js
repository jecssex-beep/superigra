'use strict';
/* ============================================================
   Злодеи: грабят и нападают. Защита — свет, день, фонарик,
   перцовый баллончик, полиция.
   ============================================================ */

const Crime = {
  list: [], enabled: true, policeUntil: -1, warnT: 0,

  init: function (scene) { this.scene = scene; },

  night: function () { return World.daylight(S.time) < 0.35; },
  absTime: function () { return S.day * 24 + S.time; },
  wanted: function () {
    if (!this.enabled || S.day < 2 || this.absTime() < this.policeUntil) return 0;
    const dl = World.daylight(S.time);
    return dl < 0.35 ? 3 : dl < 0.8 ? 2 : 1;
  },

  spawn: function (mom) {
    const spots = (this.night() ? World.darkSpots : World.anySpots).filter(p => Math.hypot(p.x - mom.x, p.z - mom.z) > 26 && Math.hypot(p.x - mom.x, p.z - mom.z) < 60);
    if (!spots.length) return;
    const p = pick(spots);
    const o = makeVillain();
    addMoodSprite(o, '😠', 0.6);
    o.position.set(p.x, 0, p.z);
    this.scene.add(o);
    this.list.push({ o: o, state: 'wander', path: [], repath: 0, chaseT: 0, fleeT: 0, wait: rnd(0, 3) });
  },
  remove: function (v) { this.scene.remove(v.o); this.list.splice(this.list.indexOf(v), 1); },
  clear: function () { while (this.list.length) this.remove(this.list[0]); },

  // Насколько далеко злодей замечает маму
  noticeRange: function (mom) {
    if (!this.night()) return 4.5;
    if (S.gear && S.gear.flashlight) return 5.5;
    return World.litAt(mom.x, mom.z) ? 5 : 9;
  },

  update: function (dt, game) {
    const mom = game.mom.position;
    // численность
    const want = this.wanted();
    if (this.list.length < want && Math.random() < dt * 0.3) this.spawn(mom);
    for (const v of this.list.slice()) {
      const d = Math.hypot(v.o.position.x - mom.x, v.o.position.z - mom.z);
      if ((this.list.length > want && d > 35 && v.state !== 'chase') || (v.state === 'flee' && v.fleeT <= 0 && d > 25)) { this.remove(v); continue; }
      this.step(v, dt, game, d);
    }
  },

  step: function (v, dt, game, d) {
    const o = v.o, mom = game.mom.position;
    const inCar = S.riding && game.vehId && makeVehicleInfo(game.vehId).hidden;
    const safeHome = S.stage >= 3 && mom.x > -9 && mom.x < 9 && mom.z > -8 && mom.z < 9;
    const canChase = game.mode === 'game' && !inCar && !safeHome && !game.dead;
    v.repath -= dt;
    if (v.state === 'wander') {
      if (canChase && d < this.noticeRange(mom)) {
        v.state = 'chase'; v.chaseT = 0; v.repath = 0;
        setMood(o, '😡');
        if (performance.now() - this.warnT > 8000) { this.warnT = performance.now(); game.toast('⚠ К маме идёт подозрительный тип 😠! Уходите на свет или к людям, звоните в полицию ☎️', 'bad'); Sfx.alarm(); }
      } else if (!v.path.length) {
        if (v.wait > 0) v.wait -= dt;
        else { const p = pick(this.night() ? World.darkSpots : World.anySpots); v.path = World.nav.findPath(o.position.x, o.position.z, p.x, p.z).slice(0, 12); v.wait = rnd(2, 6); }
      }
    } else if (v.state === 'chase') {
      v.chaseT += dt;
      const lit = World.litAt(mom.x, mom.z) || !this.night() || (S.gear && S.gear.flashlight);
      if (!canChase || d > 18 || v.chaseT > (lit ? 7 : 12)) { v.state = 'wander'; v.path = []; setMood(o, '😠'); }
      else {
        if (v.repath <= 0) { v.repath = 0.8; v.path = World.nav.lineFree(o.position.x, o.position.z, mom.x, mom.z) ? [{ x: mom.x, z: mom.z }] : World.nav.findPath(o.position.x, o.position.z, mom.x, mom.z); }
        if (d < 1.1) this.contact(v, game);
      }
    } else if (v.state === 'flee') v.fleeT -= dt;
    // движение
    const speed = v.state === 'chase' ? (this.night() ? 3.6 : 3.2) : v.state === 'flee' ? 5.5 : 1.3;
    let moving = false;
    if (v.path.length) {
      const p = v.path[0], dx = p.x - o.position.x, dz = p.z - o.position.z, dd = Math.hypot(dx, dz), st = speed * dt;
      if (dd <= st) { o.position.x = p.x; o.position.z = p.z; v.path.shift(); }
      else { o.position.x += dx / dd * st; o.position.z += dz / dd * st; faceTo(o, p.x, p.z, Math.min(1, dt * 10)); }
      moving = true;
    }
    o.position.y = World.groundY(o.position.x, o.position.z);
    animPerson(o, moving, dt, speed > 3 ? 12 : 7);
  },

  flee: function (v) {
    v.state = 'flee'; v.fleeT = 3; setMood(v.o, '😠');
    const far = World.anySpots.slice().sort((a, b) => Math.hypot(b.x - v.o.position.x, b.z - v.o.position.z) - Math.hypot(a.x - v.o.position.x, a.z - v.o.position.z))[Math.floor(Math.random() * 10)];
    v.path = World.nav.findPath(v.o.position.x, v.o.position.z, far.x, far.z);
  },

  // Злодей догнал маму
  contact: function (v, game) {
    if (S.gear.spray > 0) {
      S.gear.spray--;
      this.flee(v); Sfx.noise(0.5, 0.4);
      game.toast('🧴 Перцовый баллончик! Злодей убежал. Осталось зарядов: ' + S.gear.spray, 'good');
      game.updateHUD(true); return 'spray';
    }
    const dark = this.night() && !World.litAt(game.mom.position.x, game.mom.position.z) && !S.gear.flashlight;
    if (dark && Math.random() < 0.25) {
      Sfx.crash();
      game.gameOver('На маму в тёмном переулке напал преступник. Ночью держитесь освещённых улиц, купите фонарик или перцовый баллончик.');
      return 'attack';
    }
    this.flee(v);
    if (S.money > 0) {
      const take = Math.max(Math.min(S.money, 5), Math.round(S.money * 0.3));
      game.spend(take, '🦹 Ограбление');
      Sfx.bad();
      game.toast('😠 Маму ограбили! Отняли ' + take + ' 💰', 'bad');
    } else {
      S.energy = clamp(S.energy - 10, 0, 100);
      game.toast('😠 Злодей толкнул маму — взять было нечего. (энергия −10)', 'bad');
    }
    game.updateHUD(true);
    return 'rob';
  },

  // Полиция: задерживает всех злодеев рядом и патрулирует 3 часа
  callPolice: function (x, z) {
    let n = 0;
    for (const v of this.list.slice()) if (Math.hypot(v.o.position.x - x, v.o.position.z - z) < 45) { this.remove(v); n++; }
    this.policeUntil = this.absTime() + 3;
    return n;
  },

  // Ночная кража из дома (во время сна)
  homeTheft: function () {
    if (!this.enabled || S.day < 2) return null;
    const chance = [0.35, 0.3, 0.2, 0.1, 0.06, 0.03, 0.01][S.stage];
    if (S.gear.lock && S.stage >= 3) return null;
    if (Math.random() >= chance) return null;
    return this.steal();
  },
  steal: function () {
    const lost = [];
    for (const k in S.inv) { const n = Math.ceil(S.inv[k] / 2); if (n > 0) { S.inv[k] -= n; lost.push(FOODS[k].icon + '×' + n); } }
    let money = 0;
    if (S.money > 0 && S.stage <= 2) { money = Math.round(S.money * 0.15); if (money > 0) { Game.spend(money, '🦹 Кража'); lost.push(money + ' 💰'); } }
    return lost.length ? lost.join(', ') : 'ничего ценного';
  }
};
