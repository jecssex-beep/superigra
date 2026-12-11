'use strict';
/* ============================================================
   Мини-игры для работ
   Каждая игра: { time, init(W,H), update(dt), draw(ctx), down(x,y), move(x,y,dx,dy), up(), score(), finished() }
   ============================================================ */

const MG = {
  active: false, game: null, state: 'idle', t: 0, onDone: null,
  init: function () {
    this.el = document.getElementById('mg');
    this.canvas = document.getElementById('mg-canvas');
    this.ctx = this.canvas.getContext('2d');
    const c = this.canvas, self = this;
    let down = false, lx = 0, ly = 0;
    function pos(e) { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; }
    c.addEventListener('pointerdown', function (e) { const p = pos(e); down = true; lx = p[0]; ly = p[1]; self.mx = p[0]; self.my = p[1]; self.mdown = true; if (self.state === 'play' && self.game.down) self.game.down(p[0], p[1]); });
    window.addEventListener('pointermove', function (e) { if (!self.active) return; const p = pos(e); self.mx = p[0]; self.my = p[1]; if (self.state === 'play' && self.game.move) self.game.move(p[0], p[1], p[0] - lx, p[1] - ly, down); lx = p[0]; ly = p[1]; });
    window.addEventListener('pointerup', function () { down = false; self.mdown = false; if (self.active && self.state === 'play' && self.game.up) self.game.up(); });
    c.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    window.addEventListener('keydown', function (e) {
      if (!self.active) return;
      if (self.state === 'play' && self.game.key && /^Digit[1-9]$/.test(e.code)) self.game.key(+e.code.slice(5));
      if ((e.code === 'Enter' || e.code === 'Space') && self.state !== 'play') { e.preventDefault(); const b = document.querySelector('#mg-buttons button'); if (b) b.click(); }
    });
  },
  start: function (type, opts, onDone) {
    const def = GAMES[type];
    this.def = def; this.opts = opts || {}; this.onDone = onDone;
    this.active = true; this.state = 'intro';
    this.el.classList.remove('hidden');
    document.getElementById('mg-title').textContent = opts.title || def.title;
    document.getElementById('mg-desc').textContent = def.desc;
    this.game = def.create(this.canvas.width, this.canvas.height, this.opts);
    this.t = this.game.time;
    this.setButtons([['▶ Начать работу', () => this.begin(), 'primary']]);
    this.draw();
  },
  setButtons: function (list) {
    const b = document.getElementById('mg-buttons'); b.innerHTML = '';
    for (const it of list) { const e = document.createElement('button'); e.textContent = it[0]; e.onclick = it[1]; e.className = 'big ' + (it[2] || ''); b.appendChild(e); }
  },
  begin: function () { this.state = 'play'; this.setButtons([]); Sfx.click(); },
  update: function (dt) {
    if (!this.active) return;
    if (this.state === 'play') {
      this.t -= dt;
      this.game.update(dt);
      if (this.t <= 0 || this.game.finished()) this.finish();
    }
    this.draw();
  },
  finish: function () {
    this.state = 'result';
    const sc = Math.max(0, Math.min(1, this.game.score()));
    this.result = sc;
    const pay = this.opts.payFor ? this.opts.payFor(sc) : 0;
    this.resultText = 'Выполнено: ' + Math.round(sc * 100) + '%   ·   Оплата: ' + pay + ' 💰';
    Sfx.coin();
    this.setButtons([['Забрать деньги', () => this.close(), 'primary']]);
  },
  close: function () {
    this.active = false; this.state = 'idle';
    this.el.classList.add('hidden');
    if (this.onDone) this.onDone(this.result);
  },
  draw: function () {
    const ctx = this.ctx, W = this.canvas.width, H = this.canvas.height;
    ctx.save();
    this.game.draw(ctx, W, H);
    ctx.restore();
    // верхняя панель: таймер и прогресс
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, 34);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 18px Segoe UI, Arial'; ctx.textBaseline = 'middle';
    ctx.textAlign = 'left'; ctx.fillText('⏱ ' + Math.max(0, Math.ceil(this.t)) + ' c', 12, 17);
    ctx.textAlign = 'right'; ctx.fillText('Готово: ' + Math.round(Math.min(1, this.game.score()) * 100) + '%', W - 12, 17);
    const tw = 300, tx = W / 2 - tw / 2;
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(tx, 11, tw, 12);
    ctx.fillStyle = '#ffb347'; ctx.fillRect(tx, 11, tw * Math.max(0, this.t / this.game.time), 12);
    if (this.state === 'intro' || this.state === 'result') {
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 34, W, H - 34);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = 'bold 24px Segoe UI, Arial';
      if (this.state === 'intro') {
        const lines = this.def.howto;
        ctx.font = '20px Segoe UI, Arial';
        lines.forEach((l, i) => ctx.fillText(l, W / 2, H / 2 - 20 + i * 30));
      } else {
        ctx.fillText(this.resultText, W / 2, H / 2);
        ctx.font = '18px Segoe UI, Arial';
        ctx.fillText(this.result > 0.85 ? 'Отличная работа!' : this.result > 0.5 ? 'Неплохо!' : 'В следующий раз получится лучше.', W / 2, H / 2 + 34);
      }
    }
  }
};

function rand(a, b) { return a + Math.random() * (b - a); }

const GAMES = {
  /* ---------- Подметать улицу ---------- */
  sweep: {
    title: 'Подметать улицу',
    desc: 'Сметите листья и мусор в совок справа.',
    howto: ['Зажмите левую кнопку мыши и ведите метлой,', 'толкая листья и мусор в совок справа.'],
    create: function (W, H) {
      const g = {
        time: 35, items: [], collected: 0, total: 0, bx: W / 2, by: H / 2, pbx: W / 2, pby: H / 2, down: false,
        pan: { x: W - 120, y: H / 2 - 70, w: 100, h: 140 }
      };
      const cols = ['#d35400', '#e67e22', '#f1c40f', '#a04000', '#c0392b'];
      for (let i = 0; i < 36; i++) g.items.push({ x: rand(30, W - 200), y: rand(60, H - 30), vx: 0, vy: 0, r: rand(0, 6), c: cols[i % 5], kind: i % 9 === 0 ? 'trash' : 'leaf', done: false });
      g.total = g.items.length;
      g.down = false;
      g.update = function (dt) {
        const bvx = (g.bx - g.pbx) / Math.max(dt, 0.001), bvy = (g.by - g.pby) / Math.max(dt, 0.001);
        g.pbx = g.bx; g.pby = g.by;
        for (const it of g.items) {
          if (it.done) continue;
          if (MG.mdown) {
            const d = Math.hypot(it.x - g.bx, it.y - g.by);
            if (d < 46) {
              it.vx += (bvx * 0.9 - it.vx) * 0.35; it.vy += (bvy * 0.9 - it.vy) * 0.35;
              // немного отталкиваем от центра метлы
              it.vx += (it.x - g.bx) * 0.8; it.vy += (it.y - g.by) * 0.8;
            }
          }
          const sp = Math.hypot(it.vx, it.vy); if (sp > 900) { it.vx *= 900 / sp; it.vy *= 900 / sp; }
          it.x += it.vx * dt; it.y += it.vy * dt;
          const f = Math.exp(-4 * dt); it.vx *= f; it.vy *= f;
          it.r += (Math.abs(it.vx) + Math.abs(it.vy)) * dt * 0.01;
          if (it.x < 10) { it.x = 10; it.vx = Math.abs(it.vx) * 0.5; }
          if (it.x > W - 10) { it.x = W - 10; it.vx = -Math.abs(it.vx) * 0.5; }
          if (it.y < 44) { it.y = 44; it.vy = Math.abs(it.vy) * 0.5; }
          if (it.y > H - 10) { it.y = H - 10; it.vy = -Math.abs(it.vy) * 0.5; }
          const p = g.pan;
          if (it.x > p.x && it.x < p.x + p.w && it.y > p.y && it.y < p.y + p.h) { it.done = true; g.collected++; Sfx.blip(); }
        }
      };
      g.move = function (x, y) { g.bx = x; g.by = y; };
      g.score = function () { return g.collected / g.total; };
      g.finished = function () { return g.collected >= g.total; };
      g.draw = function (ctx, W, H) {
        ctx.fillStyle = '#6b6e73'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#7b7e83';
        for (let y = 40; y < H; y += 40) for (let x = (y / 40 % 2) * 40; x < W; x += 80) ctx.fillRect(x, y, 78, 38);
        ctx.fillStyle = '#9a9a9a'; ctx.fillRect(0, H - 14, W, 14);
        const p = g.pan;
        ctx.fillStyle = '#2e7d32'; ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = '#1b5e20'; ctx.fillRect(p.x + p.w - 10, p.y, 10, p.h);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 16px Arial'; ctx.textAlign = 'center'; ctx.fillText('СОВОК', p.x + p.w / 2, p.y + p.h / 2);
        for (const it of g.items) {
          if (it.done) continue;
          ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.r);
          if (it.kind === 'leaf') {
            ctx.fillStyle = it.c; ctx.beginPath(); ctx.ellipse(0, 0, 11, 6, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.stroke();
          } else {
            ctx.fillStyle = '#ecf0f1'; ctx.fillRect(-9, -6, 18, 12); ctx.fillStyle = '#3498db'; ctx.fillRect(-9, -2, 18, 4);
          }
          ctx.restore();
        }
        // метла
        ctx.save(); ctx.translate(g.bx, g.by);
        ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#a0703f'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-40, -60); ctx.stroke();
        ctx.fillStyle = '#d4a862'; ctx.beginPath(); ctx.moveTo(-26, -6); ctx.lineTo(26, -6); ctx.lineTo(34, 14); ctx.lineTo(-34, 14); ctx.closePath(); ctx.fill();
        ctx.restore();
      };
      return g;
    }
  },

  /* ---------- Мыть полы в кафе ---------- */
  scrub: {
    title: 'Мыть полы в кафе',
    desc: 'Отмойте все грязные пятна на полу.',
    howto: ['Зажмите левую кнопку мыши и трите шваброй', 'по грязным пятнам, пока пол не заблестит.'],
    create: function (W, H) {
      const g = { time: 30, mx: W / 2, my: H / 2, dirt: new DirtGrid(0, 34, W, H - 34, 12) };
      for (let i = 0; i < 11; i++) g.dirt.addBlob(rand(40, W - 40), rand(70, H - 30), rand(30, 70), 1);
      for (let i = 0; i < 8; i++) g.dirt.addBlob(120 + i * 60, 300 + Math.sin(i) * 30, 14, 1); // следы
      g.dirt.freeze();
      g.update = function () { };
      g.move = function (x, y, dx, dy, down) { g.mx = x; g.my = y; if (down) { const n = g.dirt.scrub(x, y, 30, Math.hypot(dx, dy) * 0.014); } };
      g.score = function () { return g.dirt.score(); };
      g.finished = function () { return g.dirt.score() > 0.97; };
      g.draw = function (ctx, W, H) {
        for (let y = 34, r = 0; y < H; y += 48, r++) for (let x = 0, c = 0; x < W; x += 48, c++) {
          ctx.fillStyle = (r + c) % 2 ? '#e9e2d4' : '#b9a58c'; ctx.fillRect(x, y, 48, 48);
        }
        // столики
        ctx.fillStyle = 'rgba(80,50,30,0.9)';
        [[90, 90], [630, 110], [600, 380]].forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], 34, 0, 7); ctx.fill(); });
        g.dirt.draw(ctx, '90,70,40');
        // швабра
        ctx.save(); ctx.translate(g.mx, g.my);
        ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(40, -70); ctx.stroke();
        ctx.fillStyle = '#90caf9'; ctx.beginPath(); ctx.ellipse(0, 0, 32, 16, 0, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(-6, -4, 14, 6, 0, 0, 7); ctx.fill();
        ctx.restore();
      };
      return g;
    }
  },

  /* ---------- Мыть посуду ---------- */
  dishes: {
    title: 'Мыть посуду в столовой',
    desc: 'Отмойте как можно больше тарелок.',
    howto: ['Зажмите левую кнопку мыши и трите губкой тарелку.', 'Чистая тарелка уйдёт на сушилку — берите следующую. Цель: 5 тарелок.'],
    create: function (W, H) {
      const g = { time: 40, mx: W / 2, my: H / 2, done: 0, target: 5, cx: W / 2 - 20, cy: H / 2 + 20, R: 140, slide: 0 };
      g.newPlate = function () {
        g.dirt = new DirtGrid(g.cx - g.R, g.cy - g.R, g.R * 2, g.R * 2, 10, (x, y) => Math.hypot(x - g.cx, y - g.cy) < g.R - 6);
        const n = 4 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) { const a = rand(0, 6.28), r = rand(0, g.R - 50); g.dirt.addBlob(g.cx + Math.cos(a) * r, g.cy + Math.sin(a) * r, rand(25, 50), 1); }
        g.dirt.freeze();
        g.col = Math.random() < 0.5 ? '160,60,30' : '120,90,40';
      };
      g.newPlate();
      g.update = function (dt) {
        if (g.slide > 0) { g.slide -= dt; if (g.slide <= 0) g.newPlate(); }
        else if (g.dirt.score() > 0.95) { g.done++; g.slide = 0.35; Sfx.coin(); }
      };
      g.move = function (x, y, dx, dy, down) { g.mx = x; g.my = y; if (down && g.slide <= 0) g.dirt.scrub(x, y, 26, Math.hypot(dx, dy) * 0.016); };
      g.score = function () { return (g.done + (g.slide > 0 ? 0 : g.dirt.score() * 0.9)) / g.target; };
      g.finished = function () { return g.done >= g.target; };
      g.draw = function (ctx, W, H) {
        ctx.fillStyle = '#90a4ae'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#b0bec5'; for (let x = 0; x < W; x += 60) ctx.fillRect(x, 34, 58, H);
        ctx.fillStyle = '#607d8b'; ctx.fillRect(140, 70, 400, 360);
        ctx.fillStyle = '#4fa3d9'; ctx.fillRect(150, 80, 380, 340);
        // пена
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.arc(160 + (i * 53) % 360, 90 + (i * 97) % 320, 8 + (i % 4) * 3, 0, 7); ctx.fill(); }
        // сушилка
        ctx.fillStyle = '#ddd'; ctx.fillRect(580, 120, 120, 240);
        for (let i = 0; i < g.done; i++) { ctx.fillStyle = '#fff'; ctx.fillRect(592 + i * 20, 140, 10, 200); ctx.strokeStyle = '#bbb'; ctx.strokeRect(592 + i * 20, 140, 10, 200); }
        ctx.fillStyle = '#333'; ctx.font = 'bold 16px Arial'; ctx.textAlign = 'center'; ctx.fillText('Чистые: ' + g.done + '/' + g.target, 640, 380);
        if (g.slide <= 0) {
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(g.cx, g.cy, g.R, 0, 7); ctx.fill();
          ctx.strokeStyle = '#cfd8dc'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(g.cx, g.cy, g.R - 30, 0, 7); ctx.stroke();
          ctx.strokeStyle = '#90caf9'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(g.cx, g.cy, g.R - 8, 0, 7); ctx.stroke();
          g.dirt.draw(ctx, g.col);
        }
        // губка
        ctx.fillStyle = '#fdd835'; ctx.fillRect(g.mx - 24, g.my - 15, 48, 30);
        ctx.fillStyle = '#43a047'; ctx.fillRect(g.mx - 24, g.my - 15, 48, 9);
      };
      return g;
    }
  },

  /* ---------- Посыпать дорожки песком ---------- */
  sand: {
    title: 'Посыпать дорожки песком',
    desc: 'Посыпьте песком все обледеневшие места на дорожке.',
    howto: ['Кликайте по голубому льду, чтобы бросить горсть песка.', 'Песка ограниченно — бросайте точно!'],
    create: function (W, H) {
      const g = { time: 30, mx: W / 2, my: H / 2, bags: 18, throws: [], end: 0 };
      const pathY = x => 230 + Math.sin(x / 120) * 70;
      g.pathY = pathY;
      g.ice = [];
      for (let i = 0; i < 9; i++) { const x = 60 + i * 75 + rand(-15, 15); g.ice.push({ x: x, y: pathY(x) + rand(-25, 25), r: rand(26, 42) }); }
      g.grid = new DirtGrid(0, 34, W, H - 34, 8);
      for (const p of g.ice) g.grid.addBlob(p.x, p.y, p.r, 1, true);
      g.grid.freeze();
      g.down = function (x, y) {
        if (g.bags <= 0) return;
        g.bags--; Sfx.noise(0.15, 0.15);
        const dots = []; for (let i = 0; i < 40; i++) { const a = rand(0, 6.28), r = Math.sqrt(Math.random()) * 38; dots.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
        g.throws.push(dots);
        g.grid.scrub(x, y, 38, 5);
        if (g.bags <= 0) g.end = 1.0;
      };
      g.move = function (x, y) { g.mx = x; g.my = y; };
      g.update = function (dt) { if (g.end > 0) g.end -= dt; };
      g.score = function () { return g.grid.score(); };
      g.finished = function () { return g.grid.score() > 0.97 || (g.bags <= 0 && g.end <= 0); };
      g.draw = function (ctx, W, H) {
        ctx.fillStyle = '#eef3f7'; ctx.fillRect(0, 0, W, H);
        // дорожка
        ctx.strokeStyle = '#9fa8b0'; ctx.lineWidth = 110; ctx.lineCap = 'round'; ctx.beginPath();
        for (let x = -20; x <= W + 20; x += 10) { if (x === -20) ctx.moveTo(x, pathY(x)); else ctx.lineTo(x, pathY(x)); }
        ctx.stroke();
        // ёлки и скамейки по краям
        for (let i = 0; i < 8; i++) { const x = 40 + i * 95, y = i % 2 ? 80 : 400; ctx.fillStyle = '#2e5d3a'; ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.lineTo(x - 20, y + 15); ctx.lineTo(x + 20, y + 15); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.lineTo(x - 8, y - 12); ctx.lineTo(x + 8, y - 12); ctx.fill(); }
        // лёд
        g.grid.draw(ctx, '120,200,245', 0.9);
        // песок
        ctx.fillStyle = '#a1793f';
        for (const t of g.throws) for (const d of t) ctx.fillRect(d[0] - 2, d[1] - 2, 4, 4);
        // мешки
        ctx.fillStyle = '#333'; ctx.font = 'bold 18px Arial'; ctx.textAlign = 'left'; ctx.fillText('Горстей песка: ' + g.bags, 14, H - 16);
        // курсор
        ctx.strokeStyle = 'rgba(120,80,30,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(g.mx, g.my, 38, 0, 7); ctx.stroke();
      };
      return g;
    }
  },

  /* ---------- Раскладывать товар ---------- */
  shelves: {
    title: 'Раскладывать товар',
    desc: 'Разложите товары по правильным полкам.',
    howto: ['Посмотрите на товар внизу и кликните по нужной полке', '(или нажмите 1–4). Ошибки отнимают время. Цель: 16 товаров.'],
    create: function (W, H) {
      const cats = [
        { name: 'Молочное', items: ['🥛', '🧀', '🥚', '🧈'], col: '#e3f2fd' },
        { name: 'Выпечка', items: ['🍞', '🥖', '🥐', '🥯'], col: '#fff3e0' },
        { name: 'Фрукты', items: ['🍎', '🍌', '🍐', '🍊', '🍇'], col: '#fce4ec' },
        { name: 'Овощи', items: ['🥕', '🥔', '🥒', '🧅', '🍅'], col: '#e8f5e9' }
      ];
      const g = { time: 35, cats: cats, ok: 0, err: 0, target: 16, flash: 0, flashOk: false, placed: [[], [], [], []] };
      g.next = function () { const c = Math.floor(Math.random() * 4); g.cur = { c: c, e: cats[c].items[Math.floor(Math.random() * cats[c].items.length)] }; };
      g.next();
      g.pick = function (i) {
        if (i === g.cur.c) { g.ok++; g.placed[i].push(g.cur.e); g.flash = 0.25; g.flashOk = true; Sfx.blip(); g.next(); }
        else { g.err++; g.flash = 0.35; g.flashOk = false; MG.t -= 1.5; Sfx.bad(); }
      };
      g.down = function (x, y) { if (y > 50 && y < 290) g.pick(Math.min(3, Math.floor(x / (W / 4)))); };
      g.key = function (k) { if (k >= 1 && k <= 4) g.pick(k - 1); };
      g.update = function (dt) { if (g.flash > 0) g.flash -= dt; };
      g.score = function () { return Math.max(0, (g.ok - g.err * 0.5) / g.target); };
      g.finished = function () { return g.ok >= g.target; };
      g.draw = function (ctx, W, H) {
        ctx.fillStyle = '#d7ccc8'; ctx.fillRect(0, 0, W, H);
        const cw = W / 4;
        for (let i = 0; i < 4; i++) {
          const x = i * cw;
          ctx.fillStyle = cats[i].col; ctx.fillRect(x + 8, 48, cw - 16, 240);
          ctx.fillStyle = '#8d6e63'; for (let s = 0; s < 3; s++) ctx.fillRect(x + 8, 120 + s * 70, cw - 16, 8);
          ctx.fillStyle = '#4e342e'; ctx.font = 'bold 18px Arial'; ctx.textAlign = 'center'; ctx.fillText((i + 1) + '. ' + cats[i].name, x + cw / 2, 72);
          ctx.font = '22px "Segoe UI Emoji", Arial';
          g.placed[i].forEach((e, k) => ctx.fillText(e, x + 26 + (k % 6) * 25, 112 + Math.floor(k / 6) * 70));
        }
        // ящик с товаром
        ctx.fillStyle = '#a1887f'; ctx.fillRect(W / 2 - 90, 310, 180, 110);
        ctx.fillStyle = '#8d6e63'; ctx.fillRect(W / 2 - 90, 310, 180, 16);
        ctx.font = '64px "Segoe UI Emoji", Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(g.cur.e, W / 2, 372);
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#333'; ctx.font = 'bold 18px Arial'; ctx.textAlign = 'left'; ctx.fillText('Разложено: ' + g.ok + '/' + g.target + (g.err ? '   Ошибок: ' + g.err : ''), 14, H - 14);
        if (g.flash > 0) { ctx.fillStyle = g.flashOk ? 'rgba(76,175,80,0.25)' : 'rgba(244,67,54,0.35)'; ctx.fillRect(0, 34, W, H - 34); }
      };
      return g;
    }
  },

  /* ---------- Уборщица в офисе ---------- */
  office: {
    title: 'Уборщица в офисе',
    desc: 'Вечерняя уборка: убирайте пятна и мусор, пока их не заметил начальник.',
    howto: ['Кликайте по пятнам кофе, бумажкам и пыли,', 'пока они не исчезли. Цель: убрать 24 штуки.'],
    create: function (W, H) {
      const g = { time: 35, spots: [], cleaned: 0, target: 24, spawnT: 0.3, sparks: [] };
      const desks = [[60, 70], [270, 70], [480, 70], [60, 260], [270, 260], [480, 260]];
      g.update = function (dt) {
        g.spawnT -= dt;
        if (g.spawnT <= 0) {
          g.spawnT = Math.max(0.45, 1.0 - g.cleaned * 0.02);
          const kinds = ['coffee', 'paper', 'dust'];
          g.spots.push({ x: rand(40, W - 40), y: rand(60, H - 30), life: 2.8, kind: kinds[Math.floor(Math.random() * 3)], r: rand(0, 6) });
        }
        for (const s of g.spots) s.life -= dt;
        g.spots = g.spots.filter(s => s.life > 0);
        for (const p of g.sparks) p.t -= dt;
        g.sparks = g.sparks.filter(p => p.t > 0);
      };
      g.down = function (x, y) {
        for (let i = g.spots.length - 1; i >= 0; i--) {
          const s = g.spots[i];
          if (Math.hypot(s.x - x, s.y - y) < 30) { g.spots.splice(i, 1); g.cleaned++; g.sparks.push({ x: x, y: y, t: 0.4 }); Sfx.blip(); return; }
        }
      };
      g.score = function () { return g.cleaned / g.target; };
      g.finished = function () { return g.cleaned >= g.target; };
      g.draw = function (ctx, W, H) {
        ctx.fillStyle = '#9fb3c8'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(255,255,255,0.15)'; for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 34); ctx.lineTo(x, H); ctx.stroke(); }
        for (const d of desks) {
          ctx.fillStyle = '#795548'; ctx.fillRect(d[0], d[1], 170, 90);
          ctx.fillStyle = '#263238'; ctx.fillRect(d[0] + 55, d[1] + 10, 60, 40);
          ctx.fillStyle = '#4fc3f7'; ctx.fillRect(d[0] + 59, d[1] + 14, 52, 32);
          ctx.fillStyle = '#37474f'; ctx.beginPath(); ctx.arc(d[0] + 85, d[1] + 115, 16, 0, 7); ctx.fill();
        }
        for (const s of g.spots) {
          const a = Math.min(1, s.life / 0.6);
          ctx.globalAlpha = a;
          if (s.kind === 'coffee') { ctx.fillStyle = '#5d4037'; ctx.beginPath(); ctx.ellipse(s.x, s.y, 22, 15, s.r, 0, 7); ctx.fill(); ctx.fillStyle = '#795548'; ctx.beginPath(); ctx.arc(s.x + 6, s.y - 3, 6, 0, 7); ctx.fill(); }
          else if (s.kind === 'paper') { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.r); ctx.fillStyle = '#fff'; ctx.fillRect(-14, -18, 28, 36); ctx.fillStyle = '#90a4ae'; for (let i = 0; i < 4; i++) ctx.fillRect(-9, -11 + i * 7, 18, 2); ctx.restore(); }
          else { ctx.fillStyle = '#9e9e9e'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(s.x + Math.cos(i + s.r) * 10, s.y + Math.sin(i * 2 + s.r) * 8, 9, 0, 7); ctx.fill(); } }
          // кольцо таймера
          ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(s.x, s.y, 27, -1.57, -1.57 + 6.28 * s.life / 2.8); ctx.stroke();
          ctx.globalAlpha = 1;
        }
        for (const p of g.sparks) { ctx.fillStyle = 'rgba(255,255,180,' + p.t * 2 + ')'; ctx.font = '28px "Segoe UI Emoji", Arial'; ctx.textAlign = 'center'; ctx.fillText('✨', p.x, p.y - (0.4 - p.t) * 40); }
        ctx.fillStyle = '#1a237e'; ctx.font = 'bold 18px Arial'; ctx.textAlign = 'left'; ctx.fillText('Убрано: ' + g.cleaned + '/' + g.target, 14, H - 14);
      };
      return g;
    }
  },

  /* ---------- Помощница повара ---------- */
  cook: {
    title: 'Помощница повара',
    desc: 'Собирайте блюда по рецепту — продукты нужно класть строго по порядку.',
    howto: ['Смотрите на заказ сверху и кликайте продукты', 'в нужном порядке. Цель: 6 блюд.'],
    create: function (W, H) {
      const ING = [['🥔', 'Картошка'], ['🥕', 'Морковь'], ['🧅', 'Лук'], ['🍅', 'Помидор'], ['🥩', 'Мясо'], ['🧀', 'Сыр'], ['🥚', 'Яйца'], ['🍚', 'Рис'], ['🥒', 'Огурец'], ['🍄', 'Грибы']];
      const RECIPES = [
        ['Борщ', [4, 0, 1, 2, 3]], ['Омлет', [6, 5, 3]], ['Салат', [8, 3, 2]], ['Плов', [4, 7, 1, 2]],
        ['Жаркое', [4, 0, 9, 2]], ['Пицца', [3, 5, 9]], ['Пюре', [0, 6]], ['Рагу', [0, 1, 3, 2, 4]]
      ];
      const g = { time: 45, done: 0, target: 6, step: 0, err: 0, flash: 0, flashOk: true, ING: ING };
      g.next = function () { let r; do { r = RECIPES[Math.floor(Math.random() * RECIPES.length)]; } while (g.rec && r[0] === g.rec[0]); g.rec = r; g.step = 0; };
      g.next();
      const bw = 128, bh = 84, bx0 = (W - bw * 5 - 32) / 2, by0 = 232;
      g.btn = i => ({ x: bx0 + (i % 5) * (bw + 8), y: by0 + Math.floor(i / 5) * (bh + 10) });
      g.down = function (x, y) {
        for (let i = 0; i < ING.length; i++) {
          const b = g.btn(i);
          if (x > b.x && x < b.x + bw && y > b.y && y < b.y + bh) {
            if (g.rec[1][g.step] === i) {
              g.step++; Sfx.blip();
              if (g.step >= g.rec[1].length) { g.done++; g.flash = 0.4; g.flashOk = true; Sfx.coin(); g.next(); }
            } else { g.err++; g.flash = 0.3; g.flashOk = false; Sfx.bad(); }
            return;
          }
        }
      };
      g.update = function (dt) { if (g.flash > 0) g.flash -= dt; };
      g.score = function () { return Math.max(0, (g.done + g.step / g.rec[1].length * 0.8) / g.target - g.err * 0.03); };
      g.finished = function () { return g.done >= g.target; };
      g.draw = function (ctx, W, H) {
        ctx.fillStyle = '#ffe0b2'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#efebe9'; for (let y = 34; y < H; y += 30) for (let x = (y / 30 % 2) * 30; x < W; x += 60) ctx.fillRect(x, y, 30, 30);
        // заказ
        ctx.fillStyle = '#fff'; ctx.fillRect(60, 48, W - 120, 160); ctx.strokeStyle = '#8e2b2b'; ctx.lineWidth = 3; ctx.strokeRect(60, 48, W - 120, 160);
        ctx.fillStyle = '#8e2b2b'; ctx.font = 'bold 26px Arial'; ctx.textAlign = 'center'; ctx.fillText('Заказ: ' + g.rec[0], W / 2, 84);
        const seq = g.rec[1], sw = 90, sx = W / 2 - seq.length * sw / 2;
        seq.forEach((ii, k) => {
          const x = sx + k * sw + sw / 2;
          ctx.globalAlpha = k < g.step ? 0.3 : 1;
          ctx.font = '44px "Segoe UI Emoji", Arial'; ctx.fillText(ING[ii][0], x, 150);
          ctx.font = '13px Arial'; ctx.fillStyle = '#5d4037'; ctx.fillText(ING[ii][1], x, 178);
          ctx.fillStyle = '#8e2b2b';
          if (k < g.step) { ctx.globalAlpha = 1; ctx.font = 'bold 30px Arial'; ctx.fillStyle = '#2e7d32'; ctx.fillText('✓', x + 22, 130); ctx.fillStyle = '#8e2b2b'; }
          if (k === g.step) { ctx.strokeStyle = '#ff9800'; ctx.lineWidth = 3; ctx.strokeRect(x - 40, 102, 80, 86); }
          ctx.globalAlpha = 1;
        });
        // продукты
        for (let i = 0; i < ING.length; i++) {
          const b = g.btn(i);
          ctx.fillStyle = '#fff8e1'; ctx.fillRect(b.x, b.y, bw, bh); ctx.strokeStyle = '#bcaaa4'; ctx.lineWidth = 2; ctx.strokeRect(b.x, b.y, bw, bh);
          ctx.font = '36px "Segoe UI Emoji", Arial'; ctx.textAlign = 'center'; ctx.fillStyle = '#000'; ctx.fillText(ING[i][0], b.x + bw / 2, b.y + 46);
          ctx.font = '14px Arial'; ctx.fillStyle = '#5d4037'; ctx.fillText(ING[i][1], b.x + bw / 2, b.y + 72);
        }
        ctx.fillStyle = '#333'; ctx.font = 'bold 18px Arial'; ctx.textAlign = 'left'; ctx.fillText('Готово блюд: ' + g.done + '/' + g.target, 14, H - 10);
        if (g.flash > 0) { ctx.fillStyle = g.flashOk ? 'rgba(76,175,80,0.25)' : 'rgba(244,67,54,0.3)'; ctx.fillRect(0, 34, W, H - 34); }
      };
      return g;
    }
  }
};

/* Сетка «грязи»/«льда» для мини-игр */
function DirtGrid(x0, y0, w, h, cell, mask) {
  this.x0 = x0; this.y0 = y0; this.cell = cell;
  this.cols = Math.ceil(w / cell); this.rows = Math.ceil(h / cell);
  this.v = new Float32Array(this.cols * this.rows);
  this.mask = mask; this.init = 1;
}
DirtGrid.prototype.addBlob = function (cx, cy, r, amt, hard) {
  for (let j = 0; j < this.rows; j++) for (let i = 0; i < this.cols; i++) {
    const x = this.x0 + (i + 0.5) * this.cell, y = this.y0 + (j + 0.5) * this.cell;
    if (this.mask && !this.mask(x, y)) continue;
    const d = Math.hypot(x - cx, y - cy);
    if (d < r) {
      const v = hard ? amt : amt * Math.min(1, (1 - d / r) * 1.6) * (0.75 + Math.random() * 0.25);
      const k = j * this.cols + i; this.v[k] = Math.max(this.v[k], v);
    }
  }
};
DirtGrid.prototype.freeze = function () { let s = 0; for (const x of this.v) s += x; this.init = Math.max(0.0001, s); };
DirtGrid.prototype.scrub = function (cx, cy, r, amt) {
  if (amt <= 0) return;
  const i0 = Math.max(0, Math.floor((cx - r - this.x0) / this.cell)), i1 = Math.min(this.cols - 1, Math.floor((cx + r - this.x0) / this.cell));
  const j0 = Math.max(0, Math.floor((cy - r - this.y0) / this.cell)), j1 = Math.min(this.rows - 1, Math.floor((cy + r - this.y0) / this.cell));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const x = this.x0 + (i + 0.5) * this.cell, y = this.y0 + (j + 0.5) * this.cell;
    if (Math.hypot(x - cx, y - cy) < r) { const k = j * this.cols + i; this.v[k] = Math.max(0, this.v[k] - amt); }
  }
};
DirtGrid.prototype.score = function () { let s = 0; for (const x of this.v) s += x; return 1 - s / this.init; };
DirtGrid.prototype.draw = function (ctx, rgb, maxA) {
  const c = this.cell;
  for (let j = 0; j < this.rows; j++) for (let i = 0; i < this.cols; i++) {
    const v = this.v[j * this.cols + i];
    if (v < 0.03) continue;
    ctx.fillStyle = 'rgba(' + rgb + ',' + (v * (maxA || 0.85)).toFixed(3) + ')';
    ctx.fillRect(this.x0 + i * c - 1, this.y0 + j * c - 1, c + 2, c + 2);
  }
};

/* Простые звуки через WebAudio */
const Sfx = {
  ctx: null,
  ensure: function () { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } return this.ctx; },
  tone: function (f, dur, type, vol, slide) {
    const c = this.ensure(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.value = f;
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, c.currentTime + dur);
    g.gain.value = vol || 0.1; g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + dur);
  },
  noise: function (dur, vol) {
    const c = this.ensure(); if (!c) return;
    const b = c.createBuffer(1, c.sampleRate * dur, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
    const s = c.createBufferSource(), g = c.createGain(); g.gain.value = vol || 0.3;
    s.buffer = b; s.connect(g); g.connect(c.destination); s.start();
  },
  click: function () { this.tone(660, 0.08, 'triangle', 0.08); },
  blip: function () { this.tone(880 + Math.random() * 200, 0.06, 'sine', 0.05); },
  coin: function () { this.tone(988, 0.1, 'square', 0.05); setTimeout(() => this.tone(1319, 0.25, 'square', 0.05), 90); },
  bad: function () { this.tone(220, 0.25, 'sawtooth', 0.06, 110); },
  door: function () { this.noise(0.4, 0.5); this.tone(90, 0.3, 'sine', 0.3, 40); },
  build: function () { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, 0.25, 'triangle', 0.08), i * 110)); }
};
