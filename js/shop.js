'use strict';
/* ============================================================
   Универмаг изнутри: продукты, мебель и транспорт в 3D
   ============================================================ */

const Shop = {
  scene: null, items: [], hits: [], built: false,
  spawn: { x: 0, z: 7.2 }, exitPt: { x: 0, z: 8.2 }, counterPt: { x: -9, z: 6.6 },

  build: function () {
    if (this.built) return;
    this.built = true;
    const s = this.scene = new THREE.Scene();
    s.background = new THREE.Color(0x2a2622);
    s.fog = new THREE.Fog(0x2a2622, 40, 80);
    s.add(new THREE.HemisphereLight(0xfff6e8, 0x5a4a3a, 0.42));
    const dl = new THREE.DirectionalLight(0xfff4e0, 0.42); dl.position.set(6, 14, 10); dl.castShadow = true;
    dl.shadow.mapSize.set(1024, 1024); const c = dl.shadow.camera; c.left = -16; c.right = 16; c.top = 14; c.bottom = -14; dl.shadow.bias = -0.0008;
    s.add(dl);
    for (const p of [[-9, -3], [0, -3], [9, -3], [0, 5]]) { const l = new THREE.PointLight(0xffe7c4, 0.3, 16, 1.6); l.position.set(p[0], 3.6, p[1]); s.add(l); }
    const st = new THREE.Group(); s.add(st); this.static = st;
    const rects = this.rects = [];
    const R = (x1, z1, x2, z2) => rects.push([x1, z1, x2, z2]);

    // пол, стены
    const floor = new THREE.Mesh(new THREE.BoxGeometry(27, 0.1, 19), tileMaterial('#c9bca6', '#b3a58e', 9, 6));
    floor.position.set(0, -0.05, 0); floor.receiveShadow = true; st.add(floor);
    const wall = mat('#d9c9ae');
    st.add(box(27, 4.4, 0.3, wall, 0, 2.2, -9.6));
    st.add(box(0.3, 4.4, 19, wall, -13.6, 2.2, 0));
    st.add(box(0.3, 4.4, 19, wall, 13.6, 2.2, 0));
    st.add(box(12, 1.0, 0.3, wall, -7.5, 0.5, 9.6)); st.add(box(12, 1.0, 0.3, wall, 7.5, 0.5, 9.6));
    st.add(box(27, 0.3, 0.35, '#2e7d32', 0, 4.35, -9.45));
    // окна-витрины на передней стене (низкие)
    const exit = makeSign('🚪 ВЫХОД', 2.4, 0.6, '#2e7d32', '#ffffff'); exit.position.set(0, 2.6, 9.5); exit.rotation.y = Math.PI; st.add(exit);
    const exitF = exit.clone(); exitF.rotation.y = 0; exitF.position.z = 9.3; st.add(exitF);
    st.add(box(3, 0.03, 1.4, '#3e7d3e', 0, 0.02, 8.5));
    st.add(box(0.15, 3, 0.15, '#9e9e9e', -1.6, 1.5, 9.6)); st.add(box(0.15, 3, 0.15, '#9e9e9e', 1.6, 1.5, 9.6));
    R(-13.5, -9.5, 13.5, -9.0); R(-13.5, -9.5, -13.0, 9.5); R(13.0, -9.5, 13.5, 9.5);
    R(-13.5, 9.0, -1.4, 9.5); R(1.4, 9.0, 13.5, 9.5);

    const hang = (text, x, z, bg) => { const sg = makeSign(text, 4, 0.8, bg, '#ffffff'); sg.position.set(x, 3.7, z); st.add(sg); st.add(box(0.03, 0.6, 0.03, '#555', x - 1.5, 4.1, z)); st.add(box(0.03, 0.6, 0.03, '#555', x + 1.5, 4.1, z)); };
    hang('ПРОДУКТЫ', -9.5, -2.8, '#2e7d32');
    hang('МЕБЕЛЬ', -1.2, -2.8, '#6d4c41');
    hang('ТРАНСПОРТ', 9.5, -2.8, '#1565c0');

    // ---------- Продукты ----------
    const shelf = (x, z, w) => {
      const g = new THREE.Group();
      g.add(box(w, 1.9, 0.12, '#8d6e63', 0, 0.95, -0.4));
      for (const y of [0.1, 0.7, 1.3]) g.add(box(w, 0.06, 0.85, '#bcaaa4', 0, y, 0));
      g.add(box(0.08, 1.9, 0.9, '#8d6e63', -w / 2, 0.95, 0)); g.add(box(0.08, 1.9, 0.9, '#8d6e63', w / 2, 0.95, 0));
      g.position.set(x, 0, z); st.add(g);
      R(x - w / 2 - 0.1, z - 0.5, x + w / 2 + 0.1, z + 0.5);
    };
    shelf(-10, -5, 5.2); shelf(-10, -1, 5.2);
    // холодильник
    const fr = new THREE.Group();
    fr.add(box(5.2, 2.3, 1.0, '#eceff1', 0, 1.15, 0));
    const glass = mesh(new THREE.BoxGeometry(4.9, 1.8, 0.05), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.35, roughness: 0.05 }), 0, 1.25, 0.52); glass.castShadow = false; fr.add(glass);
    for (const y of [0.55, 1.15, 1.75]) fr.add(box(4.9, 0.04, 0.8, '#b0bec5', 0, y - 0.05, 0.05));
    fr.add(box(5.2, 0.25, 1.02, '#4fc3f7', 0, 2.2, 0));
    fr.position.set(-10, 0, -8.3); st.add(fr);
    R(-12.7, -9, -7.3, -7.7);

    const put = (fn, x0, z0, nx, ny, dx, ys) => { for (let i = 0; i < nx; i++) for (const y of ys) { const o = fn(); o.position.set(x0 + i * dx, y, z0); st.add(o); } };
    const loaf = () => { const g = new THREE.Group(); const b = box(0.42, 0.2, 0.26, '#c68a4a', 0, 0.1, 0); g.add(b); const t = cyl(0.13, 0.13, 0.42, '#b0733a', 8, 0, 0.2, 0); t.rotation.z = Math.PI / 2; t.scale.set(1, 1, 0.9); g.add(t); return g; };
    const carton = () => { const g = new THREE.Group(); g.add(box(0.18, 0.3, 0.18, '#ffffff', 0, 0.15, 0)); g.add(box(0.18, 0.07, 0.18, '#1e88e5', 0, 0.32, 0)); return g; };
    const pack = () => box(0.24, 0.34, 0.1, '#f4b400', 0, 0.17, 0);
    const meal = () => { const g = new THREE.Group(); g.add(box(0.36, 0.12, 0.28, '#ffffff', 0, 0.06, 0)); g.add(box(0.34, 0.03, 0.26, '#e53935', 0, 0.13, 0)); return g; };
    const crate = () => { const g = new THREE.Group(); g.add(box(0.7, 0.22, 0.5, '#a1887f', 0, 0.11, 0)); for (let i = 0; i < 6; i++) g.add(sph(0.1, ['#e53935', '#fdd835', '#fb8c00'][i % 3], -0.22 + (i % 3) * 0.22, 0.27, i < 3 ? -0.1 : 0.1, 8, 6)); return g; };
    const jar = () => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.32, 10), new THREE.MeshStandardMaterial({ color: 0xe1f5fe, transparent: true, opacity: 0.5 }), 0, 0.16, 0)); for (let i = 0; i < 5; i++) g.add(sph(0.05, ['#e91e63', '#8bc34a', '#ffeb3b', '#03a9f4', '#ff5722'][i], rnd(-0.06, 0.06), 0.06 + i * 0.05, rnd(-0.06, 0.06), 6, 4)); return g; };
    put(loaf, -12.0, -4.9, 4, 1, 0.5, [0.13, 0.73, 1.33]);
    put(pack, -9.4, -4.9, 6, 1, 0.33, [0.13, 0.73, 1.33]);
    put(carton, -12.2, -8.15, 8, 1, 0.26, [0.52, 1.12, 1.72]);
    put(meal, -9.6, -8.15, 6, 1, 0.42, [0.52, 1.12, 1.72]);
    put(crate, -11.8, -0.9, 3, 1, 0.8, [0.13, 0.73, 1.33]);
    put(jar, -9.3, -0.9, 6, 1, 0.38, [0.13, 0.73, 1.33]);
    this.add('food', 'bread', -11.3, -5, -11.3, -3.8, 2.3);
    this.add('food', 'porridge', -8.6, -5, -8.6, -3.8, 2.3);
    this.add('food', 'milk', -11.3, -8.3, -11.3, -6.9, 2.6);
    this.add('food', 'lunch', -8.6, -8.3, -8.6, -6.9, 2.6);
    this.add('food', 'fruit', -11.3, -1, -11.3, 0.2, 2.3);
    this.add('food', 'candy', -8.6, -1, -8.6, 0.2, 2.3);

    // ---------- Мебель ----------
    const fslots = [['bedding', -4.6, -6.6], ['toys', -1.2, -6.6], ['bed', 2.2, -6.6], ['crib', -4.6, -2.6], ['table', -1.2, -2.6], ['stove', 2.2, -2.6], ['rug', -4.6, 1.4], ['wardrobe', -1.2, 1.4], ['tv', 2.2, 1.4]];
    for (const f of fslots) {
      st.add(box(2.4, 0.14, 2.4, '#d7ccc8', f[1], 0.07, f[2]));
      const m = buildFurniture(f[0]);
      m.position.set(f[1], 0.14, f[2]); if (f[0] === 'bed') m.scale.setScalar(0.85);
      st.add(m);
      R(f[1] - 1.25, f[2] - 1.25, f[1] + 1.25, f[2] + 1.25);
      this.add('furniture', f[0], f[1], f[2], f[1], f[2] + 1.75, f[0] === 'wardrobe' ? 2.7 : 1.9);
    }

    // ---------- Транспорт ----------
    const vslots = [['scooter', 7, -7.2, 0], ['bike', 9.3, -7.2, 0], ['moped', 11.8, -7.2, 0], ['oldcar', 9.6, -3.2, Math.PI / 2], ['newcar', 9.6, 1.4, Math.PI / 2]];
    for (const v of vslots) {
      const big = v[0] === 'oldcar' || v[0] === 'newcar';
      st.add(box(big ? 5 : 2, 0.1, big ? 2.6 : 2.2, '#cfd8dc', v[1], 0.05, v[2]));
      const m = makeVehicle(v[0]); m.position.set(v[1], 0.1, v[2]); m.rotation.y = v[3]; st.add(m);
      if (big) R(v[1] - 2.5, v[2] - 1.3, v[1] + 2.5, v[2] + 1.3); else R(v[1] - 0.8, v[2] - 1.0, v[1] + 0.8, v[2] + 1.0);
      this.add('vehicle', v[0], v[1], v[2], v[1], v[2] + (big ? 2.0 : 1.7), big ? 2.4 : 1.8);
    }

    // ---------- Касса ----------
    const ct = new THREE.Group();
    ct.add(box(4, 1.05, 1.0, '#6d4c41', 0, 0.52, 0));
    ct.add(box(4.1, 0.08, 1.1, '#a1887f', 0, 1.08, 0));
    ct.add(box(0.5, 0.35, 0.4, '#37474f', -1, 1.3, 0)); ct.add(box(0.45, 0.25, 0.05, '#4fc3f7', -1, 1.45, 0.18));
    ct.position.set(-9, 0, 5.2); st.add(ct);
    R(-11.1, 4.6, -6.9, 5.8);
    const cashier = makePerson({ skin: '#f1c7a5', hair: '#8b3a1a', hairStyle: 'bun', shirt: '#2e7d32', pants: '#263238', shoes: '#222' });
    cashier.position.set(-9.5, 0, 4.1); s.add(cashier); this.cashier = cashier;
    this.add('counter', 'counter', -9, 5.2, -9, 6.6, 2.4);
    const cs = makeSign('КАССА · РАБОТА', 3, 0.5, '#2e7d32', '#ffffff'); cs.position.set(-9, 2.5, 5.3); st.add(cs);
    st.add(box(0.03, 1.2, 0.03, '#555', -10.2, 3.1, 5.3)); st.add(box(0.03, 1.2, 0.03, '#555', -7.8, 3.1, 5.3));
    // ---------- Безопасность ----------
    // подиум, как у мебели
    st.add(box(3.8, 0.12, 2.0, '#cfd8dc', -3.5, 0.06, 5.5));
    const gt = new THREE.Group();
    // тумба-витрина: тёмный корпус, светлая окантовка, стеклянная передняя панель с полками
    gt.add(box(3, 0.9, 1, '#37474f', 0, 0.45, 0));
    gt.add(box(3.1, 0.06, 1.1, '#cfd8dc', 0, 0.93, 0));
    gt.add(box(3.1, 0.08, 1.1, '#263238', 0, 0.04, 0));
    const gglass = mesh(new THREE.BoxGeometry(2.7, 0.6, 0.04), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.4, roughness: 0.05 }), 0, 0.5, 0.51); gglass.castShadow = false; gt.add(gglass);
    gt.add(box(2.7, 0.03, 0.8, '#90a4ae', 0, 0.42, 0.05));
    for (let i = 0; i < 3; i++) { gt.add(box(0.34, 0.16, 0.22, ['#ef6c00', '#455a64', '#c62828'][i], -1 + i, 0.55, 0.2)); gt.add(box(0.3, 0.12, 0.2, ['#fdd835', '#90a4ae', '#e53935'][i], -1 + i, 0.2, 0.2)); }
    // задняя стенка с перфорацией и товаром на крючках
    gt.add(box(3.1, 1.5, 0.08, '#eceff1', 0, 1.7, -0.5));
    gt.add(box(3.1, 0.1, 0.1, '#455a64', 0, 2.45, -0.48));
    for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) gt.add(box(0.035, 0.035, 0.02, '#b0bec5', -1.3 + c * 0.33, 1.15 + r * 0.32, -0.45));
    for (let i = 0; i < 3; i++) {
      const hx = -1 + i;
      gt.add(box(0.03, 0.03, 0.2, '#757575', hx - 0.2, 1.95, -0.36)); gt.add(box(0.03, 0.03, 0.2, '#757575', hx + 0.2, 1.95, -0.36));
      gt.add(box(0.26, 0.36, 0.05, ['#fff59d', '#ffcdd2', '#cfd8dc'][i], hx - 0.2, 1.72, -0.28));
      gt.add(box(0.26, 0.36, 0.05, ['#fff59d', '#ffcdd2', '#cfd8dc'][i], hx + 0.2, 1.72, -0.28));
    }
    // ценники на краю прилавка
    for (let i = 0; i < 3; i++) gt.add(box(0.36, 0.14, 0.02, '#fffde7', -1 + i, 0.86, 0.56));
    const fl = new THREE.Group(); const fb = cyl(0.07, 0.09, 0.4, '#fdd835', 8, 0, 0, 0); fb.rotation.z = Math.PI / 2; fl.add(fb); const fh = cyl(0.12, 0.09, 0.1, '#424242', 8, 0.24, 0, 0); fh.rotation.z = Math.PI / 2; fl.add(fh); fl.position.set(-1, 1.05, 0); gt.add(fl);
    gt.add(cyl(0.08, 0.08, 0.36, '#c62828', 8, 0, 1.13, 0)); gt.add(cyl(0.04, 0.05, 0.08, '#222', 6, 0, 1.35, 0));
    gt.add(box(0.26, 0.24, 0.12, '#b0bec5', 1, 1.07, 0)); const sh = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 6, 12, Math.PI), mat('#9e9e9e')); sh.position.set(1, 1.19, 0); gt.add(sh);
    gt.position.set(-3.5, 0, 5.4); st.add(gt);
    R(-5.1, 4.8, -1.9, 6.0);
    // подвесная вывеска, как над другими отделами (видна с обеих сторон)
    const gs = makeSign('БЕЗОПАСНОСТЬ', 3, 0.5, '#455a64', '#ffffff'); gs.position.set(-3.5, 2.75, 5.0); st.add(gs);
    const gsB = gs.clone(); gsB.rotation.y = Math.PI; gsB.position.z = 4.98; st.add(gsB);
    st.add(box(0.03, 1.5, 0.03, '#555', -4.7, 3.7, 5.0)); st.add(box(0.03, 1.5, 0.03, '#555', -2.3, 3.7, 5.0));
    this.add('gear', 'flashlight', -4.5, 5.4, -4.5, 6.6, 1.7);
    this.add('gear', 'spray', -3.5, 5.4, -3.5, 6.6, 2.5);
    this.add('gear', 'lock', -2.5, 5.4, -2.5, 6.6, 3.3);
    // тележки, цветы
    for (let i = 0; i < 3; i++) {
      // тележка: решётчатая корзина, ручка, колёсики (стоят «паровозиком»)
      const cart = new THREE.Group(), wire = '#b0bec5';
      cart.add(box(0.62, 0.03, 0.85, wire, 0, 0.46, 0));
      for (const sx of [-0.31, 0.31]) { cart.add(box(0.03, 0.4, 0.85, wire, sx, 0.66, 0)); for (let k = 0; k < 4; k++) cart.add(box(0.035, 0.035, 0.85, '#90a4ae', sx, 0.5 + k * 0.12, 0)); }
      cart.add(box(0.62, 0.4, 0.03, wire, 0, 0.66, 0.42)); cart.add(box(0.62, 0.4, 0.03, wire, 0, 0.66, -0.42));
      cart.add(box(0.66, 0.05, 0.05, '#2e7d32', 0, 0.88, 0.5)); cart.add(box(0.66, 0.06, 0.06, '#c62828', 0, 1.0, 0.56));
      cart.add(box(0.04, 0.45, 0.04, '#9e9e9e', -0.28, 0.23, 0.36)); cart.add(box(0.04, 0.45, 0.04, '#9e9e9e', 0.28, 0.23, 0.36));
      cart.add(box(0.04, 0.45, 0.04, '#9e9e9e', -0.28, 0.23, -0.36)); cart.add(box(0.04, 0.45, 0.04, '#9e9e9e', 0.28, 0.23, -0.36));
      for (const w of [[-0.28, 0.36], [0.28, 0.36], [-0.28, -0.36], [0.28, -0.36]]) { const wh = cyl(0.06, 0.06, 0.04, '#212121', 10, w[0], 0.06, w[1]); wh.rotation.z = Math.PI / 2; cart.add(wh); }
      cart.position.set(3.95 + i * 0.35, 0, 7.2); cart.rotation.y = -Math.PI / 2; st.add(cart);
    }
    R(3.5, 6.6, 5, 7.8);
    for (const p of [[-12.6, 8.4], [12.6, 8.4], [12.6, -8.6]]) { st.add(cyl(0.3, 0.25, 0.5, '#8d6e63', 8, p[0], 0.25, p[1])); st.add(ico(0.5, '#43a047', p[0], 0.9, p[1], 1)); R(p[0] - 0.4, p[1] - 0.4, p[0] + 0.4, p[1] + 0.4); }

    mergeStatic(st);
    this.nav = new NavGrid(-13.5, -9.5, 54, 38, 0.5);
    this.nav.build(rects);
  },

  add: function (kind, id, x, z, sx, sz, ly) {
    const idx = this.items.length;
    const big = kind === 'vehicle' && (id === 'oldcar' || id === 'newcar');
    const w = kind === 'furniture' ? 2.4 : big ? 4.6 : kind === 'vehicle' ? 1.4 : kind === 'counter' ? 4 : kind === 'gear' ? 0.95 : 2.5;
    const d = kind === 'furniture' ? 2.4 : big ? 2.2 : kind === 'vehicle' ? 1.8 : 1.0;
    const h = new THREE.Mesh(new THREE.BoxGeometry(w, 2.2, d), new THREE.MeshBasicMaterial({ visible: false }));
    h.position.set(x, 1.1, z); h.userData.shopIdx = idx; this.scene.add(h); this.hits.push(h);
    this.items.push({ kind: kind, id: id, x: x, z: z, stand: { x: sx, z: sz }, labelY: ly });
  },

  pick: function (raycaster) {
    const hit = raycaster.intersectObjects(this.hits, false)[0];
    return hit ? this.items[hit.object.userData.shopIdx] : null;
  }
};
