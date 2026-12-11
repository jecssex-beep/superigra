'use strict';
/* ============================================================
   Сетка проходимости и поиск пути (A*)
   hazard(x,z) — опасные клетки (проезжая часть): путь старается их обходить
   и пересекает только по пешеходным переходам
   ============================================================ */

function NavGrid(minX, minZ, nx, nz, cell) {
  this.minX = minX; this.minZ = minZ; this.nx = nx; this.nz = nz; this.cell = cell || 1;
  this.grid = new Uint8Array(nx * nz);
  this.cost = new Float32Array(nx * nz).fill(1);
  this.haz = new Uint8Array(nx * nz);
  this.hazardFn = null;
}
NavGrid.prototype.build = function (rects) {
  const N = this.nx, M = this.nz, c = this.cell, g = this.grid;
  g.fill(0); this.cost.fill(1); this.haz.fill(0);
  for (const r of rects) {
    const x1 = Math.max(0, Math.floor((r[0] - this.minX) / c)), x2 = Math.min(N - 1, Math.ceil((r[2] - this.minX) / c) - 1);
    const z1 = Math.max(0, Math.floor((r[1] - this.minZ) / c)), z2 = Math.min(M - 1, Math.ceil((r[3] - this.minZ) / c) - 1);
    for (let z = z1; z <= z2; z++) for (let x = x1; x <= x2; x++) g[z * N + x] = 1;
  }
  for (let i = 0; i < N; i++) { g[i] = g[(M - 1) * N + i] = 1; }
  for (let j = 0; j < M; j++) { g[j * N] = g[j * N + N - 1] = 1; }
  if (this.hazardFn) {
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
      const x = this.minX + (i + 0.5) * c, z = this.minZ + (j + 0.5) * c;
      if (this.hazardFn(x, z)) { this.haz[j * N + i] = 1; this.cost[j * N + i] = 14; }
    }
  }
};
NavGrid.prototype.ci = function (x) { return Math.max(0, Math.min(this.nx - 1, Math.floor((x - this.minX) / this.cell))); };
NavGrid.prototype.cj = function (z) { return Math.max(0, Math.min(this.nz - 1, Math.floor((z - this.minZ) / this.cell))); };
NavGrid.prototype.blocked = function (i, j) { return i < 0 || j < 0 || i >= this.nx || j >= this.nz || this.grid[j * this.nx + i] === 1; };
NavGrid.prototype.walkable = function (x, z) { return !this.blocked(this.ci(x), this.cj(z)); };
NavGrid.prototype.hazard = function (x, z) { return this.haz[this.cj(z) * this.nx + this.ci(x)] === 1; };
NavGrid.prototype.nearestFree = function (i, j) {
  if (!this.blocked(i, j)) return [i, j];
  // сначала ищем свободную клетку не на проезжей части
  for (let r = 1; r < 8; r++)
    for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      if (Math.abs(di) !== r && Math.abs(dj) !== r) continue;
      if (!this.blocked(i + di, j + dj) && !this.haz[(j + dj) * this.nx + i + di]) return [i + di, j + dj];
    }
  for (let r = 1; r < 30; r++)
    for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      if (Math.abs(di) !== r && Math.abs(dj) !== r) continue;
      if (!this.blocked(i + di, j + dj)) return [i + di, j + dj];
    }
  return [i, j];
};
NavGrid.prototype.lineFree = function (x1, z1, x2, z2) {
  const d = Math.hypot(x2 - x1, z2 - z1), steps = Math.max(1, Math.ceil(d / (this.cell * 0.3)));
  const allowHaz = this.hazard(x1, z1) || this.hazard(x2, z2);
  const m = 0.3;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps, x = x1 + (x2 - x1) * t, z = z1 + (z2 - z1) * t;
    if (!this.walkable(x, z) || !this.walkable(x + m, z) || !this.walkable(x - m, z) || !this.walkable(x, z + m) || !this.walkable(x, z - m)) return false;
    if (!allowHaz && this.hazard(x, z)) return false;
  }
  return true;
};
NavGrid.prototype.findPath = function (sx, sz, tx, tz) {
  const N = this.nx, c = this.cell;
  const s = this.nearestFree(this.ci(sx), this.cj(sz));
  const t = this.nearestFree(this.ci(tx), this.cj(tz));
  const tb = this.blocked(this.ci(tx), this.cj(tz));
  const goalX = tb ? this.minX + (t[0] + 0.5) * c : tx, goalZ = tb ? this.minZ + (t[1] + 0.5) * c : tz;
  if (this.lineFree(sx, sz, goalX, goalZ)) return [{ x: goalX, z: goalZ }];
  const start = s[1] * N + s[0], goal = t[1] * N + t[0];
  const size = N * this.nz;
  const gS = new Float32Array(size).fill(1e9), came = new Int32Array(size).fill(-1), closed = new Uint8Array(size);
  const heap = [];
  const push = (f, i) => { heap.push([f, i]); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; const tmp = heap[p]; heap[p] = heap[k]; heap[k] = tmp; k = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = k * 2 + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; const tmp = heap[m]; heap[m] = heap[k]; heap[k] = tmp; k = m; } } return top; };
  const h = i => { const x = i % N, z = (i / N) | 0; const dx = Math.abs(x - t[0]), dz = Math.abs(z - t[1]); return Math.max(dx, dz) + 0.414 * Math.min(dx, dz); };
  gS[start] = 0; push(h(start), start);
  const dirs = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  let found = false, iter = 0;
  while (heap.length && iter < 60000) {
    iter++;
    const cur = pop()[1];
    if (cur === goal) { found = true; break; }
    if (closed[cur]) continue; closed[cur] = 1;
    const cx = cur % N, cz = (cur / N) | 0;
    for (const d of dirs) {
      const nx = cx + d[0], nz = cz + d[1];
      if (this.blocked(nx, nz)) continue;
      if (d[0] && d[1] && (this.blocked(cx + d[0], cz) || this.blocked(cx, cz + d[1]))) continue;
      const ni = nz * N + nx;
      // переход дороги — только прямо поперёк (без диагоналей по проезжей части)
      if (d[0] && d[1] && (this.haz[ni] || this.haz[cur])) continue;
      const ng = gS[cur] + d[2] * this.cost[ni];
      if (ng < gS[ni]) { gS[ni] = ng; came[ni] = cur; push(ng + h(ni), ni); }
    }
  }
  if (!found) return [{ x: goalX, z: goalZ }];
  const cells = [];
  for (let k = goal; k !== -1 && k !== start; k = came[k]) cells.push(k);
  cells.reverse();
  const pts = cells.map(k => ({ x: this.minX + ((k % N) + 0.5) * c, z: this.minZ + (((k / N) | 0) + 0.5) * c }));
  if (!pts.length) return [{ x: goalX, z: goalZ }];
  pts[pts.length - 1] = { x: goalX, z: goalZ };
  const out = []; let ax = sx, az = sz, i = 0;
  while (i < pts.length) {
    let j = pts.length - 1;
    while (j > i && !this.lineFree(ax, az, pts[j].x, pts[j].z)) j--;
    out.push(pts[j]); ax = pts[j].x; az = pts[j].z; i = j + 1;
  }
  return out;
};
