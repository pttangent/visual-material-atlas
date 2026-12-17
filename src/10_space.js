// ---------- 10 空間：同一個房間角落、同一道斜射光、同一張長凳與盆栽，只換牆面 ----------
const WW = 5, WH = 3.2;
function surf(key, col, height, { w = 1024, h = 656, strength = 2.5 } = {}) {
  return memo('surf' + key, () => ({
    map: fieldTex(w, h, null, { repeat: false, srgb: true, rgb: (u, v) => col(u * WW, v * WH).map((c) => clamp(c, 0, 1) * 255) }),
    normalMap: height ? normalTex(w, h, (u, v) => height(u * WW, v * WH), strength, false) : null,
  }));
}
const hsh = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const SURF = {
  concrete: () => surf('conc', (x, y) => { const px = x % 1.2, py = y % 0.6, j = Math.min(px, 1.2 - px, py, 0.6 - py) < 0.005; let v = 0.6 + 0.08 * (N1.fbm(x * 1.3, y * 1.3, 5) - 0.5) + 0.05 * (N2(x * 30, y * 30) - 0.5) + 0.03 * (N1.fbm(x * 0.35 + 5, y * 0.35, 3) - 0.5);
    const hx = Math.min(Math.abs(px - 0.3), Math.abs(px - 0.9)), hy = Math.abs(py - 0.3), d = Math.hypot(hx, hy); const cell = hsh(Math.floor(x / 0.6), Math.floor(y / 0.6));
    if (cell > 0.55 && hx < 0.012 && py < 0.3 && py > 0.02) v -= 0.06 * (1 - (0.3 - py) / 0.28) * (1 - hx / 0.012);
    if (j) v -= 0.12; if (d < 0.016) v = 0.28; else if (d < 0.022) v += 0.05; return [v, v * 0.99, v * 0.97]; },
    (x, y) => { const px = x % 1.2, py = y % 0.6; const hx = Math.min(Math.abs(px - 0.3), Math.abs(px - 0.9)), d = Math.hypot(hx, Math.abs(py - 0.3)); return (Math.min(px, 1.2 - px, py, 0.6 - py) < 0.005 ? -0.6 : 0) + (d < 0.016 ? -1.2 : 0) + 0.15 * N2(x * 40, y * 40); }, { strength: 3 }),
  micro: () => surf('micro', (x, y) => { const f = N1.fbm(x * 0.9, y * 0.9, 5), s = Math.sin(x * 5 + y * 3 + f * 9) * 0.5 + 0.5; const v = 0.66 + 0.07 * (f - 0.5) + 0.035 * s * N2.fbm(x * 2, y * 2, 3); return [v, v * 0.965, v * 0.92]; },
    (x, y) => 0.25 * Math.sin(x * 5 + y * 3 + N1.fbm(x * 0.9, y * 0.9, 4) * 9) * N2.fbm(x * 2, y * 2, 3), { strength: 1.2 }),
  travertine: () => surf('trav', (x, y) => { const row = Math.floor(y / 0.6), px = (x + (row % 2) * 0.6) % 1.2, py = y % 0.6; const band = N1.fbm(x * 0.25, y * 5, 4), p = N2(x * 7, y * 55) * N1(x * 3 + 9, y * 30); let v = 0.78 + 0.1 * (band - 0.5);
    let c = [v, v * 0.93, v * 0.8]; if (p > 0.6) c = c.map((q) => q * (0.72 + 0.6 * (0.75 - p))); if (Math.min(px, 1.2 - px, py, 0.6 - py) < 0.003) c = c.map((q) => q * 0.75); return c; },
    (x, y) => (N2(x * 7, y * 55) * N1(x * 3 + 9, y * 30) > 0.6 ? -1 : 0) + 0.2 * N1.fbm(x * 3, y * 20, 3), { strength: 3.5 }),
  earth: () => surf('earth', (x, y) => { const yy = y + 0.035 * Math.sin(x * 1.7 + hsh(1, Math.floor(y / 0.17)) * 6) + 0.02 * N1.fbm(x * 2, y * 2, 3), L = Math.floor(yy / 0.17), f = yy / 0.17 - L, h = hsh(L, 3);
    const pal = [[0.62, 0.45, 0.33], [0.72, 0.56, 0.42], [0.55, 0.39, 0.29], [0.78, 0.65, 0.5], [0.66, 0.5, 0.38]]; let c = pal[Math.floor(h * 5)].slice(); const g = 0.06 * (N2(x * 50, y * 50) - 0.5) + 0.05 * (N1.fbm(x * 4, y * 9, 3) - 0.5); c = c.map((q) => q + g);
    if (f < 0.06) c = c.map((q) => q * 0.82); if (N2(x * 22, y * 22) > 0.86) c = [0.5, 0.48, 0.45]; return c; },
    (x, y) => { const yy = y + 0.035 * Math.sin(x * 1.7 + hsh(1, Math.floor(y / 0.17)) * 6), f = (yy / 0.17) % 1; return (f < 0.06 ? -0.8 : 0) + 0.3 * N2(x * 50, y * 50) + (N2(x * 22, y * 22) > 0.86 ? 0.8 : 0); }, { strength: 3 }),
  terrazzo: () => surf('terr', (x, y) => { const s = 0.045, cx = Math.floor(x / s), cy = Math.floor(y / s); let c = [0.9, 0.88, 0.84]; const P = [[0.75, 0.35, 0.25], [0.3, 0.45, 0.38], [0.15, 0.15, 0.16], [0.6, 0.6, 0.62], [0.85, 0.7, 0.45]];
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = cx + i, b = cy + j, h = hsh(a, b); if (h < 0.35) continue; const px = (a + hsh(b, a)) * s, py = (b + hsh(a + 7, b)) * s, r = s * (0.18 + 0.45 * hsh(a + 3, b + 5)); const dx = x - px, dy = y - py, an = hsh(a, b + 9) * 6;
      if (Math.abs(dx * Math.cos(an) + dy * Math.sin(an)) + Math.abs(-dx * Math.sin(an) + dy * Math.cos(an)) * 0.8 < r) c = P[Math.floor(hsh(a + 1, b + 2) * 5)].map((q) => q + 0.05 * (N2(x * 200, y * 200) - 0.5)); }
    const g = 0.02 * (N2(x * 300, y * 300) - 0.5); return c.map((q) => q + g); }, null),
};
function spaceSet(S = {}) {
  const scene = new THREE.Scene(); scene.environment = studioEnv(); scene.environmentIntensity = S.envI ?? 0.35;
  const T = S.surf ? SURF[S.surf]() : null;
  const wallM = S.wallM || std(0xffffff, S.rough ?? 0.85, 0, T ? { map: T.map, normalMap: T.normalMap, normalScale: new THREE.Vector2(0.8, 0.8) } : { color: 0xe9e5de });
  const back = mesh(memo('sback', () => new THREE.PlaneGeometry(WW, WH)), wallM, { pos: [0.0, WH / 2, -2], cast: false });
  const left = mesh(memo('sleft', () => new THREE.PlaneGeometry(4, WH)), wallM, { pos: [-2.5, WH / 2, 0], rot: [0, Math.PI / 2, 0], cast: false });
  // poolside corner of the same hall as 渲染技術 (rd_ deck / coping / tile / water / chrome / bench / towel / kickboard)
  const RT = rd_tex(), RH = rd_HEX, deckM = S.floorM || std(RH.deck, 0.5, 0, { map: pick(RT.conc, 1.25, 1.3), roughnessMap: pick(RT.wet, 1.25, 1.3) });
  const copeM = std(RH.cope, 0.55), tileM = std(RH.tile, 0.22, 0, { map: pick(RT.tile, 2, 1.5) }), chrome = std(RH.chrome, 0.1, 1.0);
  const bx = (m, x0, y0, z0, x1, y1, z1, o = {}) => mesh(memo(`sp_b${x0},${y0},${z0},${x1},${y1},${z1}`, () => new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0)), m, { pos: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], ...o });
  const PX = 0.55, PZ = -0.6, FZ = 3.4;                                   // pool basin: x > PX, z > PZ (open toward camera)
  if (!S.curve) scene.add(back, left);
  const floor = new THREE.Group();
  floor.add(bx(deckM, -2.5, -0.3, -2, PX - 0.3, 0, FZ, { cast: false }), bx(deckM, PX - 0.3, -0.3, -2, 2.6, 0, PZ - 0.3, { cast: false }));
  scene.add(floor,
    bx(copeM, PX - 0.3, -0.2, PZ - 0.3, PX, 0.03, FZ), bx(copeM, PX, -0.2, PZ - 0.3, 2.6, 0.03, PZ),
    bx(tileM, PX - 0.05, -1.4, PZ, PX, -0.2, FZ, { cast: false }), bx(tileM, PX, -1.4, PZ - 0.05, 2.6, -0.2, PZ, { cast: false }), bx(tileM, PX, -1.45, PZ, 2.6, -1.4, FZ, { cast: false }));
  const water = mesh(memo('sp_water', () => new THREE.PlaneGeometry(2.05, FZ - PZ).rotateX(-Math.PI / 2)), rd_waterMat(), { pos: [PX + 1.025, rd_K.wy, (PZ + FZ) / 2], cast: false });
  scene.add(water, bx(std(RH.board, 0.6), 1.55, -0.135, 1.2, 2.0, -0.075, 1.82, { rot: [0, 0.35, 0] }));
  // chrome pool ladder at the far coping
  const rail = memo('sp_rail', () => new THREE.CylinderGeometry(0.025, 0.025, 1.75, 16)), bend = memo('sp_bend', () => new THREE.TorusGeometry(0.17, 0.025, 12, 24, Math.PI / 2)), drop = memo('sp_drop', () => new THREE.CylinderGeometry(0.025, 0.025, 0.95, 16));
  for (const x of [1.35, 1.9]) {
    scene.add(mesh(rail, chrome, { pos: [x, -0.125, PZ + 0.12] }), mesh(drop, chrome, { pos: [x, 0.475, PZ - 0.22] }));
    const t = mesh(bend, chrome, { pos: [x, 0.75, PZ - 0.05], rot: [0, Math.PI / 2, 0] }); scene.add(t);
  }
  for (const y of [-0.45, -0.8]) scene.add(bx(chrome, 1.35, y - 0.02, PZ + 0.06, 1.9, y + 0.02, PZ + 0.2));
  // poolside bench with a folded towel (same as the hall's bench)
  const towelM = std(RH.towel, 0.95, 0, { map: RT.towel }), steel = std(RH.steel, 0.4, 0.7), seat = std(RH.bench, 0.55);
  const bench = new THREE.Group();
  bench.add(bx(steel, -1.1, 0, -0.2, -1.04, 0.4, 0.2), bx(steel, 1.04, 0, -0.2, 1.1, 0.4, 0.2), bx(seat, -1.2, 0.4, -0.22, 1.2, 0.46, 0.22),
    bx(towelM, 0.2, 0.46, -0.21, 0.75, 0.5, 0.21), bx(towelM, 0.2, 0.12, 0.21, 0.75, 0.46, 0.24));
  bench.position.set(-1.0, 0, -1.65); scene.add(bench);
  const sun = dir(0xfff0d8, S.sunI ?? 3.2, S.sunPos || [5, 4.2, 0.4], { target: [-0.5, 1.0, -2], shadow: true, radius: 2, size: 4, mapSize: 2048 });
  addAll(scene, sun, new THREE.HemisphereLight(0xdfe6ee, 0x6a625a, S.hemi ?? 0.45));
  S.extra?.(scene, { back, left, floor });
  const camera = cam(42, [1.7, 1.45, 3.4], [-0.7, 1.25, -1.7]);
  return { scene, camera, target: V3(-0.7, 1.2, -1.7) };
}
DEF.push(
  { p: [['模板', '1200 × 600 mm 分縫'], ['對拉孔', '每塊兩孔 Ø 32 mm，部分下方有水痕'], ['光', '同一道右側斜射光']], m: () => spaceSet({ surf: 'concrete' }) },
  { p: [['塗層', '2–3 mm 連續薄塗，牆地同一材料'], ['紋理', '抹刀雲紋'], ['看哪裡', '牆地轉角無分縫']], m: () => spaceSet({ surf: 'micro', rough: 0.6, floorM: 'same' === 'same' ? null : null, extra: (sc, o) => { o.floor.children.forEach((m) => { m.material = o.back.material; }); } }) },
  { p: [['石材', '洞石 1200 × 600 錯縫'], ['孔洞', '沿水平層理拉長'], ['看哪裡', '斜光下凹穴的陰影']], m: () => spaceSet({ surf: 'travertine', rough: 0.75 }) },
  { p: [['木條', '40 × 50 mm，間距 90 mm'], ['底牆', '深色吸音面'], ['看哪裡', '側光下的明暗節奏']], m: () => spaceSet({ wallM: std(0x2a2522, 0.9), extra: (sc) => { const w = std(0xb08560, 0.55); const g1 = memo('slat', () => new THREE.BoxGeometry(0.04, WH, 0.05));
    for (let x = -2.45; x < 2.5; x += 0.09) sc.add(mesh(g1, w, { pos: [x, WH / 2, -1.97] })); for (let z = -1.95; z < 2; z += 0.09) sc.add(mesh(g1, w, { pos: [-2.47, WH / 2, z], rot: [0, Math.PI / 2, 0] })); } }) },
  { p: [['做法', '多色土分層夯實'], ['層厚', '約 170 mm，界面略起伏'], ['看哪裡', '水平壓實帶與夾石']], m: () => spaceSet({ surf: 'earth', rough: 0.95 }) },
  { p: [['板材', '鋁板穿孔 Ø 40 mm，孔距 80 mm'], ['後方', '暖色燈光'], ['看哪裡', '光點陣列透出']], m: () => spaceSet({ hemi: 0.3, wallM: (() => { const a = memo('perf', () => canvasTex(64, 64, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); g.fillStyle = '#000'; g.beginPath(); g.arc(32, 32, 15, 0, TAU); g.fill(); }, { repeat: true, srgb: false })); return std(0xa9adb2, 0.45, 0.85, { alphaMap: pick(a, WW / 0.08, WH / 0.08), alphaTest: 0.5, side: THREE.DoubleSide }); })(),
    extra: (sc) => { const glow = new THREE.MeshBasicMaterial({ color: C(0xffb35c).multiplyScalar(1.6) }); sc.add(mesh(new THREE.PlaneGeometry(WW, WH), glow, { pos: [0, WH / 2, -2.15], cast: false })); sc.add(mesh(new THREE.PlaneGeometry(4, WH), glow, { pos: [-2.65, WH / 2, 0], rot: [0, Math.PI / 2, 0], cast: false })); } }) },
  { p: [['骨料', '彩色石粒 5–25 mm'], ['表面', '研磨拋光，粗糙度 0.3'], ['看哪裡', '石粒剖面連續分布']], m: () => spaceSet({ surf: 'terrazzo', rough: 0.3 }) },
  { p: [['轉角', '半徑 1.6 m 弧牆'], ['表面', '白色細批土'], ['看哪裡', '明暗隨曲率連續漸變']], m: () => spaceSet({ curve: true, extra: (sc) => { const m = std(0xe9e5de, 0.85); const Rr = 1.6;
    sc.add(mesh(new THREE.PlaneGeometry(WW - Rr, WH), m, { pos: [-2.5 + Rr + (WW - Rr) / 2, WH / 2, -2], cast: false }), mesh(new THREE.PlaneGeometry(4 - Rr, WH), m, { pos: [-2.5, WH / 2, -2 + Rr + (4 - Rr) / 2], rot: [0, Math.PI / 2, 0], cast: false }));
    const cg = new THREE.CylinderGeometry(Rr, Rr, WH, 96, 1, true, Math.PI, Math.PI / 2); sc.add(mesh(cg, std(0xe9e5de, 0.85, 0, { side: THREE.BackSide }), { pos: [-2.5 + Rr, WH / 2, -2 + Rr], cast: false })); } }) },
  { p: [['材料', '鏡面不鏽鋼板'], ['做法', '平面反射即時渲染'], ['看哪裡', '房間被映出、隨視角移動']], m: () => spaceSet({ extra: (sc, o) => { o.back.visible = false; sc.background = C(0xd9d4cc); const pm = std(0xe9e5de, 0.9); sc.add(mesh(new THREE.PlaneGeometry(4, WH), pm, { pos: [2.6, WH / 2, 0], rot: [0, -Math.PI / 2, 0], cast: false }), mesh(new THREE.PlaneGeometry(WW, WH), pm, { pos: [0, WH / 2, 3.9], rot: [0, Math.PI, 0], cast: false }), mesh(new THREE.PlaneGeometry(1.6, 1.8), new THREE.MeshBasicMaterial({ color: C(0xfff4e0).multiplyScalar(1.5) }), { pos: [0.6, 1.6, 3.89], rot: [0, Math.PI, 0], cast: false })); const mir = new Reflector(new THREE.PlaneGeometry(WW, WH), { color: 0xa8adb4, textureWidth: 1024, textureHeight: 656 }); mir.position.set(0, WH / 2, -2); sc.add(mir);
    for (let x = -2.5 + 1.25; x < 2.5; x += 1.25) sc.add(mesh(new THREE.BoxGeometry(0.006, WH, 0.006), std(0x55585c, 0.4, 1), { pos: [x, WH / 2, -1.995], cast: false })); } }) },
  { p: [['開口', '屋頂 1.4 × 1.2 m 天井'], ['光', '高角度日光，只從開口進入'], ['看哪裡', '牆面光帶與地面亮塊']], m: () => spaceSet({ hemi: 0.3, envI: 0.2, sunI: 5.5, sunPos: [0.7, 6, 0.4], extra: (sc) => { const m = std(0xe9e5de, 0.9), y = WH + 0.075;
    sc.add(mesh(new THREE.BoxGeometry(5, 0.15, 3.2), m, { pos: [0, y, 0.8] }), mesh(new THREE.BoxGeometry(1.8, 0.15, 1.2), m, { pos: [-1.6, y, -1.4] }), mesh(new THREE.BoxGeometry(1.8, 0.15, 1.2), m, { pos: [1.6, y, -1.4] })); } }) },
);

REG.surface = DEF.splice(0);
