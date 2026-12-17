// ---------- 建築空間：同一塊石材基座、同一套清水混凝土／木材／玻璃、同樣日照與人偶，只換空間形式（PT：不要白模） ----------
const arCUT = C(0xd0c7b6);
function arTint(g, cut) {
  const n = g.attributes.normal, P = g.attributes.position, col = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i++) { const c = cut !== false && cut !== undefined && n.getZ(i) > 0.98 && Math.abs(P.getZ(i) - cut) < 1e-3 ? arCUT : { r: 1, g: 1, b: 1 }; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
}
const arConcT = () => memo('ar_concT', () => canvasTex(512, 512, (g, w) => {
  const r = rng(7); g.fillStyle = '#b3ada3'; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 2600; i++) { const x = r() * w, y = r() * w, s = 2 + r() * 22; g.fillStyle = `rgba(${r() < 0.5 ? '90,86,80' : '214,209,200'},${0.025 + r() * 0.05})`; g.beginPath(); g.ellipse(x, y, s, s * (0.4 + r() * 0.6), r() * 3, 0, TAU); g.fill(); }
  for (let b = 0; b < 8; b++) { const y = b * w / 8; g.fillStyle = `rgba(${b % 2 ? '120,114,106' : '196,190,180'},.10)`; g.fillRect(0, y, w, w / 8); g.fillStyle = 'rgba(70,66,60,.55)'; g.fillRect(0, y, w, 1.5); }   // 200 mm formwork boards
  g.fillStyle = 'rgba(60,56,52,.7)'; g.fillRect(w / 2 - 1, 0, 2, w);                                                                                  // panel joint
  for (const x of [w / 4, w * 3 / 4]) for (const y of [w / 4, w * 3 / 4]) { g.fillStyle = 'rgba(55,52,48,.85)'; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); g.fillStyle = 'rgba(90,84,78,.18)'; g.fillRect(x - 3, y + 6, 6, 40 + r() * 50); } // tie holes + streaks
}, { repeat: true }));
const arStoneT = () => memo('ar_stoneT', () => canvasTex(512, 512, (g, w) => {
  const r = rng(11);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 200 + r() * 22; g.fillStyle = `rgb(${v},${v - 8},${v - 22})`; g.fillRect(i * w / 4, j * w / 4, w / 4, w / 4);
    for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(150,135,110,${0.06 + r() * 0.08})`; g.lineWidth = 1 + r() * 2; const y = j * w / 4 + r() * w / 4; g.beginPath(); g.moveTo(i * w / 4, y); g.lineTo((i + 1) * w / 4, y + (r() - 0.5) * 10); g.stroke(); } }
  g.fillStyle = 'rgba(120,112,100,.9)'; for (let i = 0; i <= 4; i++) { g.fillRect(i * w / 4 - 1, 0, 2, w); g.fillRect(0, i * w / 4 - 1, w, 2); }
}, { repeat: true }));
// box-projected UVs (1 texture tile = 1.6 m) so concrete boards / pavers keep real scale on every surface
function arUV(geo, s = 1 / 1.6) {
  const P = geo.attributes.position, N = geo.attributes.normal, uv = new Float32Array(P.count * 2);
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), ax = Math.abs(N.getX(i)), ay = Math.abs(N.getY(i)), az = Math.abs(N.getZ(i));
    const [u, v] = ay >= ax && ay >= az ? [x, z] : ax >= az ? [z, y] : [x, y]; uv[i * 2] = u * s; uv[i * 2 + 1] = v * s; }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo;
}
const arM = {
  get w() { return memo('ar_w', () => std(0xffffff, 0.88, 0, { vertexColors: true, map: arConcT() })); },
  get wood() { return memo('ar_wood', () => std(0xffffff, 0.85, 0, { vertexColors: true, map: canvasTex(256, 256, (g, w) => { g.fillStyle = '#e2c79b'; g.fillRect(0, 0, w, w); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? 'rgba(150,105,55,.10)' : 'rgba(255,240,210,.12)'; g.fillRect(0, i * w / 12, w, w / 12); g.fillStyle = 'rgba(110,75,35,.35)'; g.fillRect(0, i * w / 12, w, 1.5); } }) })); },
  get glass() { return memo('ar_glass', () => std(0xbfd3da, 0.15, 0, { transparent: true, opacity: 0.3, depthWrite: false })); },
  get paper() { return memo('ar_paper', () => std(0xfff8ea, 0.95, 0, { side: THREE.DoubleSide })); },
  get water() { return memo('ar_water', () => std(0xcfdadc, 0.2, 0.1)); },
  get stone() { return memo('ar_stone', () => std(0xffffff, 0.8, 0, { vertexColors: true, map: arStoneT() })); },
  get bark() { return memo('ar_bark', () => std(0x4a3a2c, 0.95)); },
  get leaf() { return memo('ar_leaf', () => std(0x56703c, 0.9)); },
};
function arBx(x0, x1, y0, y1, z0, z1, { m = arM.w, cut = false, cast = true } = {}) {
  const g = arTint(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), cut ? z1 : false);
  return mesh(g, m, { cast });
}
// extrude a 2D profile; axis 'z': pts=(x,y) along z a0..a1; axis 'x': pts=(z,y) along x a0..a1
function arExt(pts, a0, a1, axis = 'z', { holes = [], cut = false, m = arM.w } = {}) {
  const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1])));
  for (const h of holes) s.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(p[0], p[1]))));
  const g = new THREE.ExtrudeGeometry(s, { depth: a1 - a0, bevelEnabled: false, curveSegments: 1 });
  if (axis === 'z') g.translate(0, 0, a0); else { g.rotateY(-Math.PI / 2); g.translate(a1, 0, 0); }
  return mesh(arTint(g, cut ? (axis === 'z' ? a1 : Math.max(...pts.map((p) => p[0]))) : false), m);
}
const arRect = (u0, u1, y0, y1) => [[u0, y0], [u1, y0], [u1, y1], [u0, y1]];
// wall in the (u,y) plane with rectangular holes [[u0,u1,y0,y1]...]
const arWall = (axis, u0, u1, y0, y1, a0, a1, holes = [], o = {}) => arExt(arRect(u0, u1, y0, y1), a0, a1, axis, { ...o, holes: holes.map((h) => arRect(...h)) });
function arCol(x, z, y0, y1, r = 0.14, m = arM.w) { return mesh(new THREE.CylinderGeometry(r, r, y1 - y0, 20), m, { pos: [x, (y0 + y1) / 2, z] }); }
function arTree(x, z, s = 1, y0 = 0) {
  const g = new THREE.Group();
  g.add(mesh(memo('ar_tt', () => new THREE.CylinderGeometry(0.06, 0.1, 1.6, 10)), arM.bark, { pos: [0, 0.8, 0] }));
  for (const [dx, dy, dz, r] of [[0, 2.0, 0, 0.8], [0.45, 1.75, 0.2, 0.5], [-0.4, 1.85, -0.25, 0.55], [0.1, 2.45, -0.1, 0.5]])
    g.add(mesh(memo('ar_tc' + r + dx, () => in_lumpy(new THREE.IcosahedronGeometry(r, 4), r * 0.35, 3.2, dx * 10)), arM.leaf, { pos: [dx, dy, dz] }));
  g.position.set(x, y0, z); g.scale.setScalar(s); return g;
}
function arFigure() {
  const g = new THREE.Group(), m = std(0x3b4250, 0.85);
  const cap = (r, l, x, y, z, rx = 0, rz = 0) => g.add(mesh(new THREE.CapsuleGeometry(r, l, 6, 14), m, { pos: [x, y, z], rot: [rx, 0, rz] }));
  cap(0.075, 0.70, -0.09, 0.45, 0); cap(0.075, 0.70, 0.09, 0.45, 0);            // legs
  cap(0.17, 0.30, 0, 1.12, 0);                                                  // torso
  cap(0.045, 0.62, -0.24, 1.15, 0, 0, 0.09); cap(0.045, 0.62, 0.24, 1.15, 0, 0, -0.09); // arms
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.1, 12), m, { pos: [0, 1.52, 0] }));
  g.add(mesh(new THREE.SphereGeometry(0.105, 20, 14), m, { pos: [0, 1.6, 0], scale: [0.9, 1.1, 1] }));
  return g;
}
function arStage(build, o = {}) {
  const scene = new THREE.Scene(); scene.background = C(0xa9c1d8);
  scene.environment = flatEnv(0x9fb9d6, 0xb4b3a6, 0x6f7a55, 'ar2'); scene.environmentIntensity = 0.35;
  const ground = mesh(new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), std(0xffffff, 1, 0, { map: memo('ar_grass', () => { const t = canvasTex(256, 256, (g, w) => { const r = rng(3); g.fillStyle = '#76805a'; g.fillRect(0, 0, w, w); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '92,102,66' : '134,136,100'},.35)`; g.fillRect(r() * w, r() * w, 1 + r() * 2, 2 + r() * 4); } }, { repeat: true }); t.repeat.set(60, 60); return t; }) }), { cast: false });
  scene.add(ground);
  scene.add(mesh(arUV(new THREE.BoxGeometry(12, 0.5, 12).translate(0, -0.25, 0), 1 / 2.4), std(0xffffff, 0.8, 0, { map: arStoneT() })));
  scene.add(arTree(-5.1, -5.0, 0.9), arTree(5.1, -5.2, 0.8));
  if (!o.noTree3) scene.add(arTree(-5.2, 4.6, 0.7));
  const fig = arFigure(); fig.position.set(4.2, 0, 4.9); scene.add(fig);
  const grp = new THREE.Group(); build(grp, scene); scene.add(grp);
  grp.traverse((o) => { if (o.isMesh && o.material.vertexColors && !o.geometry.attributes.color) o.geometry = arTint(o.geometry.clone(), false); });
  grp.traverse((o) => { if (o.isMesh && o.material.map && o.geometry.attributes.normal && !o.geometry.userData.arUV) { if (o.geometry.userData.memo) o.geometry = o.geometry.clone(); arUV(o.geometry); o.geometry.userData.arUV = 1; } });
  addAll(scene, dir(0xfff1dc, 3.4, [-11, 7.6, 9.5], { target: [0, 1, 0], shadow: true, radius: 3, size: 11, mapSize: 4096, bias: -0.0003 }), new THREE.HemisphereLight(0xcfe0f2, 0xd9cbb5, 0.95));
  const camera = cam(28, [6.6, 17.2, 25.4], [0, 2.4, 0]);
  return { scene, camera, target: V3(0, 2, 0) };
}
function arRail(x0, z0, x1, z1, y, h = 1.0) { const L = Math.hypot(x1 - x0, z1 - z0); const r = mesh(new THREE.BoxGeometry(L, h, 0.07).translate(0, h / 2, 0), arM.w, { pos: [(x0 + x1) / 2, y, (z0 + z1) / 2] }); r.rotation.y = -Math.atan2(z1 - z0, x1 - x0); return r; }

// 0 挑高中庭 -------------------------------------------------------------
function arAtrium(g) {
  const H = 2.8, T = 8.4, zc = 3, wm = arM.wood;
  g.add(arBx(-4, 4, 0, 0.12, -4, zc, { m: wm, cut: true }));
  g.add(arWall('z', -4, 4, 0, T, -4, -3.8));
  const win = (z) => [z, z + 1.2, 0.9, 2.1];
  for (const sx of [-1, 1]) {
    const holes = [0, 1, 2].flatMap((f) => [[-2.6, -1.4], [0.4, 1.6]].map(([a, b]) => [a, b, f * H + 0.8, f * H + 2.1]));
    g.add(arWall('x', -4, zc, 0, T, sx < 0 ? -4 : 3.8, sx < 0 ? -3.8 : 4, holes.map((h) => [h[0], h[1], h[2], h[3]]), { cut: true }));
  }
  // side walls: shape in (z,y) extruded along x
  const slab = (y, ring = true) => {
    g.add(arBx(-3.8, 3.8, y, y + 0.25, -3.8, -2.4));
    g.add(arBx(-3.8, -1.8, y, y + 0.25, -2.4, zc, { cut: true })); g.add(arBx(1.8, 3.8, y, y + 0.25, -2.4, zc, { cut: true }));
    g.add(arBx(-1.8, 1.8, y, y + 0.25, 1.4, zc, { cut: true }));
  };
  slab(H); slab(2 * H);
  for (const y of [H + 0.25, 2 * H + 0.25]) { g.add(arRail(-1.8, -2.4, 1.8, -2.4, y), arRail(-1.8, -2.4, -1.8, 1.4, y), arRail(1.8, -2.4, 1.8, 1.4, y), arRail(-1.8, 1.4, 1.8, 1.4, y)); }
  const rf = T - 0.25;
  g.add(arBx(-3.8, 3.8, rf, T, -3.8, -2.2), arBx(-3.8, -1.7, rf, T, -2.2, zc, { cut: true }), arBx(1.7, 3.8, rf, T, -2.2, zc, { cut: true }), arBx(-1.7, 1.7, rf, T, 1.3, zc, { cut: true }));
  g.add(arTree(0.1, -0.5, 0.95, 0.12));
}
// 1 迴廊 ---------------------------------------------------------------------
function arCloister(g) {
  const B = 4.5, ci = 1.8, hc = 3.0, zc = 2.6;
  g.add(arBx(-B, B, 0, 0.18, -B, zc, { m: arM.stone, cut: true }));
  // courtyard: slightly sunk floor + pool + tree
  g.add(arBx(-ci, ci, 0.18, 0.26, -ci, ci, { m: arM.water, cast: false }));
  g.add(arTree(0, 0, 1.0, 0.18));
  const wH = (zs) => zs.map((z) => [z - 0.6, z + 0.6, 1.0, 2.5]);
  g.add(arWall('z', -B, B, 0.18, 3.4, -B, -B + 0.25, [[-3.4, -2.2, 1.0, 2.5], [2.2, 3.4, 1.0, 2.5], [-0.7, 0.7, 0.18, 2.6]]));
  for (const s of [-1, 1]) g.add(arWall('x', -B, zc, 0.18, 3.4, s < 0 ? -B : B - 0.25, s < 0 ? -B + 0.25 : B, wH([-2.8, 0.2, 2.2]), { cut: true }));
  // colonnade: corridor ring roof on columns at the courtyard line
  const xs = [-ci, -0.6, 0.6, ci];
  const pts = [];
  for (const x of xs) pts.push([x, -ci]); for (const x of xs) if (Math.abs(x) === ci) { } 
  for (const x of xs) { g.add(arCol(x, -ci, 0.18, hc, 0.15)); g.add(arCol(x, ci, 0.18, hc, 0.15)); }
  for (const z of [-0.6, 0.6]) { g.add(arCol(-ci, z, 0.18, hc, 0.15)); g.add(arCol(ci, z, 0.18, hc, 0.15)); }
  const rf = hc + 0.35;
  g.add(arBx(-B, B, hc, rf, -B, -ci, { cut: false }), arBx(-B, -ci, hc, rf, -ci, zc, { cut: true }), arBx(ci, B, hc, rf, -ci, zc, { cut: true }), arBx(-ci, ci, hc, rf, ci, zc, { cut: true }));
  g.add(arBx(-B + 0.1, B - 0.1, rf, rf + 0.08, -B, -B + 0.12));
}
// 2 懸挑 ---------------------------------------------------------------------
function arCantilever(g) {
  g.add(arBx(-4.6, -1.3, 0, 3.4, -2, 2));
  g.add(arBx(-4.6, 4.9, 3.4, 6.7, -2, 2));
  g.add(arBx(-4.6, 4.9, 6.7, 6.85, -2.1, 2.1));
  g.add(arBx(-4.2, 4.5, 4.3, 5.5, 2.0, 2.04, { m: arM.glass, cast: false }));
  for (let x = -4.2; x <= 4.5; x += 1.4) g.add(arBx(x - 0.03, x + 0.03, 4.3, 5.5, 2.0, 2.07));
  g.add(arBx(-4.2, -1.8, 0.9, 2.5, 2.0, 2.04, { m: arM.glass, cast: false }));
  g.add(arBx(-0.6, 4.7, 0, 0.1, -1.6, 2.4, { m: arM.wood }));       // sheltered deck below the overhang
  g.add(arBx(1.5, 3.1, 0.1, 0.5, -1.2, -0.6));                         // bench under the overhang
}
// 3 柱廊 ---------------------------------------------------------------------
function arColonnade(g) {
  g.add(arBx(-5, 5, 0, 0.22, -2.2, 3.2), arBx(-4.8, 4.8, 0.22, 0.5, -2.2, 2.7));
  g.add(arWall('z', -4.8, 4.8, 0.5, 4.5, -2.2, -1.95, [[-3.2, -2.0, 0.5, 3.1], [-0.6, 0.6, 0.5, 3.1], [2.0, 3.2, 0.5, 3.1]]));
  for (let i = 0; i < 9; i++) { const x = -4.2 + i * 1.05; g.add(arCol(x, 2.0, 0.5, 4.1, 0.2)); g.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 20), arM.w, { pos: [x, 0.55, 2.0] })); g.add(mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 20), arM.w, { pos: [x, 4.1, 2.0] })); }
  g.add(arBx(-4.7, 4.7, 4.16, 4.6, 1.6, 2.4));
  g.add(arBx(-4.9, 4.9, 4.6, 4.85, -2.3, 2.6));
}
// 4 錯層 ---------------------------------------------------------------------
function arSplit(g) {
  const zc = 3, T = 0.22, stair = (xa, xb, ya, yb, z0, z1, n = 8) => { const dx = (xb - xa) / n, dy = (yb - ya) / n; for (let i = 0; i < n; i++) { const xl = xa + i * dx, xr = xl + dx; g.add(arBx(Math.min(xl, xr), Math.max(xl, xr), ya + (i + 1) * dy - 0.2, ya + (i + 1) * dy, z0, z1, { cut: true })); } };
  g.add(arBx(-4.5, 4.5, 0, 0.12, -4, zc, { m: arM.wood, cut: true }));
  g.add(arBx(1.0, 4.5, 0, 1.5, -4, zc, { cut: true }));                          // right podium -> level +1.5
  g.add(arBx(1.0, 4.5, 1.5, 1.5 + 0.02, -4, zc, { m: arM.wood, cast: false, cut: true }));
  g.add(arBx(-4.5, -1.0, 3.0 - T, 3.0, -4, zc, { m: arM.wood, cut: true }));      // left upper slab at 3.0
  g.add(arBx(-4.5, -1.0, 3.0 - T - 0.1, 3.0 - T, -4, zc, { cut: true }));
  g.add(arBx(1.0, 4.5, 4.5 - T, 4.5, -4, zc, { m: arM.wood, cut: true }));        // right upper slab at 4.5
  g.add(arBx(1.0, 4.5, 4.5 - T - 0.1, 4.5 - T, -4, zc, { cut: true }));
  g.add(arBx(-4.5, -1.0, 5.9, 6.1, -4, zc, { cut: true }));                       // left roof
  g.add(arBx(-1.0, 4.5, 7.3, 7.5, -4, zc, { cut: true }));                        // right roof (central slot gets roof too)
  g.add(arBx(-1.0, 4.5, 7.3, 7.5, -4, zc, { cut: true })); g.children.pop();
  g.add(arBx(-4.5, -4.3, 0, 6.1, -4, zc, { cut: true })); g.add(arBx(4.3, 4.5, 0, 7.5, -4, zc, { cut: true }));
  g.add(arExt([[-4.5, 0], [4.5, 0], [4.5, 7.5], [-1.0, 7.5], [-1.0, 6.1], [-4.5, 6.1]], -4, -3.8, 'z'));
  stair(-1.0, 1.0, 0, 1.5, 1.4, 2.5); stair(1.0, -1.0, 1.5, 3.0, -0.4, 0.7); stair(-1.0, 1.0, 3.0, 4.5, 1.4, 2.5);
  g.add(arBx(-1.0, 1.0, 3.0 - T, 3.0, 1.4, zc, { m: arM.wood, cut: true }));      // landing front at 3.0 over first flight
  g.add(arBx(-1.0, 1.0, 3.0 - T, 3.0, -4, -0.4, { m: arM.wood }));
  g.children.splice(g.children.length - 2, 2);
  g.add(arRail(-1.0, 2.6, -1.0, 3.0, 3.0), arRail(-4.3, 2.8, -1.0, 2.8, 3.0), arRail(1.0, 2.8, 4.3, 2.8, 4.5));
  g.add(arBx(-4.3, -1.0, 3.0, 3.0 + 0.3, -3.8, -3.2));                            // built-in bench
  g.add(arTree(-3.2, 0.2, 0.55, 0.0));
}
// 5 拱頂 ---------------------------------------------------------------------
function arVault(g) {
  const Ri = 3.2, Ro = 3.45, cy = 3.2, zc = 1.4, N = 28;
  const ao = Math.asin(zc / Ro), ai = Math.asin(zc / Ri); const pts = [[-Ro, 0], [-Ro, cy]];
  for (let i = 1; i <= N; i++) { const f = -Math.PI / 2 + (ao + Math.PI / 2) * i / N; pts.push([Ro * Math.sin(f), cy + Ro * Math.cos(f)]); }
  for (let i = 0; i <= N; i++) { const f = ai + (-Math.PI / 2 - ai) * i / N; pts.push([Ri * Math.sin(f), cy + Ri * Math.cos(f)]); }
  pts.push([-Ri, 0]);
  g.add(arExt(pts, -4.5, 4.5, 'x', { cut: true }));
  g.add(arBx(-4.5, 4.5, 0, 0.14, -Ri, zc, { m: arM.stone, cut: true }));
  const ring = []; for (let i = 0; i <= N; i++) { const f = -Math.PI / 2 + (ai + Math.PI / 2) * i / N; ring.push([(Ri - 0.18) * Math.sin(f), cy + (Ri - 0.18) * Math.cos(f)]); }
  const ring2 = []; for (let i = N; i >= 0; i--) { const f = -Math.PI / 2 + (ai + Math.PI / 2) * i / N; ring2.push([Ri * Math.sin(f), cy + Ri * Math.cos(f)]); }
  for (const x of [-1.6, 1.6]) g.add(arExt([...ring, ...ring2], x - 0.15, x + 0.15, 'x', { cut: true }));
  const dh = (z) => arRect(z - 0.5, z + 0.5, 0.14, 2.3);
  for (const x0 of [-4.5, 4.25]) g.add(arExt([[-Ri, 0], [-Ri, cy], ...Array.from({ length: N + 1 }, (_, i) => { const f = -Math.PI / 2 + (ai + Math.PI / 2) * i / N; return [Ri * Math.sin(f), cy + Ri * Math.cos(f)]; }), [zc, 0]], x0, x0 + 0.25, 'x', { cut: true, holes: [dh(-0.2)] }));
  g.add(arBx(-4.5, 4.5, 0, 0.55, -Ri - 0.25, -Ri + 0.2).clone()); g.children.pop();
}
// 6 框景 ---------------------------------------------------------------------
function arFrame(g) {
  const z0 = 0.6, z1 = 1.5;
  g.add(arBx(-4.8, 4.8, 0, 0.1, -3.8, 3.0, { m: arM.stone, cut: false }));
  g.add(arWall('z', -4.2, 4.2, 0, 4.4, z0, z1, [[-1.5, 1.5, 0.9, 3.5]]));
  g.add(arBx(-4.2, -3.8, 0, 2.6, -3.0, z0)); g.add(arBx(3.8, 4.2, 0, 2.6, -3.0, z0));
  g.add(arBx(-4.2, 4.2, 0, 0.5, -3.8, -3.4));
  g.add(arBx(-1.5, 1.5, 0.1, 0.3, z0, z1, { m: arM.wood }));
  const t = arTree(0.2, -3.0, 1.55, 0.1); g.add(t);
  g.add(arBx(-0.5, 0.9, 0.1, 0.25, -1.5, -0.5, { m: arM.wood }));
}
// 7 灰空間 -------------------------------------------------------------------
function arEngawa(g) {
  const sh = (x0, x1, z) => { const grp = new THREE.Group(); const y0 = 0.5, y1 = 2.75;
    grp.add(arBx(x0, x1, y0, y1, z - 0.015, z + 0.015, { m: arM.paper, cast: false }));
    for (const x of [x0, x1]) grp.add(arBx(x - 0.03, x + 0.03, y0, y1, z - 0.04, z + 0.04));
    for (const y of [y0, y1, y0 + 0.75, y0 + 1.5]) grp.add(arBx(x0, x1, y - 0.025, y + 0.025, z - 0.04, z + 0.04));
    for (let k = 1; k < 3; k++) { const x = x0 + (x1 - x0) * k / 3; grp.add(arBx(x - 0.015, x + 0.015, y0, y1, z - 0.03, z + 0.03)); }
    return grp; };
  g.add(arBx(-4.6, 4.6, 0, 0.5, -3.7, -0.6, { m: arM.wood }));                   // tatami/floor box (house interior)
  g.add(arBx(-4.6, 4.6, 0.4, 0.5, -0.6, 2.4, { m: arM.wood }));                    // veranda deck
  g.add(arBx(-4.6, 4.6, 0, 0.4, -0.6, 2.2));                                       // stone base
  g.add(arBx(-1.0, 1.4, 0, 0.22, 2.2, 3.1, { m: arM.stone }));                      // step stone
  g.add(arWall('z', -4.6, 4.6, 0.5, 3.0, -3.7, -3.5));
  for (const x of [-4.6, 4.4]) g.add(arBx(x, x + 0.2, 0.5, 3.0, -3.7, -0.6));
  for (const [a, b] of [[-4.4, -2.5], [-2.5, -0.6], [1.5, 3.4], [3.4, 4.4]]) g.add(sh(a, b, -0.6));
  g.add(arBx(-4.6, 4.6, 2.75, 3.0, -0.7, -0.5)); g.add(arBx(-4.6, 4.6, 0.5, 0.58, -0.7, -0.5));
  for (let i = 0; i < 5; i++) g.add(arCol(-4.0 + i * 2.0, 2.4, 0.5, 3.0, 0.09));
  g.add(arBx(-4.8, 4.8, 2.95, 3.12, 2.3, 2.5));
  for (let i = 0; i <= 14; i++) { const x = -4.5 + i * 0.64; g.add(arBx(x - 0.03, x + 0.03, 3.0, 3.13, -3.8, 2.9)); }
  g.add(arExt([[-3.9, 3.2], [-1.4, 4.5], [3.0, 3.1], [3.0, 2.92], [-1.4, 4.3], [-3.9, 3.02]].map(([a, b]) => [a, b + 0.2]), -4.9, 4.9, 'x'));
  g.add(arBx(1.8, 4.0, 0.58, 0.64, -3.4, -2.0, { m: memo('ar_tat', () => std(0xe4dcbc, 0.95)), cast: false }));
}
// 8 坡道 ---------------------------------------------------------------------
function arRamp(g) {
  const T = 3.0, Hb = 2.8;
  for (const x of [-3.8, -1.3, 1.3, 3.8]) for (const z of [-3.2, -0.6]) g.add(arCol(x, z, 0, T, 0.13));
  g.add(arBx(-4.6, 4.6, T, T + 0.25, -4, 1.0));
  g.add(arWall('z', -4.6, 4.6, T + 0.25, T + Hb, 0.8, 1.0, [[-3.6, 3.6, T + 1.0, T + 2.0]]));
  g.add(arWall('z', -4.6, 4.6, T + 0.25, T + Hb, -4, -3.8));
  for (const x of [-4.6, 4.4]) g.add(arBx(x, x + 0.2, T + 0.25, T + Hb, -4, 1.0));
  g.add(arBx(-4.7, 4.7, T + Hb, T + Hb + 0.18, -4.1, 1.1));
  g.add(arBx(-3.6, 3.6, T + 1.0, T + 2.0, 0.82, 0.86, { m: arM.glass, cast: false }));
  const run = (xa, ya, xb, yb, z0, z1) => {
    g.add(arExt([[xa, ya - 0.26], [xb, yb - 0.26], [xb, yb], [xa, ya]], z0, z1, 'z'));
    for (const [za, zb] of [[z0, z0 + 0.1], [z1 - 0.1, z1]]) g.add(arExt([[xa, ya], [xb, yb], [xb, yb + 0.8], [xa, ya + 0.8]], za, zb, 'z'));
  };
  const x0 = -3.2, x1 = 3.4;
  run(x0, 0, x1, 1.5, 2.9, 4.1);                                   // run A (front lane): ground -> +1.5
  g.add(arBx(x1, x1 + 1.3, 1.24, 1.5, 1.5, 4.1)); g.add(arCol(x1 + 1.1, 3.9, 0, 1.24, 0.07)); g.add(arCol(x1 + 1.1, 1.7, 0, 1.24, 0.07));
  g.add(arRail(x1 + 1.3, 1.5, x1 + 1.3, 4.1, 1.5, 0.8), arRail(x1, 4.1, x1 + 1.3, 4.1, 1.5, 0.8));
  run(x1 + 1.3, 1.5, x0, T, 1.5, 2.7);                              // run B (back lane): +1.5 -> villa floor
  g.add(arBx(-4.6, x0, T - 0.26, T, 0.0, 2.7)); g.add(arCol(-4.3, 2.4, 0, T - 0.26, 0.07));
  for (const x of [-1.2, 1.6]) g.add(arCol(x, 3.5, 0, 0.8 + 0.2 * (x + 3.2) / 6.6 * 1.5 - 0.0, 0.07));
  for (const x of [-1.2, 1.6]) g.add(arCol(x, 2.1, 0, 3.0 - (x + 3.2) / 6.6 * 1.5 - 0.28 - 0.01, 0.07));
}
// 9 流動空間 -----------------------------------------------------------------
function arFlow(g) {
  g.add(arBx(-5.2, 5.0, 0, 0.35, -4.4, 4.0, { m: arM.stone }));
  g.add(arBx(-3.8, 0.4, 0.35, 0.37, 1.0, 3.2, { m: arM.water, cast: false }));
  for (const [a, b, c, d] of [[-4.0, 0.6, 0.8, 1.0], [-4.0, -3.8, 1.0, 3.4], [-3.8, 0.6, 3.2, 3.4], [0.4, 0.6, 1.0, 3.4]]) g.add(arBx(a, b, 0.35, 1.0, c, d));
  const H = 3.2;
  g.add(arBx(-4.4, 2.6, 0.35, 0.35 + H, -4.0, -3.78, { m: memo('ar_ony', () => std(0xe9dfca, 0.6, 0, { vertexColors: true })) }));
  g.add(arBx(-2.1, -1.9, 0.35, 0.35 + H, -4.0, -0.9));
  g.add(arBx(-2.1, 1.4, 0.35, 0.35 + H, -1.0, -0.8));
  g.add(arBx(1.5, 1.7, 0.35, 0.35 + H, -2.7, 1.9));
  g.add(arBx(2.3, 4.7, 0.35, 0.35 + H, -2.4, -2.2));
  g.add(arBx(1.7, 4.7, 0.35, 0.35 + 3.0, 1.9, 1.95, { m: arM.glass, cast: false })); g.add(arBx(-1.9, -1.85, 0.35, 0.35 + 3.0, -0.8, 1.9, { m: arM.glass, cast: false }));
  for (const [x, z] of [[-3.9, -3.1], [-3.9, -0.1], [-0.9, -3.1], [-0.9, -0.1], [2.0, -3.1], [2.0, -0.1]]) { g.add(arCol(x, z, 0.35, 0.35 + H, 0.07)); }
  g.add(arBx(-4.7, 2.6, 0.35 + H, 0.35 + H + 0.22, -4.2, 0.35));
}
const arDEF = [
  { p: [['手法', '貫穿三層的方形挑空，屋頂開天窗'], ['尺度', '挑空 3 層 8.4 m，井口 3.6 × 3.8 m'], ['光', '日光由天窗斜落，掃過各層欄杆與牆面']], m: () => arStage(arAtrium) },
  { p: [['手法', '有頂走廊圍成一圈，柱列面向中庭'], ['尺度', '外邊長 9 m，廊寬 2.7 m，柱距 1.2 m'], ['光', '柱影在廊下地面排成規律條紋']], m: () => arStage(arCloister) },
  { p: [['手法', '上層量體只靠一端核心支撐，另一端凌空'], ['尺度', '懸挑約 6 m，下方留出 3.4 m 高的遮蔽空間'], ['光', '挑板在地面投下一塊長影']], m: () => arStage(arCantilever) },
  { p: [['手法', '一列等距圓柱托起平屋頂，後方留實牆'], ['尺度', '9 根柱，柱距 1.05 m，柱高 3.6 m'], ['光', '柱影像條碼一樣打在地面與牆上']], m: () => arStage(arColonnade) },
  { p: [['手法', '左右兩翼樓板相差半層，以短梯相連'], ['尺度', '層高 3 m，錯開 1.5 m，每段 8 階'], ['光', '中央梯間光線上下貫通']], m: () => arStage(arSplit) },
  { p: [['手法', '半圓筒形拱頂連續跨過大廳，設橫向肋拱'], ['尺度', '跨度 6.4 m，拱頂高 6.4 m'], ['光', '曲面頂把光從牆緣到拱心逐漸過渡']], m: () => arStage(arVault) },
  { p: [['手法', '厚牆上一個精準開口，框住後方的樹'], ['尺度', '牆厚 0.9 m，開口 3.0 × 2.6 m'], ['光', '開口在地面投出一塊光斑']], m: () => arStage(arFrame, { noTree3: false }) },
  { p: [['手法', '深簷下抬高木地板，介於室內與庭院之間'], ['尺度', '出簷 2.9 m，地板高 0.5 m'], ['光', '簷下為柔和半陰影，低角度光斜進廊下']], m: () => arStage(arEngawa) },
  { p: [['手法', '連續斜坡折返上升，取代樓梯'], ['尺度', '落差 3.4 m，兩段斜坡各約 9 m 長'], ['光', '坡道與欄牆的影子疊在地面']], m: () => arStage(arRamp) },
  { p: [['手法', '獨立牆片、玻璃與薄屋頂錯位排列'], ['尺度', '牆高 3.2 m，薄屋頂只蓋一半'], ['光', '光穿過玻璃與牆片間的縫隙']], m: () => arStage(arFlow) },
];
REG.arch = arDEF;
