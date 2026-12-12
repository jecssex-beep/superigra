'use strict';
/* ============================================================
   Дорожное движение: светофоры, машины, автобусы, переходы
   Дорога A: z = -14 (запад-восток), дорога B: x = 22 (север-юг)
   ============================================================ */

function Signal(kind, offset) { this.kind = kind; this.t = offset || 0; }
Signal.prototype.cycle = function () { return this.kind === 'inter' ? 34 : 28; };
Signal.prototype.update = function (dt) { this.t = (this.t + dt) % this.cycle();
  if (this.pending && this.ped(this.pending) === 'stop') { const r = this.pending; this.pending = null; this.request(r); }
};
// Состояние для машин на дороге road
Signal.prototype.car = function (road) {
  const t = this.t;
  if (this.kind === 'inter') {
    if (road === 'A') return t < 13 ? 'green' : t < 15.5 ? 'yellow' : 'red';
    return t >= 17 && t < 30 ? 'green' : t >= 30 && t < 32.5 ? 'yellow' : 'red';
  }
  return t < 14 ? 'green' : t < 16.5 ? 'yellow' : 'red';
};
// Для пешеходов, переходящих дорогу road: 'walk' | 'flash' | 'stop'
Signal.prototype.ped = function (road) {
  const t = this.t;
  let a, b;
  if (this.kind === 'inter') { if (road === 'A') { a = 18; b = 32.5; } else { a = 1.5; b = 14.5; } }
  else { a = 19; b = 28; }
  if (t >= a && t < b - 3) return 'walk';
  if (t >= b - 3 && t < b) return 'flash';
  return 'stop';
};

// Начало «зелёного» для пешеходов, переходящих дорогу road
Signal.prototype.walkStart = function (road) { return this.kind === 'inter' ? (road === 'A' ? 18 : 1.5) : 19; };
Signal.prototype.flashLeft = function (road) { const b = this.kind === 'inter' ? (road === 'A' ? 32.5 : 14.5) : 28; return Math.max(0, b - this.t); };
// Пешеходная кнопка: машинам — сразу жёлтый, через 4–5 секунд пешеходам — зелёный.
// Возвращает, через сколько секунд загорится зелёный (0 — уже горит).
Signal.prototype.request = function (road) {
  const st = this.ped(road);
  if (st === 'walk') return 0;
  const C = this.cycle(), a = this.walkStart(road), lead = this.kind === 'inter' ? 5 : 4; // время машинам проехать на жёлтый
  const wait = (a - this.t + C) % C;
  if (st === 'flash') { this.pending = road; return this.flashLeft(road) + lead; } // досветит — и сразу кнопка
  if (wait <= lead) return wait;                     // зелёный и так вот-вот
  this.t = (a - lead + C) % C;                        // в этот момент у машин всегда жёлтый
  return lead;
};

const Traffic = {
  cars: [], peds: [], heads: [], active: true, // peds — мама и малыш
  ROAD_A_Z: -14, ROAD_B_X: 22,

  isRoad: function (x, z) { return (z > -17 && z < -11) || (x > 19 && x < 25); },
  crosswalkAt: function (x, z) {
    for (const c of this.crosswalks) if (x >= c.x1 && x <= c.x2 && z >= c.z1 && z <= c.z2) return c;
    return null;
  },
  hazard: function (x, z) { return Traffic.isRoad(x, z) && !Traffic.crosswalkAt(x, z); },
  // клетка сетки (полуразмер h) безопасна, только если целиком лежит на «зебре»
  hazardCell: function (x, z, h) {
    if (!Traffic.isRoad(x, z)) return false;
    const c = Traffic.crosswalkAt(x, z);
    return !(c && x - h >= c.x1 && x + h <= c.x2 && z - h >= c.z1 && z + h <= c.z2);
  },

  init: function (scene) {
    this.scene = scene;
    const S = this.sig = { inter: new Signal('inter', 0), a1: new Signal('mid', 5), a2: new Signal('mid', 13), b1: new Signal('mid', 20) };
    // Пешеходные переходы (участки проезжей части)
    this.crosswalks = [
      { x1: 2.5, x2: 5.5, z1: -17, z2: -11, sig: S.a1, road: 'A', name: 'a1' },
      { x1: -27.5, x2: -24.5, z1: -17, z2: -11, sig: S.a2, road: 'A', name: 'a2' },
      { x1: 14.5, x2: 17.5, z1: -17, z2: -11, sig: S.inter, road: 'A', name: 'iw' },
      { x1: 26.5, x2: 29.5, z1: -17, z2: -11, sig: S.inter, road: 'A', name: 'ie' },
      { x1: 19, x2: 25, z1: -21.5, z2: -18.5, sig: S.inter, road: 'B', name: 'in' },
      { x1: 19, x2: 25, z1: -9.5, z2: -6.5, sig: S.inter, road: 'B', name: 'is' },
      { x1: 19, x2: 25, z1: 10.5, z2: 13.5, sig: S.b1, road: 'B', name: 'b1' }
    ];
    const crossA = [{ lo: -27.5, hi: -24.5, sig: S.a2, road: 'A' }, { lo: 2.5, hi: 5.5, sig: S.a1, road: 'A' }, { lo: 14.5, hi: 29.5, sig: S.inter, road: 'A' }];
    const crossB = [{ lo: -21.5, hi: -6.5, sig: S.inter, road: 'B' }, { lo: 10.5, hi: 13.5, sig: S.b1, road: 'B' }];
    this.lanes = [
      { axis: 'x', dir: 1, fixed: -12.5, cross: crossA, stops: [-40, -7], road: 'A' },
      { axis: 'x', dir: -1, fixed: -15.5, cross: crossA, stops: [54, -17], road: 'A' },
      { axis: 'z', dir: -1, fixed: 23.5, cross: crossB, stops: [0], road: 'B' },
      { axis: 'z', dir: 1, fixed: 20.5, cross: crossB, stops: [], road: 'B' }
    ];
    this.buildCrosswalks();
    this.buildLights();
    const colors = ['#e53935', '#1e88e5', '#43a047', '#fdd835', '#eeeeee', '#424242', '#8e24aa', '#fb8c00', '#00897b', '#6d4c41'];
    const styles = ['sedan', 'sedan', 'old', 'sport', 'taxi'];
    this.lanes.forEach((lane, li) => {
      const n = lane.axis === 'x' ? 5 : 4;
      for (let i = 0; i < n; i++) {
        const bus = (i === 0 && lane.stops.length > 0);
        const st = pick(styles);
        const m = bus ? makeBus() : makeCar(st === 'taxi' ? '#fdd835' : pick(colors), st);
        this.addCar(lane, -110 + i * (220 / n) + rnd(0, 15), bus, m);
      }
    });
  },

  addCar: function (lane, s, bus, m) {
    if (lane.axis === 'x') m.rotation.y = lane.dir > 0 ? 0 : Math.PI;
    else m.rotation.y = lane.dir > 0 ? -Math.PI / 2 : Math.PI / 2;
    this.scene.add(m);
    const car = { lane: lane, s: s, v: bus ? 6 : 8, vmax: bus ? rnd(6.5, 7.5) : rnd(8, 11), bus: bus, mesh: m, half: m.userData.half, stopT: 0, served: {} };
    this.cars.push(car);
    this.place(car);
    return car;
  },

  place: function (car) {
    const L = car.lane;
    if (L.axis === 'x') car.mesh.position.set(car.s, 0, L.fixed); else car.mesh.position.set(L.fixed, 0, car.s);
  },

  buildCrosswalks: function () {
    const white = mat('#f5f5f5');
    for (const c of this.crosswalks) {
      const alongX = c.road === 'B'; // полосы зебры
      const w = c.x2 - c.x1, d = c.z2 - c.z1;
      if (alongX) { for (let x = c.x1 + 0.4; x < c.x2; x += 1.0) { const s = box(0.55, 0.02, d - 0.4, white, x + 0.2, 0.07, (c.z1 + c.z2) / 2); s.castShadow = false; this.scene.add(s); } }
      else { for (let z = c.z1 + 0.4; z < c.z2; z += 1.0) { const s = box(w - 0.4, 0.02, 0.55, white, (c.x1 + c.x2) / 2, 0.07, z + 0.2); s.castShadow = false; this.scene.add(s); } }
    }
  },

  // Светофоры: голова для машин (3 огня) и для пешеходов (2 огня)
  lampMats: function () {
    const mk = c => new THREE.MeshBasicMaterial({ color: c });
    return { r: mk(0x3a0d0d), y: mk(0x3a320d), g: mk(0x0d3a14), pr: mk(0x3a0d0d), pg: mk(0x0d3a14) };
  },
  makeHead: function (mats, ped) {
    const g = new THREE.Group();
    if (ped) {
      g.add(box(0.36, 0.7, 0.22, '#212121', 0, 0, 0));
      const a = mesh(new THREE.BoxGeometry(0.24, 0.24, 0.05), mats.pr, 0, 0.16, 0.12); a.castShadow = false;
      const b = mesh(new THREE.BoxGeometry(0.24, 0.24, 0.05), mats.pg, 0, -0.16, 0.12); b.castShadow = false;
      g.add(a, b);
    } else {
      g.add(box(0.4, 1.1, 0.26, '#212121', 0, 0, 0));
      [[mats.r, 0.33], [mats.y, 0], [mats.g, -0.33]].forEach(p => { const l = mesh(new THREE.SphereGeometry(0.12, 10, 8), p[0], 0, p[1], 0.13); l.castShadow = false; g.add(l); });
    }
    return g;
  },
  // pole at (x,z); carFace — угол, куда смотрит голова для машин; pedFace — для пешеходов
  makePole: function (x, z, carMats, carFace, pedMats, pedFace) {
    const g = new THREE.Group();
    g.add(cyl(0.07, 0.09, 3.4, '#37474f', 8, 0, 1.7, 0));
    if (carMats) { const h = this.makeHead(carMats); h.position.set(0, 3.0, 0); h.rotation.y = carFace; g.add(h); }
    if (pedMats) { const h = this.makeHead(pedMats, true); h.position.set(0, 2.0, 0); h.rotation.y = pedFace; g.add(h);
      // пешеходная кнопка на столбе
      const pb = new THREE.Group(); pb.add(box(0.2, 0.28, 0.1, '#f9a825', 0, 0, 0)); pb.add(cyl(0.055, 0.055, 0.05, '#e53935', 10, 0, 0.02, 0.06)); pb.children[1].rotation.x = Math.PI / 2;
      pb.position.set(Math.sin(pedFace) * 0.12, 1.15, Math.cos(pedFace) * 0.12); pb.rotation.y = pedFace; g.add(pb); }
    g.position.set(x, 0, z);
    this.scene.add(g);
  },
  buildLights: function () {
    const S = this.sig;
    // перекрёсток
    const iA = this.lampMats(), iB = this.lampMats();
    this.heads.push({ sig: S.inter, road: 'A', mats: iA }, { sig: S.inter, road: 'B', mats: iB });
    // для пешеходов: переходящие дорогу A смотрят на столб с iA.p*, переходящие B — на iB.p*
    this.makePole(13.8, -10.3, iA, -Math.PI / 2, iA, Math.PI);                  // ЮЗ угол: машины, едущие на восток, видят голову, смотрящую на -x
    this.makePole(30.2, -17.7, iA, Math.PI / 2, iA, 0);                         // СВ угол: машины на запад
    this.makePole(25.7, -5.8, iB, 0, iB, -Math.PI / 2);                         // ЮВ угол: машины на север (едут с юга)
    this.makePole(18.3, -22.2, iB, Math.PI, iB, Math.PI / 2);                   // СЗ угол: машины на юг
    // переходы посреди дорог
    const mids = [[S.a1, 4, 'A'], [S.a2, -26, 'A'], [S.b1, 12, 'B']];
    for (const m of mids) {
      const mats = this.lampMats();
      this.heads.push({ sig: m[0], road: m[2], mats: mats });
      if (m[2] === 'A') {
        this.makePole(m[1] - 2.2, -10.3, mats, -Math.PI / 2, mats, Math.PI);
        this.makePole(m[1] + 2.2, -17.7, mats, Math.PI / 2, mats, 0);
      } else {
        this.makePole(25.7, m[1] + 2.2, mats, 0, mats, -Math.PI / 2);
        this.makePole(18.3, m[1] - 2.2, mats, Math.PI, mats, Math.PI / 2);
      }
    }
  },
  updateLights: function () {
    const on = { r: 0xff3b30, y: 0xffcc00, g: 0x34e36a }, off = { r: 0x3a0d0d, y: 0x3a320d, g: 0x0d3a14 };
    const blink = (performance.now() % 600) < 300;
    for (const h of this.heads) {
      const st = h.sig.car(h.road), ps = h.sig.ped(h.road);
      h.mats.r.color.setHex(st === 'red' ? on.r : off.r);
      h.mats.y.color.setHex(st === 'yellow' ? on.y : off.y);
      h.mats.g.color.setHex(st === 'green' ? on.g : off.g);
      h.mats.pr.color.setHex(ps === 'stop' ? on.r : off.r);
      h.mats.pg.color.setHex(ps === 'walk' || (ps === 'flash' && blink) ? on.g : off.g);
    }
  },

  update: function (dt) {
    for (const k in this.sig) this.sig[k].update(dt);
    this.updateLights();
    for (const car of this.cars) {
      const L = car.lane, dir = L.dir;
      let vt = car.vmax;
      // машина впереди
      let gap = 1e9;
      for (const o of this.cars) {
        if (o === car || o.lane !== L) continue;
        const d = dir * (o.s - car.s);
        if (d > 0 && d < gap + car.half + o.half) gap = d - car.half - o.half;
      }
      if (gap < 1e8) vt = Math.min(vt, Math.max(0, gap - 2) * 1.2);
      const adv = gap < 1e8 ? gap - 2 : 1e9; // сколько можно проехать до машины впереди
      // светофор и «не стоять на переходе»
      for (const c of L.cross) {
        const stopS = dir > 0 ? c.lo - 0.8 - car.half : c.hi + 0.8 + car.half;
        const d = dir * (stopS - car.s);
        if (d < -0.3 || d > 40) continue;
        const st = c.sig.car(c.road);
        const clear = d + (c.hi - c.lo) + 1.6 + car.half * 2 + 1;
        if (st === 'red' || (st === 'yellow' && (d > 1.5 || car.v < 5)) || adv < clear) vt = Math.min(vt, Math.max(0, d) * 1.1);
      }
      // пропустить пешеходов на «зебре»
      for (const p of this.peds) {
        const cw = this.crosswalkAt(p.x, p.z);
        if (!cw) continue;
        const along = L.axis === 'x' ? p.x : p.z, across = L.axis === 'x' ? Math.abs(p.z - L.fixed) : Math.abs(p.x - L.fixed);
        if (across > 2.2) continue;
        const df = dir * (along - car.s) - car.half;
        if (df > -0.5 && df < 14) vt = Math.min(vt, Math.max(0, df - 1.6) * 1.4);
      }
      // автобусная остановка
      if (car.bus) {
        if (car.stopT > 0) { car.stopT -= dt; vt = 0; }
        else for (const sp of L.stops) {
          const d = dir * (sp - car.s);
          if (d > -0.5 && d < 25 && !car.served[sp]) {
            vt = Math.min(vt, Math.max(0, d) * 0.9);
            if (d < 0.4 && car.v < 0.3) { car.stopT = 4; car.served[sp] = true; }
          }
        }
      }
      const acc = vt > car.v ? 4 : 14;
      car.v += Math.max(-acc * dt, Math.min(acc * dt, vt - car.v));
      if (car.v < 0) car.v = 0;
      car.s += dir * car.v * dt;
      // по кругу
      if (dir * car.s > 120) {
        const start = -dir * 120;
        let free = true;
        for (const o of this.cars) if (o !== car && o.lane === L && Math.abs(o.s - start) < 14) free = false;
        if (free) { car.s = start; car.served = {}; } else { car.s = dir * 120; car.v = 0; }
      }
      this.place(car);
      for (const w of car.mesh.userData.wheels) w.rotation.y += car.v * dt * 2.5;
    }
  },

  // Есть ли машина, которая сбивает точку (x,z)?
  hitTest: function (x, z, r) {
    for (const car of this.cars) {
      if (car.v < 0.8) continue;
      const L = car.lane;
      const along = L.axis === 'x' ? Math.abs(x - car.s) : Math.abs(z - car.s);
      const across = L.axis === 'x' ? Math.abs(z - L.fixed) : Math.abs(x - L.fixed);
      const halfW = car.bus ? 1.15 : 0.9;
      if (along < car.half + r && across < halfW + r) return car;
    }
    return null;
  },

  // Можно ли сделать шаг из (x0,z0) в (x1,z1)? Ждём зелёный перед переходом
  mayStep: function (x0, z0, x1, z1) {
    const next = this.crosswalkAt(x1, z1);
    if (!next) return true;
    if (this.crosswalkAt(x0, z0) || this.isRoad(x0, z0)) return true;
    return next.sig.ped(next.road) === 'walk';
  }
};
