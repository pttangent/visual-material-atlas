// ---------- 37 室內風格：同一間客廳、同一機位、同一道午後窗光，只換風格語彙 ----------
// Room: floor y=0, back wall z=-2.4, left wall x=-2.6 (window), right wall x=2.6, ceiling 2.85. Camera: front-right corner, eye 1.35 m.
const in_W = 2.6, in_Z0 = -2.4, in_Z1 = 3.2, in_H = 2.85, in_SX = -0.35;
const in_WIN = { z0: -1.55, z1: 0.45, y0: 0.55, y1: 2.4 };
const in_V2 = (s) => new THREE.Vector2(s, s);
const in_h = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
// periodic value noise (tileable textures)
function in_vn(x, y, Px, Py, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const H = (a, b) => in_h((((a % Px) + Px) % Px) + s * 31.3, (((b % Py) + Py) % Py) - s * 17.9);
  const a = H(xi, yi), b = H(xi + 1, yi), c = H(xi, yi + 1), d = H(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function in_fbm(u, v, F, o = 4, s = 0) { let t = 0, a = 0.5, n = 0; for (let i = 0; i < o; i++) { t += a * in_vn(u * F, v * F, F, F, s + i); n += a; F *= 2; a *= 0.5; } return t / n; }
// bake colour [r,g,b] + height (4th) into a colour map and a normal map (both tileable)
function in_bake(key, W, H, fn, { str = 2, rep = [1, 1], srgb = true } = {}) {
  return memo('in_bk' + key, () => {
    const d = new Uint8Array(W * H * 4), hb = new Float32Array(W * H), n = new Uint8Array(W * H * 4);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = fn(x / W, y / H), i = y * W + x; d[i * 4] = clamp(c[0], 0, 1) * 255; d[i * 4 + 1] = clamp(c[1], 0, 1) * 255; d[i * 4 + 2] = clamp(c[2], 0, 1) * 255; d[i * 4 + 3] = 255; hb[i] = c[3] || 0; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, nx = (hb[y * W + (x + W - 1) % W] - hb[y * W + (x + 1) % W]) * str, ny = (hb[((y + H - 1) % H) * W + x] - hb[((y + 1) % H) * W + x]) * str, l = Math.hypot(nx, ny, 1);
      n[i * 4] = (nx / l * 0.5 + 0.5) * 255; n[i * 4 + 1] = (ny / l * 0.5 + 0.5) * 255; n[i * 4 + 2] = (1 / l * 0.5 + 0.5) * 255; n[i * 4 + 3] = 255;
    }
    const mk = (a, cs) => { const t = new THREE.DataTexture(a, W, H); t.needsUpdate = true; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); if (cs) t.colorSpace = THREE.SRGBColorSpace; SHARED.add(t); return t; };
    return { map: mk(d, srgb), nrm: mk(n, false) };
  });
}
function in_fabN(k, rep = 8) {
  return in_bake('fab' + k + rep, 256, 256, (u, v) => {
    let h;
    if (k === 'weave') h = 0.5 + 0.22 * Math.sin(u * TAU * 48) * Math.sin(v * TAU * 48) + 0.25 * in_fbm(u, v, 32, 2);
    else if (k === 'linen') h = 0.55 * in_vn(u * 96, v * 6, 96, 6, 1) + 0.35 * in_vn(u * 8, v * 96, 8, 96, 2) + 0.1 * Math.sin(u * TAU * 64);
    else if (k === 'boucle') { const a = in_fbm(u, v, 24, 3, 3); h = Math.sqrt(Math.abs(Math.sin(a * 16))); }
    else if (k === 'knit') { const fu = (u * 10) % 1; h = 0.5 + 0.5 * Math.sin((v * 24 + Math.abs(fu - 0.5) * 1.6) * TAU) * Math.sin(fu * Math.PI); }
    else if (k === 'leather') h = 1 - Math.abs(in_fbm(u, v, 16, 4, 5) - 0.5) * 2;
    else if (k === 'tuft') { let dd = 9; for (let j = 0; j < 5; j++) for (let i = -1; i < 5; i++) dd = Math.min(dd, Math.hypot(u - (i + (j % 2) * 0.5) / 4, v - j / 4)); h = Math.pow(Math.min(1, dd * 6), 0.6); }
    else h = in_fbm(u, v, 32, 3);
    return [1, 1, 1, h];
  }, { str: k === 'tuft' ? 5 : k === 'boucle' ? 3 : 1.5, rep: [rep, rep] }).nrm;
}
const in_rattanT = () => in_bake('rattan', 256, 256, (u, v) => { const a = (u * 16) % 1, b = (v * 16) % 1, over = (Math.floor(u * 16) + Math.floor(v * 16)) % 2 === 0, h = over ? Math.sin(a * Math.PI) : Math.sin(b * Math.PI), c = 0.62 + 0.4 * h; return [0.8 * c, 0.62 * c, 0.4 * c, h]; }, { str: 3, rep: [6, 6] });
function in_woodT(c, key, g = 0.25) { return in_bake('wd' + key, 256, 512, (u, v) => { const gr = 0.6 * in_vn(u * 24, v * 3, 24, 3, 1) + 0.4 * in_vn(u * 70, v * 9, 70, 9, 2), f = 1 + g * ((gr - 0.5) * 1.4 + 0.3 * Math.sin((u * 6 + gr * 2) * TAU)); return [c[0] * f, c[1] * f, c[2] * f, gr * 0.3]; }, { str: 1 }); }
const in_woodM = (c, key, r = 0.55, g = 0.25) => { const T = in_woodT(c, key, g); return std(0xffffff, r, 0, { map: T.map, normalMap: T.nrm, normalScale: in_V2(0.35) }); };
const in_marbleT = () => in_bake('marble', 512, 512, (u, v) => { const n = in_fbm(u, v, 4, 5, 3), vein = Math.pow(1 - Math.abs(Math.sin((u * 3 + v * 2 + n * 3) * Math.PI)), 14), c = 0.94 - 0.38 * vein - 0.05 * n; return [c, c * 0.995, c * 0.985, 0]; });
const in_M = {
  fab: (c, k = 'weave', ns = 0.6, sheen = 0.3, rep = 8) => phys({ color: c, roughness: 0.92, sheen, sheenRoughness: 0.7, sheenColor: C(c).lerp(C(0xffffff), 0.35), normalMap: in_fabN(k, rep), normalScale: in_V2(ns) }),
  velvet: (c, tuft = false) => phys({ color: c, roughness: 0.8, sheen: 1, sheenRoughness: 0.32, sheenColor: C(c).lerp(C(0xffffff), 0.45), ...(tuft ? { normalMap: in_fabN('tuft', 2), normalScale: in_V2(0.9) } : {}) }),
  leather: (c, tuft = false) => phys({ color: c, roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.45, normalMap: tuft ? in_fabN('tuft', 2) : in_fabN('leather', 3), normalScale: in_V2(tuft ? 1.1 : 0.35) }),
  glow: (c, k = 1.6, map = null) => std(c, 0.9, 0, { emissive: C(c), emissiveIntensity: k, side: THREE.DoubleSide, ...(map ? { emissiveMap: map, map } : {}) }),
  metal: (c, r = 0.35) => std(c, r, 1),
  rattan: () => { const T = in_rattanT(); return std(0xffffff, 0.75, 0, { map: T.map, normalMap: T.nrm, normalScale: in_V2(0.8), side: THREE.DoubleSide }); },
};
// geometry helpers
const in_rb = (w, h, d, r = 0.03, s = 3) => memo(`in_rb${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}_${r.toFixed(3)}_${s}`, () => new RoundedBoxGeometry(w, h, d, s, Math.max(0.001, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3))));
function in_add(g, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) { const m = mesh(geo, mat, { pos: [x, y, z], rot: [rx, ry, rz] }); g.add(m); return m; }
const in_lathe = (pts, s = 40) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0005), y)), s);
function in_rod(g, mat, a, b, r0, r1 = r0, seg = 10) { const A = V3(...a), d = V3(...b).sub(A), L = d.length(); const m = mesh(new THREE.CylinderGeometry(r1, r0, L, seg).translate(0, L / 2, 0), mat); m.position.copy(A); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); g.add(m); return m; }
function in_extr(pts, holes, depth, curve = 24) { const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1]))); for (const h of holes) s.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(p[0], p[1])))); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: curve }); }
function in_lumpy(geo, amp, f = 3, seed = 0) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = N1.fbm(x * f + seed + 50, y * f + z * f * 0.7 + seed * 2 + 50, 3) - 0.5, l = Math.hypot(x, y, z) || 1; p.setXYZ(i, x + x / l * n * amp, y + y / l * n * amp, z + z / l * n * amp); } geo.computeVertexNormals(); return geo; }
function in_lm(pos, d, len, wid, tw = 0) {
  const y = d.clone().normalize(), up = V3(0, 1, 0); const z = up.clone().addScaledVector(y, -up.dot(y)); if (z.lengthSq() < 1e-4) z.set(0, 0, 1); z.normalize().applyAxisAngle(y, tw); const x = V3().crossVectors(y, z);
  return new THREE.Matrix4().makeBasis(x, y, z).scale(V3(wid, len, len)).setPosition(pos);
}
function in_inst(geo, mat, list) { const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = im.receiveShadow = true; return im; }
const in_leafG = (bend = -0.15) => memo('in_leafG' + bend, () => { const g = new THREE.PlaneGeometry(1, 1, 2, 8).translate(0, 0.5, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, bend * y * y - 0.12 * Math.abs(x)); } g.computeVertexNormals(); return g; });
function in_leafTex(k) {
  return memo('in_lf' + k, () => canvasTex(128, 256, (g, w, h) => {
    const col = { fig: '#2d5420', mon: '#2a5626', olive: '#7c8c68', bam: '#5b8a38', enk: '#6ea33a', snake: '#2c4b28', palm: '#4c7a32' }[k];
    g.fillStyle = col; g.strokeStyle = col; g.beginPath();
    if (k === 'fig') { g.moveTo(w / 2, h); g.bezierCurveTo(w * 0.2, h * 0.85, w * 0.02, h * 0.45, w * 0.1, h * 0.22); g.bezierCurveTo(w * 0.2, -h * 0.02, w * 0.8, -h * 0.02, w * 0.9, h * 0.22); g.bezierCurveTo(w * 0.98, h * 0.45, w * 0.8, h * 0.85, w / 2, h); g.fill(); }
    else if (k === 'mon') { g.moveTo(w / 2, h * 0.92); g.bezierCurveTo(-w * 0.05, h * 0.95, -w * 0.02, h * 0.1, w / 2, h * 0.02); g.bezierCurveTo(w * 1.02, h * 0.1, w * 1.05, h * 0.95, w / 2, h * 0.92); g.fill(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 7; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const y = h * (0.2 + i * 0.12); g.beginPath(); g.moveTo(w / 2 + s * w * 0.62, y - 10); g.lineTo(w / 2 + s * w * 0.2, y + 8); g.stroke(); } for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { g.beginPath(); g.ellipse(w / 2 + s * w * 0.14, h * (0.3 + i * 0.13), 4, 7, 0, 0, TAU); g.fill(); } g.globalCompositeOperation = 'source-over'; }
    else if (k === 'palm') { g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 0); g.stroke(); g.lineWidth = 5; for (let i = 0; i < 22; i++) { const y = h * (0.06 + i * 0.042), L = w * 0.48 * Math.sin(Math.PI * (0.15 + 0.85 * (1 - i / 22))); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w / 2 + s * L * 0.6, y - 4, w / 2 + s * L, y + 14); g.stroke(); } } }
    else { const wd = { olive: 0.32, bam: 0.42, enk: 0.62, snake: 0.46 }[k]; g.moveTo(w / 2, h); g.quadraticCurveTo(w / 2 - w * wd, h * 0.45, w / 2, 0); g.quadraticCurveTo(w / 2 + w * wd, h * 0.45, w / 2, h); g.fill(); if (k === 'snake') { g.save(); g.clip(); for (let y = 0; y < h; y += 14) { g.fillStyle = 'rgba(150,170,110,.45)'; g.fillRect(0, y + Math.sin(y) * 3, w, 4); } g.strokeStyle = '#c8b850'; g.lineWidth = 10; g.beginPath(); g.moveTo(w / 2, h); g.quadraticCurveTo(w / 2 - w * wd, h * 0.45, w / 2, 0); g.quadraticCurveTo(w / 2 + w * wd, h * 0.45, w / 2, h); g.stroke(); g.restore(); } }
    if (k !== 'palm') { g.strokeStyle = 'rgba(200,220,150,.35)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, h * 0.08); g.stroke(); }
  }));
}
const in_leafM = (k) => memo('in_lfm' + k, () => std(0xffffff, 0.55, 0, { map: in_leafTex(k), alphaTest: 0.45, side: THREE.DoubleSide }));
function in_branch(g, mat, p, d, len, rad, depth, r, tip) {
  const end = p.clone().addScaledVector(d, len);
  const c = mesh(memo('in_ucyl', () => new THREE.CylinderGeometry(0.7, 1, 1, 6, 1).translate(0, 0.5, 0)), mat); c.position.copy(p); c.scale.set(rad, len, rad); c.quaternion.setFromUnitVectors(V3(0, 1, 0), d); g.add(c);
  if (tip) tip(end, d, depth);
  if (depth === 0) return;
  const k = depth > 2 ? 2 : 3;
  for (let i = 0; i < k; i++) { const nd = d.clone().add(V3((r() - 0.5) * 1.2, (r() - 0.15) * 0.5, (r() - 0.5) * 1.2)).normalize(); in_branch(g, mat, end, nd, len * (0.6 + r() * 0.2), rad * 0.62, depth - 1, r, tip); }
}

// ---------- textures: walls / floors / rugs / art / exterior ----------
function in_wallTex(Wd) {
  const [r, g, b] = Wd.c, k = Wd.k;
  if (k === 'brick') return in_bake('brick', 1024, 1024, (u, v) => {
    const row = Math.floor(v * 32), fy = v * 32 - row, x = u * 10 + (row % 2) * 0.5, bi = Math.floor(x) % 10, fx = x - Math.floor(x);
    const ex = Math.min(fx, 1 - fx) * 0.24, ey = Math.min(fy, 1 - fy) * 0.075, e = Math.min(ex, ey), nz = in_fbm(u, v, 64, 3), big = in_fbm(u, v, 3, 3, 5);
    if (e < 0.0055) { const m = 0.58 + 0.1 * nz; return [m, m * 0.95, m * 0.88, 0.1 * nz]; }
    const h = in_h(bi + 3, row + 1), h2 = in_h(row + 7, bi + 11);
    let c = h < 0.14 ? [0.33, 0.17, 0.12] : h < 0.6 ? [0.56, 0.26, 0.17] : h < 0.86 ? [0.64, 0.34, 0.21] : [0.47, 0.29, 0.23];
    const k2 = 0.82 + 0.32 * nz + 0.25 * (big - 0.5) + 0.12 * (h2 - 0.5), ww = sstep(in_fbm(u, v, 5, 4, 9), 0.6, 0.74) * 0.45;
    c = c.map((q, j) => lerp(q * k2, [0.8, 0.78, 0.74][j], ww));
    return [...c, 0.35 + 0.65 * sstep(e, 0.0055, 0.012) + 0.15 * nz];
  }, { str: 7, rep: [1 / 2.4, 1 / 2.4] });
  return in_bake('wall' + k + Wd.c.join(), 512, 512, (u, v) => {
    let f, h;
    if (k === 'paint') { f = 0.022 * (in_fbm(u, v, 4, 4) - 0.5); h = 0.3 * in_fbm(u, v, 64, 2); }
    else if (k === 'lime') { const a = in_fbm(u, v, 3, 5, 2), bb = in_fbm(u, v, 12, 3, 4); f = 0.13 * (a - 0.5) + 0.06 * (bb - 0.5); h = a * 0.6 + 0.5 * in_fbm(u, v, 48, 2, 6); }
    else if (k === 'micro') { const a = in_fbm(u, v, 3, 5, 3), sw = (Math.sin((u * 7 + v * 4 + a * 3) * TAU) * 0.5 + 0.5) * in_fbm(u, v, 8, 3, 7); f = 0.16 * (a - 0.5) + 0.09 * sw - 0.05 * sstep(in_fbm(u, v, 24, 3, 8), 0.6, 0.7); h = 0.8 * sw + 0.3 * in_fbm(u, v, 96, 2, 1); }
    else { f = 0.05 * (in_fbm(u, v, 5, 4, 1) - 0.5); h = 0.25 * in_fbm(u, v, 32, 3, 2); }
    return [r * (1 + f), g * (1 + f), b * (1 + f * 1.1), h];
  }, { str: k === 'micro' ? 2.5 : k === 'lime' ? 2 : 1, rep: [1 / 2.8, 1 / 2.8] });
}
function in_wood(F, id, ac, al, W, L) {
  const h1 = in_h(id[0] * 1.7 + (id[2] || 0) * 5, id[1] * 2.3), h2 = in_h(id[1] + 9, id[0] * 3.1), P = 4096;
  const gr = 0.55 * in_vn(ac * 9 + h2 * 50, al * L * 1.5, P, P, 1) + 0.45 * in_vn(ac * 30 + h1 * 80, al * L * 6, P, P, 2);
  const g = 1 + F.g * ((gr - 0.5) * 1.3 + 0.25 * Math.sin((ac * 3 + gr * 2.5 + h2 * 6) * Math.PI));
  const e = Math.min(ac * W, (1 - ac) * W, al * L, (1 - al) * L), gap = sstep(e, 0.0006, 0.003);
  const kk = (1 + F.v * (h1 - 0.5) * 2) * g * lerp(0.42, 1, gap);
  return [F.c[0] * kk, F.c[1] * kk, F.c[2] * kk, gap * 0.8 + 0.08 * gr];
}
function in_floorTex(F) {
  const key = 'fl' + JSON.stringify(F); let fn, T = 2.4, N = 1024;
  if (F.k === 'plank') fn = (u, v) => { const X = u * T, Y = v * T, n = Math.round(T / F.pw), m = Math.round(T / F.pl), i = Math.floor(X / F.pw), off = in_h(i, 3) * F.pl, j = Math.floor((Y + off) / F.pl); return in_wood(F, [i % n, ((j % m) + m) % m], X / F.pw - i, (Y + off) / F.pl - j, F.pw, F.pl); };
  else if (F.k === 'herr') {
    const W = F.pw, n = F.n; T = 3 * Math.SQRT2 * n * W;
    fn = (u, v) => { const X = u * T, Y = v * T, a = (X + Y) / Math.SQRT2 / W, b = (Y - X) / Math.SQRT2 / W, r = Math.floor(b), xp = a - r, bb = Math.floor(xp / (2 * n)), q = xp - bb * 2 * n, M = (x, m) => ((x % m) + m) % m;
      if (q < n) return in_wood(F, [M(bb, 3), M(r + n * bb, 3 * n), 0], b - r, q / n, W, n * W);
      const cx = Math.floor(a), s = cx - n - 2 * n * bb; return in_wood(F, [M(bb, 3), M(s + n * bb, 3 * n), 1], a - cx, (b - (s - n + 1)) / n, W, n * W); };
  } else if (F.k === 'tile') {
    T = F.T; fn = (u, v) => { const [sx, sy] = F.s, X = u * T, Y = v * T, ix = Math.floor(X / sx), iy = Math.floor(Y / sy), lx = X / sx - ix, ly = Y / sy - iy;
      const e = Math.min(lx * sx, (1 - lx) * sx, ly * sy, (1 - ly) * sy), gr = sstep(e, F.gw * 0.5, F.gw * 0.5 + 0.004), h1 = in_h(ix + 1, iy + 7), h2 = in_h(iy + 3, ix + 5);
      const mot = in_fbm(u, v, F.mf ?? 12, 4, 3), c = F.c.map((q, j) => lerp(q, (F.c2 || F.c)[j], h2) * (1 + F.v * (h1 - 0.5) * 2) * (1 + F.mo * (mot - 0.5)) * (F.wear ? lerp(0.86, 1, sstep(e, 0.004, 0.03)) : 1));
      return [lerp(F.gc[0], c[0], gr), lerp(F.gc[1], c[1], gr), lerp(F.gc[2], c[2], gr), gr * 0.9 + 0.1 * mot]; };
  } else { N = 512; T = 3; fn = (u, v) => { const a = in_fbm(u, v, 3, 5, 1), b2 = in_fbm(u, v, 24, 3, 2), sp = in_h(Math.floor(u * 900), Math.floor(v * 900)) > 0.985 ? -0.1 : 0, f = 1 + F.v * (a - 0.5) * 2 + 0.05 * (b2 - 0.5) + sp; return [F.c[0] * f, F.c[1] * f, F.c[2] * f, 0.15 * b2]; }; }
  return in_bake(key, N, N, fn, { str: F.str ?? 3, rep: [1 / T, 1 / T] });
}
function in_grain(g, w, h, amt, seed = 1) { const d = g.getImageData(0, 0, w, h), a = d.data, r = rng(seed); for (let i = 0; i < a.length; i += 4) { const n = (r() - 0.5) * amt; a[i] += n; a[i + 1] += n; a[i + 2] += n; } g.putImageData(d, 0, 0); }
const in_RUG = {
  nordic(g, w, h) { g.fillStyle = '#e6e0d4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a3835'; g.lineWidth = 6; const r = rng(3); for (let k = -8; k < 16; k++) for (const s of [1, -1]) { g.beginPath(); for (let t = 0; t <= 12; t++) { const y = t * h / 12, x = k * 128 + s * (y - h / 2) * 0.75 + (r() - 0.5) * 8; t ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } in_grain(g, w, h, 30, 2); },
  jute(g, w, h) { g.fillStyle = '#b59a6b'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 6) { g.fillStyle = (y / 6) % 2 ? '#a68b5c' : '#c2a878'; g.fillRect(0, y, w, 3); } g.strokeStyle = '#8a7149'; g.lineWidth = 16; g.strokeRect(26, 26, w - 52, h - 52); in_grain(g, w, h, 34, 3); },
  wabi(g, w, h) { g.fillStyle = '#6c6156'; g.fillRect(0, 0, w, h); g.filter = 'blur(24px)'; const r = rng(7); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '140,128,112' : '72,64,56'},.35)`; g.beginPath(); g.arc(r() * w, r() * h, 40 + r() * 120, 0, TAU); g.fill(); } g.filter = 'none'; in_grain(g, w, h, 26, 4); },
  persian(g, w, h) { g.fillStyle = '#2b2f4a'; g.fillRect(0, 0, w, h); g.fillStyle = '#c49a5a'; g.fillRect(56, 56, w - 112, h - 112); g.fillStyle = '#8a3326'; g.fillRect(70, 70, w - 140, h - 140);
    const r = rng(5); g.fillStyle = '#b8644a'; for (let i = 0; i < 260; i++) { g.beginPath(); g.arc(90 + r() * (w - 180), 90 + r() * (h - 180), 5 + r() * 6, 0, TAU); g.fill(); }
    for (const [rx, ry, c] of [[260, 200, '#2b2f4a'], [220, 165, '#c49a5a'], [175, 130, '#7b2a20'], [90, 66, '#e2cfa8'], [40, 30, '#2b2f4a']]) { g.fillStyle = c; g.beginPath(); g.ellipse(w / 2, h / 2, rx, ry, 0, 0, TAU); g.fill(); }
    g.fillStyle = '#2b2f4a'; for (const [x, y] of [[70, 70], [w - 70, 70], [70, h - 70], [w - 70, h - 70]]) { g.beginPath(); g.ellipse(x, y, 140, 105, 0, 0, TAU); g.fill(); }
    for (let x = 20; x < w; x += 40) { g.fillStyle = '#9c3d2c'; g.fillRect(x, 20, 18, 18); g.fillRect(x, h - 38, 18, 18); }
    g.filter = 'blur(30px)'; for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(230,212,190,.22)'; g.beginPath(); g.arc(r() * w, r() * h, 60 + r() * 120, 0, TAU); g.fill(); } g.filter = 'none'; in_grain(g, w, h, 40, 5); },
  mcm(g, w, h) { g.fillStyle = '#e7dcc4'; g.fillRect(0, 0, w, h); const P = ['#c8962e', '#6b6b35', '#c4622d', '#2f6b6b']; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const x = 110 + i * 160, y = 130 + j * 170; g.fillStyle = P[(i + j) % 4]; g.beginPath(); (i + j) % 2 ? g.arc(x, y, 55, 0, Math.PI) : g.arc(x, y, 50, 0, TAU); g.fill(); } g.strokeStyle = '#3d3427'; g.lineWidth = 10; g.strokeRect(30, 30, w - 60, h - 60); in_grain(g, w, h, 18, 6); },
  chinese(g, w, h) { g.fillStyle = '#2b473c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9b487'; g.lineWidth = 5; g.strokeRect(44, 44, w - 88, h - 88); g.lineWidth = 3; g.strokeRect(64, 64, w - 128, h - 128); g.lineWidth = 6; for (const [x, y, s] of [[110, 110, 1], [w - 110, 110, -1], [110, h - 110, 1], [w - 110, h - 110, -1]]) { g.beginPath(); for (let t = 0; t < 14; t += 0.1) { const rr = 4 + t * 3.2; g.lineTo(x + s * Math.cos(t) * rr, y + Math.sin(t) * rr); } g.stroke(); } in_grain(g, w, h, 14, 7); },
  aubusson(g, w, h) { g.fillStyle = '#e8dccb'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9a39b'; g.fillRect(30, 30, w - 60, 60); g.fillRect(30, h - 90, w - 60, 60); g.fillRect(30, 30, 60, h - 60); g.fillRect(w - 90, 30, 60, h - 60); g.strokeStyle = '#9aab8f'; g.lineWidth = 6; g.strokeRect(108, 108, w - 216, h - 216);
    for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#c48f8b' : '#9aab8f'; g.save(); g.translate(w / 2, h / 2); g.rotate(i * TAU / 12); g.beginPath(); g.ellipse(95, 0, 70, 26, 0, 0, TAU); g.fill(); g.restore(); } g.fillStyle = '#d7b5a8'; g.beginPath(); g.arc(w / 2, h / 2, 42, 0, TAU); g.fill(); in_grain(g, w, h, 16, 8); },
  kilim(g, w, h) { const P = ['#f0ebe0', '#2f5f9a', '#f0ebe0', '#d9c7a2', '#f0ebe0', '#1f3f6e']; const bw = w / 18; for (let i = 0; i < 18; i++) { g.fillStyle = P[i % 6]; g.fillRect(i * bw, 0, bw + 1, h); if (i % 6 === 3) { g.strokeStyle = '#2f5f9a'; g.lineWidth = 4; g.beginPath(); for (let y = 0; y <= h; y += 24) g.lineTo(i * bw + bw / 2 + ((y / 24) % 2 ? 12 : -12), y); g.stroke(); } } in_grain(g, w, h, 22, 9); },
  cream(g, w, h) { g.fillStyle = '#efe6d8'; g.fillRect(0, 0, w, h); in_grain(g, w, h, 34, 10); },
  minimal(g, w, h) { g.fillStyle = '#b5b4b0'; g.fillRect(0, 0, w, h); in_grain(g, w, h, 12, 11); },
};
const in_rugTex = (k) => memo('in_rug' + k, () => canvasTex(1024, 768, (g, w, h) => in_RUG[k](g, w, h)));
const in_ART = {
  nordic(g, w, h) { g.fillStyle = '#efebe3'; g.fillRect(0, 0, w, h); g.fillStyle = '#cbb79c'; g.beginPath(); g.arc(w * 0.38, h * 0.56, h * 0.25, 0, TAU); g.fill(); g.fillStyle = '#8e9b98'; g.fillRect(w * 0.53, h * 0.28, w * 0.18, h * 0.44); g.strokeStyle = '#1d1d1d'; g.lineWidth = 7; g.beginPath(); g.moveTo(w * 0.18, h * 0.78); g.bezierCurveTo(w * 0.4, h * 0.15, w * 0.62, h * 0.98, w * 0.84, h * 0.32); g.stroke(); },
  muji(g, w, h) { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#dcdad2'); s.addColorStop(1, '#c9c3b4'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.filter = 'blur(10px)'; for (const [y, c, a] of [[0.55, '#b4b2a6', 0.4], [0.62, '#9d9c90', 0.7], [0.7, '#86877a', 0.9]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 16) g.lineTo(x, h * y - Math.sin(x * 0.006 + y * 9) * 40 * a - Math.sin(x * 0.017) * 12); g.lineTo(w, h); g.fill(); } g.filter = 'none'; in_grain(g, w, h, 10, 2); },
  wabi(g, w, h) { g.fillStyle = '#cfc1aa'; g.fillRect(0, 0, w, h); in_grain(g, w, h, 26, 3); const r = rng(4); g.lineCap = 'round'; for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(${48 + r() * 20},${38 + r() * 12},${30},${0.12 + r() * 0.2})`; g.lineWidth = 30 + r() * 30; g.beginPath(); const a0 = 0.6 + r() * 0.3, a1 = a0 + 4.2 + r() * 0.6; g.arc(w * 0.5 + (r() - 0.5) * 20, h * 0.5, h * 0.3 + (r() - 0.5) * 18, a0, a1); g.stroke(); } },
  industrial(g, w, h) { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#9a9a96'); s.addColorStop(0.6, '#d0cfca'); s.addColorStop(1, '#4a4a48'); g.fillStyle = s; g.fillRect(0, 0, w, h); const r = rng(6); for (let i = 0; i < 26; i++) { const x = i * w / 24 - 20, bw = 30 + r() * 50, bh = h * (0.15 + r() * 0.4); g.fillStyle = `rgb(${40 + r() * 30 | 0},${40 + r() * 30 | 0},${42 + r() * 30 | 0})`; g.fillRect(x, h * 0.62 - bh, bw, bh); } g.fillStyle = '#262626'; g.fillRect(0, h * 0.62, w, h); g.strokeStyle = '#1a1a1a'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, h * 0.5); g.quadraticCurveTo(w / 2, h * 0.3, w, h * 0.5); g.stroke(); for (let x = 0; x < w; x += 40) { g.lineWidth = 2; g.beginPath(); g.moveTo(x, h * 0.5 - Math.sin(x / w * Math.PI) * h * 0.2 * 0.95); g.lineTo(x, h * 0.6); g.stroke(); } in_grain(g, w, h, 40, 7); },
  mcm(g, w, h) { g.fillStyle = '#ece2cb'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8962e'; g.beginPath(); g.arc(w * 0.32, h * 0.42, h * 0.24, 0, TAU); g.fill(); g.fillStyle = '#6b6b35'; g.beginPath(); g.arc(w * 0.58, h * 0.72, h * 0.28, Math.PI, 0); g.fill(); g.fillStyle = '#c4622d'; g.fillRect(w * 0.62, h * 0.16, w * 0.16, h * 0.3); g.fillStyle = '#2f6b6b'; g.beginPath(); g.moveTo(w * 0.12, h * 0.85); g.lineTo(w * 0.3, h * 0.6); g.lineTo(w * 0.44, h * 0.85); g.fill(); g.strokeStyle = '#2a241c'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * 0.08, h * 0.88); g.lineTo(w * 0.92, h * 0.88); g.stroke(); in_grain(g, w, h, 14, 8); },
  chinese(g, w, h) { g.fillStyle = '#ece2cc'; g.fillRect(0, 0, w, h); g.filter = 'blur(3px)'; for (const [y, c, sc] of [[0.42, 'rgba(60,60,58,.35)', 1], [0.55, 'rgba(40,40,38,.6)', 0.8], [0.7, 'rgba(25,25,24,.85)', 0.6]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * y - Math.abs(Math.sin(x * 0.0085 * sc + y * 7)) * h * 0.28 * sc - Math.sin(x * 0.05) * 6); g.lineTo(w, h); g.fill(); } g.filter = 'blur(14px)'; g.fillStyle = 'rgba(236,226,204,.85)'; g.fillRect(0, h * 0.58, w, h * 0.07); g.filter = 'none'; g.fillStyle = '#a8322a'; g.fillRect(w * 0.84, h * 0.12, 38, 38); g.fillStyle = 'rgba(30,30,30,.7)'; for (let i = 0; i < 5; i++) g.fillRect(w * 0.9, h * (0.1 + i * 0.06), 22, 26); in_grain(g, w, h, 12, 9); },
  french(g, w, h) { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#8fa4b4'); s.addColorStop(0.55, '#e3d2a8'); s.addColorStop(1, '#6f6a3e'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.filter = 'blur(6px)'; const r = rng(10); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${40 + r() * 30 | 0},${60 + r() * 30 | 0},${36},.8)`; g.beginPath(); g.arc(w * (0.05 + r() * 0.35), h * (0.35 + r() * 0.35), 30 + r() * 60, 0, TAU); g.fill(); } g.fillStyle = 'rgba(120,110,60,.9)'; g.fillRect(0, h * 0.74, w, h); g.fillStyle = 'rgba(180,160,100,.7)'; g.beginPath(); g.ellipse(w * 0.65, h * 0.8, w * 0.3, h * 0.05, 0, 0, TAU); g.fill(); g.filter = 'none'; in_grain(g, w, h, 22, 10); },
  med(g, w, h) { g.fillStyle = '#8fc0e3'; g.fillRect(0, 0, w, h * 0.5); g.fillStyle = '#1f5d93'; g.fillRect(0, h * 0.5, w, h * 0.5); g.fillStyle = '#f4f0e6'; for (const [x, y, bw, bh] of [[0.05, 0.62, 0.18, 0.38], [0.2, 0.7, 0.15, 0.3], [0.33, 0.58, 0.12, 0.42], [0.42, 0.75, 0.2, 0.25]]) g.fillRect(w * x, h * y, w * bw, h * bh); g.fillStyle = '#2f5f9a'; g.beginPath(); g.arc(w * 0.39, h * 0.58, w * 0.06, Math.PI, 0); g.fill(); g.fillStyle = '#f2d27a'; g.beginPath(); g.arc(w * 0.78, h * 0.22, 46, 0, TAU); g.fill(); in_grain(g, w, h, 14, 11); },
  cream(g, w, h) { g.fillStyle = '#efe5d6'; g.fillRect(0, 0, w, h); for (const [r, c] of [[0.34, '#d6a27f'], [0.26, '#e8cdb2'], [0.18, '#c98a6c'], [0.1, '#efe5d6']]) { g.fillStyle = c; g.beginPath(); g.arc(w / 2, h * 0.8, h * r * 1.6, Math.PI, 0); g.fill(); } g.fillStyle = '#dcc7ae'; g.fillRect(0, h * 0.8, w, h * 0.2); in_grain(g, w, h, 10, 12); },
  minimal(g, w, h) { g.fillStyle = '#d9d8d5'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a8a88'; g.fillRect(0, h * 0.62, w, h * 0.38); g.fillStyle = '#2a2a2a'; g.fillRect(w * 0.18, h * 0.62 - 3, w * 0.5, 6); in_grain(g, w, h, 8, 13); },
};
const in_artTex = (k) => memo('in_art' + k, () => canvasTex(1024, 700, (g, w, h) => in_ART[k](g, w, h)));
function in_extTex(k) {
  return memo('in_ext' + k, () => canvasTex(1024, 512, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h * 0.75); sky.addColorStop(0, k === 'sea' ? '#78acdc' : '#a3c2dc'); sky.addColorStop(1, '#f4efe2'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    const r = rng(k.length * 7 + 3); g.filter = 'blur(4px)';
    if (k === 'sea') { g.fillStyle = '#2c6aa0'; g.fillRect(0, h * 0.58, w, h); g.fillStyle = '#6aa0cc'; g.fillRect(0, h * 0.58, w, 5); g.fillStyle = '#f3efe6'; g.fillRect(0, h * 0.84, w, h); }
    else if (k === 'city' || k === 'paris') { for (let i = 0; i < 10; i++) { const x = i * w / 9 - 40 + r() * 20, bw = w / 9 + 30, bh = h * (0.45 + r() * 0.3); g.fillStyle = k === 'city' ? ['#7a4a3a', '#8a5a48', '#66605a', '#5c4038'][i % 4] : ['#e4d8c2', '#d9ccb4', '#ebe1cf'][i % 3]; g.fillRect(x, h - bh, bw, bh); if (k === 'paris') { g.fillStyle = '#6a7078'; g.fillRect(x - 4, h - bh - 30, bw + 8, 34); } g.fillStyle = k === 'city' ? 'rgba(30,30,36,.55)' : 'rgba(70,80,95,.5)'; for (let yy = h - bh + 24; yy < h - 20; yy += 40) for (let xx = x + 14; xx < x + bw - 20; xx += 32) g.fillRect(xx, yy, 14, 24); } }
    else if (k === 'bamboo') { for (let i = 0; i < 70; i++) { const x = r() * w; g.strokeStyle = `rgba(${70 + r() * 40 | 0},${110 + r() * 40 | 0},${50},.9)`; g.lineWidth = 4 + r() * 6; g.beginPath(); g.moveTo(x, h); g.lineTo(x + (r() - 0.5) * 60, h * 0.1 * r()); g.stroke(); } for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${60 + r() * 50 | 0},${100 + r() * 50 | 0},${45},.55)`; g.beginPath(); g.ellipse(r() * w, r() * h * 0.7, 40 + r() * 50, 12 + r() * 10, r() * 3, 0, TAU); g.fill(); } }
    else { for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(${58 + r() * 40 | 0},${92 + r() * 50 | 0},${52 + r() * 30 | 0},.75)`; g.beginPath(); g.arc(r() * w, h * (0.42 + r() * 0.32), 40 + r() * 90, 0, TAU); g.fill(); } g.fillStyle = '#7d9a63'; g.fillRect(0, h * 0.82, w, h); }
    g.filter = 'none';
  }));
}

// ---------- window ----------
function in_winPts(kind, k = 0) {
  const { z0, z1, y0, y1 } = in_WIN, a = z0 + k, b = z1 - k, lo = y0 + k, hi = y1 - k, P = [];
  if (kind === 'arch') { const zc = (z0 + z1) / 2, rx = (z1 - z0) / 2 - k, sp = 1.95, ry = 0.6 - k; P.push([a, lo], [b, lo]); for (let i = 0; i <= 28; i++) { const t = (i / 28) * Math.PI; P.push([zc + rx * Math.cos(t), sp + ry * Math.sin(t)]); } return P; }
  if (kind === 'round') { const rr = Math.max(0.06, 0.38 - k); const arc = (cx, cy, t0) => { for (let i = 0; i <= 10; i++) { const t = t0 + (i / 10) * Math.PI / 2; P.push([cx + rr * Math.cos(t), cy + rr * Math.sin(t)]); } }; arc(b - rr, lo + rr, -Math.PI / 2); arc(b - rr, hi - rr, 0); arc(a + rr, hi - rr, Math.PI / 2); arc(a + rr, lo + rr, Math.PI); return P; }
  return [[a, lo], [b, lo], [b, hi], [a, hi]];
}
function in_window(scene, S) {
  const w = S.win, fw = w.fw ?? 0.05, fm = w.m, X = -in_W - 0.13, g = new THREE.Group();
  // frame ring (opening minus inset)
  const fr = in_extr(in_winPts(w.k, 0), [in_winPts(w.k, fw)], 0.07).rotateY(-Math.PI / 2).translate(X + 0.035, 0, 0); g.add(mesh(fr, fm));
  const { z0, z1, y0, y1 } = in_WIN, a = z0 + fw, b = z1 - fw, lo = y0 + fw, hi = (w.k === 'arch' ? 1.95 : y1 - fw), bw = w.bw ?? 0.035;
  const vbar = (z, ya, yb, t = bw) => in_add(g, new THREE.BoxGeometry(0.045, yb - ya, t), fm, X, (ya + yb) / 2, z);
  const hbar = (y, za, zb, t = bw) => in_add(g, new THREE.BoxGeometry(0.045, t, zb - za), fm, X, y, (za + zb) / 2);
  const topY = w.k === 'arch' ? 2.55 - fw : hi;
  for (const f of w.vz || []) vbar(lerp(a, b, f), lo, w.k === 'arch' ? topY : hi);
  for (const f of w.hy || []) hbar(lerp(lo, hi, f), a, b);
  if (w.k === 'arch') hbar(1.95, a, b);
  if (w.lattice) { const lb = 0.34, sp = 0.085, t = 0.018;
    for (let z = a + sp; z < b - 0.01; z += sp) { if (z < a + lb || z > b - lb) vbar(z, lo, hi, t); else { vbar(z, lo, lo + lb, t); vbar(z, hi - lb, hi, t); } }
    for (let y = lo + sp; y < hi - 0.01; y += sp) { if (y < lo + lb || y > hi - lb) hbar(y, a, b, t); else { hbar(y, a, a + lb, t); hbar(y, b - lb, b, t); } }
    vbar(a + lb, lo + lb, hi - lb, 0.03); vbar(b - lb, lo + lb, hi - lb, 0.03); hbar(lo + lb, a + lb, b - lb, 0.03); hbar(hi - lb, a + lb, b - lb, 0.03); }
  const glass = mesh(new THREE.ShapeGeometry(new THREE.Shape(in_winPts(w.k, fw).map((p) => new THREE.Vector2(p[0], p[1])))).rotateY(-Math.PI / 2), std(0xd8e4ea, 0.05, 0, { transparent: true, opacity: 0.07, depthWrite: false }), { cast: false, receive: false, pos: [X, 0, 0] });
  g.add(glass);
  // interior sill
  g.add(mesh(new THREE.BoxGeometry(0.34, 0.035, z1 - z0 + 0.12), w.sill || fm, { pos: [-in_W - 0.07, y0 - 0.0175, (z0 + z1) / 2] }));
  // exterior backdrop (sky + view), unlit, no shadows
  const ext = mesh(new THREE.PlaneGeometry(9, 4.5), new THREE.MeshBasicMaterial({ map: in_extTex(S.ext || 'garden'), color: C(0xffffff).multiplyScalar(1.25) }), { cast: false, receive: false, pos: [-7, 1.5, -3.5], rot: [0, Math.PI / 2, 0] });
  scene.add(g, ext);
}

// ---------- furniture ----------
function in_sofa(F) {
  const g = new THREE.Group(), L = F.L ?? 2.2, D = F.D ?? 0.92, sh = F.sh ?? 0.44, bh = F.bh ?? 0.82, aw = F.aw ?? 0.2, ah = F.ah ?? 0.62, r = F.r ?? 0.035, n = F.n ?? 3, lh = F.lh ?? 0.12, ch = F.ch ?? 0.15, bt = F.bt ?? 0.2;
  const fab = F.fab, body = F.body || fab, armM = F.armM || body, backM = F.backM || body, lm = F.legM, z0 = -D / 2;
  if (F.leg === 'plinth') g.add(mesh(in_rb(L - 0.12, lh, D - 0.12, 0.004), lm, { pos: [0, lh / 2, 0] }));
  else if (F.leg) for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * (L / 2 - 0.07), z = sz * (D / 2 - 0.07); let m;
    if (F.leg === 'taper') { m = mesh(memo('in_tleg' + lh, () => new THREE.CylinderGeometry(0.026, 0.013, lh, 12).translate(0, -lh / 2, 0)), lm, { pos: [x, lh, z] }); m.rotation.set(-sz * 0.16, 0, sx * 0.16); }
    else if (F.leg === 'bun') m = mesh(memo('in_bun', () => new THREE.SphereGeometry(0.05, 16, 10).scale(1, 0.85, 1)), lm, { pos: [x, 0.042, z] });
    else if (F.leg === 'turned') m = mesh(memo('in_turn' + lh, () => in_lathe([[0.014, 0], [0.02, 0.02], [0.03, lh * 0.5], [0.022, lh * 0.72], [0.032, lh * 0.9], [0.034, lh], [0, lh]], 20)), lm, { pos: [x, 0, z] });
    else if (F.leg === 'block') m = mesh(in_rb(0.06, lh, 0.06, 0.006), lm, { pos: [x, lh / 2, z] });
    g.add(m);
  }
  const bH = sh - ch - lh;
  g.add(mesh(in_rb(L, bH, D, F.frame ? 0.008 : r), body, { pos: [0, lh + bH / 2, 0] }));
  if (F.back !== false) g.add(mesh(in_rb(L, bh - lh, bt, F.br ?? r), backM, { pos: [0, lh + (bh - lh) / 2, z0 + bt / 2] }));
  for (const s of [-1, 1]) {
    if (F.arm === 'roll') { const hh = ah - lh - 0.09; g.add(mesh(in_rb(aw, hh, D, r), armM, { pos: [s * (L / 2 - aw / 2), lh + hh / 2, 0] })); g.add(mesh(memo('in_roll' + D, () => new THREE.CylinderGeometry(0.105, 0.105, D, 28).rotateX(Math.PI / 2)), armM, { pos: [s * (L / 2 - aw / 2 + 0.025), ah - 0.09, 0] })); }
    else if (F.arm === 'board') g.add(mesh(in_rb(0.045, ah - lh, D + 0.02, 0.008), armM, { pos: [s * (L / 2 + 0.0225), lh + (ah - lh) / 2, 0] }));
    else if (F.arm !== 'none') g.add(mesh(in_rb(aw, ah - lh, D, F.ar ?? r), armM, { pos: [s * (L / 2 - aw / 2), lh + (ah - lh) / 2, 0] }));
  }
  const iw = L - 2 * (F.arm === 'board' || F.arm === 'none' ? 0 : aw), cw = iw / n, cd = D - bt;
  for (let i = 0; i < n; i++) { let geo = in_rb(cw - 0.012, ch, cd - 0.01, F.cr ?? 0.045); if (F.lumpy) geo = in_lumpy(geo.clone(), F.lumpy, 4, i); g.add(mesh(geo, F.seatM || fab, { pos: [-iw / 2 + cw * (i + 0.5), sh - ch / 2, z0 + bt + cd / 2] })); }
  if (F.bc !== false) { const nb = F.nb ?? n, bw2 = iw / nb, hh = F.bch ?? 0.42; for (let i = 0; i < nb; i++) { let geo = in_rb(bw2 - 0.012, hh, 0.17, F.cr2 ?? 0.06); if (F.lumpy) geo = in_lumpy(geo.clone(), F.lumpy, 4, i + 5); const m = mesh(geo, F.bcM || fab, { pos: [-iw / 2 + bw2 * (i + 0.5), sh + hh / 2 - 0.03, z0 + bt + 0.075] }); m.rotation.x = -0.13; g.add(m); } }
  for (const [mat, side, sz, tilt] of F.pillows || []) { const m = mesh(in_rb(sz ?? 0.44, sz ?? 0.44, 0.14, 0.06), mat, { pos: [side * (iw / 2 - 0.26), sh + 0.21, z0 + bt + 0.24] }); m.rotation.set(-0.28, -side * 0.18, side * (tilt ?? 0.12)); g.add(m); }
  F.extra?.(g, { L, D, sh, iw, z0, bt, ah, aw });
  g.position.set(in_SX, 0, in_Z0 + 0.03 + D / 2);
  return g;
}
const in_pot = (g, prof, mat, soil = 0x3a2c22) => { const top = prof[prof.length - 1]; g.add(mesh(in_lathe(prof, 36), mat)); g.add(mesh(new THREE.CircleGeometry(top[0] * 0.94, 24).rotateX(-Math.PI / 2), std(soil, 1), { pos: [0, top[1] - 0.035, 0] })); return top[1] - 0.03; };
const in_PLANT = {
  fig() { const g = new THREE.Group(), top = in_pot(g, [[0, 0], [0.17, 0], [0.19, 0.02], [0.2, 0.42], [0.185, 0.42]], std(0xefede8, 0.45)), bark = std(0x6b5a48, 0.85), r = rng(5), M = [];
    in_rod(g, bark, [0, top, 0], [0.03, 1.15, 0.02], 0.022, 0.016); in_rod(g, bark, [0.03, 1.15, 0.02], [-0.02, 1.8, 0], 0.016, 0.009); in_rod(g, bark, [0.02, 1.0, 0.01], [0.26, 1.42, 0.12], 0.012, 0.008);
    for (let i = 0; i < 34; i++) { const y = 0.95 + r() * 0.88, yaw = r() * TAU, out = 0.04 + r() * 0.14; M.push(in_lm(V3(Math.cos(yaw) * out, y, Math.sin(yaw) * out), V3(Math.cos(yaw), 0.5 + r() * 0.9, Math.sin(yaw)), 0.3 + r() * 0.1, 0.24 + r() * 0.06, (r() - 0.5) * 0.8)); }
    g.add(in_inst(in_leafG(-0.12), in_leafM('fig'), M)); return g; },
  monstera() { const g = new THREE.Group(), top = in_pot(g, [[0, 0], [0.2, 0], [0.24, 0.38], [0.25, 0.4]], std(0x8c8a86, 0.9)), stem = std(0x4d6b32, 0.7), r = rng(8), M = [];
    for (let i = 0; i < 11; i++) { const yaw = i / 11 * TAU + r() * 0.4, rad = 0.2 + r() * 0.35, y = top + 0.4 + r() * 0.6, e = [Math.cos(yaw) * rad, y, Math.sin(yaw) * rad]; in_rod(g, stem, [0, top, 0], e, 0.012, 0.008, 6); M.push(in_lm(V3(...e), V3(Math.cos(yaw), -0.1 + r() * 0.6, Math.sin(yaw)), 0.46 + r() * 0.12, 0.46 + r() * 0.1, (r() - 0.5) * 0.6)); }
    g.add(in_inst(in_leafG(-0.1), in_leafM('mon'), M)); return g; },
  olive() { const g = new THREE.Group(), top = in_pot(g, [[0, 0], [0.16, 0], [0.24, 0.36], [0.26, 0.38], [0.25, 0.4]], std(0xb2643f, 0.85)), bark = std(0x7a6e60, 0.9), r = rng(12), M = [];
    in_rod(g, bark, [0, top, 0], [0.06, 0.95, 0.02], 0.035, 0.028, 8); in_rod(g, bark, [0.06, 0.95, 0.02], [-0.02, 1.3, 0], 0.028, 0.02, 8);
    const tip = (p, d, depth) => { if (depth > 1) return; for (let i = 0; i < 16; i++) { const dd = V3((r() - 0.5) * 2, (r() - 0.2) * 1.4, (r() - 0.5) * 2).normalize(); M.push(in_lm(p.clone().add(V3((r() - 0.5) * 0.16, (r() - 0.5) * 0.12, (r() - 0.5) * 0.16)), dd, 0.07 + r() * 0.03, 0.022, r() * 3)); } };
    for (let i = 0; i < 3; i++) in_branch(g, bark, V3(-0.02, 1.25, 0), V3((r() - 0.5) * 1.2, 1, (r() - 0.5) * 1.2).normalize(), 0.3, 0.016, 3, r, tip);
    g.add(in_inst(in_leafG(-0.05), in_leafM('olive'), M)); return g; },
  dried() { const g = new THREE.Group(), vm = std(0x4f463d, 0.95, 0, { normalMap: in_fabN('leather', 2), normalScale: in_V2(1.5) }), r = rng(21);
    g.add(mesh(in_lumpy(in_lathe([[0, 0], [0.13, 0], [0.22, 0.15], [0.24, 0.3], [0.17, 0.48], [0.07, 0.6], [0.08, 0.66]], 36), 0.03, 6, 2), vm));
    const br = std(0x3b2d22, 0.9); for (let i = 0; i < 3; i++) in_branch(g, br, V3(0, 0.62, 0), V3((r() - 0.5) * 0.9, 1, (r() - 0.5) * 0.9).normalize(), 0.42, 0.012, 4, r);
    return g; },
  enk() { const g = new THREE.Group(), r = rng(31), M = []; g.add(mesh(in_lathe([[0, 0], [0.11, 0], [0.12, 0.05], [0.12, 0.62], [0.105, 0.64]], 36), std(0xe4dccb, 0.5)));
    const br = std(0x5a4636, 0.85), tip = (p, d, depth) => { if (depth > 0) return; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; M.push(in_lm(p, V3(Math.cos(a), 0.5 + r() * 0.5, Math.sin(a)), 0.07, 0.035, r())); } };
    for (let i = 0; i < 3; i++) in_branch(g, br, V3(0, 0.62, 0), V3((r() - 0.5) * 0.8, 1, (r() - 0.5) * 0.8).normalize(), 0.42, 0.012, 3, r, tip);
    g.add(in_inst(in_leafG(0.1), in_leafM('enk'), M)); return g; },
  bamboo() { const g = new THREE.Group(), r = rng(41), M = [], cm = std(0x7f8f3a, 0.5), nm = std(0x6a7430, 0.6);
    g.add(mesh(in_rb(0.46, 0.36, 0.38, 0.01), std(0x2a2420, 0.6), { pos: [0, 0.18, 0] }));
    for (let i = 0; i < 7; i++) { const x = (r() - 0.5) * 0.3, z = (r() - 0.5) * 0.24, H = 1.6 + r() * 0.6, lean = V3((r() - 0.5) * 0.12, 1, (r() - 0.5) * 0.12).normalize(), top = V3(x, 0.36, z).addScaledVector(lean, H);
      in_rod(g, cm, [x, 0.36, z], top.toArray(), 0.016, 0.012, 8); for (let s = 0.3; s < H; s += 0.32) { const p = V3(x, 0.36, z).addScaledVector(lean, s); g.add(mesh(memo('in_node', () => new THREE.CylinderGeometry(0.018, 0.018, 0.012, 8)), nm, { pos: p.toArray() })); }
      for (let k = 0; k < 22; k++) { const p = V3(x, 0.36, z).addScaledVector(lean, H * (0.45 + r() * 0.55)), a = r() * TAU; M.push(in_lm(p, V3(Math.cos(a), -0.2 - r() * 0.5, Math.sin(a)), 0.16 + r() * 0.05, 0.03, r())); } }
    g.add(in_inst(in_leafG(-0.05), in_leafM('bam'), M)); return g; },
  snake() { const g = new THREE.Group(), r = rng(51), M = [], wd = in_woodM([0.36, 0.22, 0.14], 'walnut');
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; in_rod(g, wd, [Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2], [Math.cos(a) * 0.12, 0.22, Math.sin(a) * 0.12], 0.012, 0.018); }
    g.add(mesh(in_lathe([[0, 0.2], [0.15, 0.2], [0.18, 0.5], [0.17, 0.5]], 32), std(0xe9e3d6, 0.4)));
    for (let i = 0; i < 15; i++) { const a = r() * TAU, o = r() * 0.1; M.push(in_lm(V3(Math.cos(a) * o, 0.46, Math.sin(a) * o), V3(Math.cos(a) * 0.18, 1, Math.sin(a) * 0.18), 0.55 + r() * 0.35, 0.075, r() * 3)); }
    g.add(in_inst(in_leafG(-0.04), in_leafM('snake'), M)); return g; },
  palm() { const g = new THREE.Group(), r = rng(61), M = [], top = in_pot(g, [[0, 0], [0.12, 0], [0.13, 0.08], [0.24, 0.3], [0.22, 0.42], [0.25, 0.46]], std(0xf1eee8, 0.25));
    const st = std(0x5d6a36, 0.7); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + r() * 0.3, b = V3(Math.cos(a) * 0.05, top + 0.25 + r() * 0.35, Math.sin(a) * 0.05); in_rod(g, st, [0, top, 0], b.toArray(), 0.012, 0.009, 6); M.push(in_lm(b, V3(Math.cos(a), 1.3 + r() * 0.6, Math.sin(a)), 0.95 + r() * 0.2, 0.55, 0)); }
    g.add(in_inst(in_leafG(-0.5), in_leafM('palm'), M)); return g; },
  pampas() { const g = new THREE.Group(), r = rng(71); g.add(mesh(in_lathe([[0, 0], [0.12, 0], [0.22, 0.14], [0.21, 0.32], [0.08, 0.46], [0.07, 0.52], [0.085, 0.54]], 40), std(0xece3d4, 0.4)));
    const st = std(0xc9b48e, 0.8), pl = phys({ color: 0xe6d6b8, roughness: 1, sheen: 1, sheenRoughness: 0.5, sheenColor: C(0xfff4de) });
    for (let i = 0; i < 9; i++) { const a = r() * TAU, l = 0.15 + r() * 0.25, H = 1.05 + r() * 0.5, e = V3(Math.cos(a) * l, H, Math.sin(a) * l), d = e.clone().sub(V3(0, 0.52, 0)).normalize(); in_rod(g, st, [0, 0.52, 0], e.toArray(), 0.005, 0.004, 5);
      const p = mesh(memo('in_plume', () => in_lumpy(new THREE.SphereGeometry(1, 18, 14).scale(0.06, 0.24, 0.06), 0.02, 14)), pl); p.position.copy(e).addScaledVector(d, 0.18); p.quaternion.setFromUnitVectors(V3(0, 1, 0), d); g.add(p); }
    return g; },
  cactus() { const g = new THREE.Group(); g.add(mesh(in_rb(0.4, 0.42, 0.4, 0.01), std(0x9a9894, 0.85), { pos: [0, 0.21, 0] }));
    const cm = std(0x4d6650, 0.7), col = (x, z, H) => { const geo = new THREE.CylinderGeometry(0.075, 0.08, H, 32, 12).translate(0, H / 2, 0), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const px = p.getX(i), pz = p.getZ(i), y = p.getY(i), a = Math.atan2(pz, px), k = (1 + 0.1 * Math.cos(a * 8)) * (y > H - 0.07 ? Math.sqrt(Math.max(0.05, 1 - ((y - H + 0.07) / 0.07) ** 2)) : 1); p.setX(i, px * k); p.setZ(i, pz * k); } geo.computeVertexNormals(); g.add(mesh(geo, cm, { pos: [x, 0.4, z] })); };
    col(0, 0, 1.4); col(0.1, 0.07, 0.95); col(-0.09, 0.05, 0.62); return g; },
};
const in_TABLE = {
  oak(M) { const g = new THREE.Group(); in_add(g, new THREE.CylinderGeometry(0.46, 0.46, 0.034, 56), M.wood, 0, 0.42, 0); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; in_rod(g, M.wood, [Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4], [Math.cos(a) * 0.3, 0.405, Math.sin(a) * 0.3], 0.014, 0.022); }
    in_add(g, in_rb(0.28, 0.035, 0.2, 0.004), std(0x9aa3a6, 0.8), -0.1, 0.455, 0.05, 0, 0.3); in_add(g, in_rb(0.24, 0.03, 0.17, 0.004), std(0xd9cfbf, 0.8), -0.1, 0.488, 0.05, 0, 0.45); in_add(g, new THREE.CylinderGeometry(0.04, 0.04, 0.09, 24), std(0xf2efe9, 0.3), 0.16, 0.482, -0.1); return g; },
  muji(M) { const g = new THREE.Group(); in_add(g, in_rb(1.1, 0.03, 0.55, 0.006), M.wood, 0, 0.345, 0); in_add(g, in_rb(1.02, 0.02, 0.5, 0.004), M.wood, 0, 0.1, 0); for (const x of [-0.52, 0.52]) for (const z of [-0.24, 0.24]) in_add(g, in_rb(0.035, 0.33, 0.035, 0.004), M.wood, x, 0.165, z);
    const lb = in_M.fab(0xcfc3ab, 'linen', 0.8); in_add(g, in_rb(0.3, 0.13, 0.32, 0.01), lb, -0.3, 0.175, 0); in_add(g, in_rb(0.3, 0.13, 0.32, 0.01), lb, 0.05, 0.175, 0);
    in_add(g, in_rb(0.36, 0.015, 0.24, 0.006), std(0x8b6a48, 0.6), 0.2, 0.368, 0.02); g.add(mesh(in_lathe([[0, 0], [0.05, 0], [0.075, 0.04], [0.07, 0.08], [0.03, 0.1], [0.035, 0.11], [0, 0.11]], 28), std(0x6f6a62, 0.5), { pos: [0.16, 0.375, 0.02] })); in_add(g, new THREE.CylinderGeometry(0.03, 0.026, 0.05, 20), std(0xe9e4da, 0.4), 0.3, 0.4, 0.04); return g; },
  wabi(M) { const g = new THREE.Group(); g.add(mesh(in_lumpy(new RoundedBoxGeometry(1.0, 0.34, 0.62, 6, 0.07), 0.035, 2.5, 3), M.wood, { pos: [0, 0.17, 0] }));
    g.add(mesh(in_lumpy(in_lathe([[0.001, 0], [0.08, 0.005], [0.14, 0.05], [0.16, 0.1], [0.15, 0.1], [0.12, 0.05], [0.001, 0.02]], 30), 0.012, 8), std(0x2f2a25, 0.9), { pos: [-0.18, 0.34, 0.02] })); return g; },
  steel(M) { const g = new THREE.Group(), mt = in_M.metal(0x26272a, 0.55); in_add(g, in_rb(1.2, 0.05, 0.62, 0.006), M.wood, 0, 0.42, 0); for (const x of [-0.56, 0.56]) for (const z of [-0.27, 0.27]) in_add(g, new THREE.BoxGeometry(0.035, 0.395, 0.035), mt, x, 0.1975, z);
    for (const z of [-0.27, 0.27]) in_add(g, new THREE.BoxGeometry(1.12, 0.03, 0.03), mt, 0, 0.09, z); for (const x of [-0.56, 0.56]) in_add(g, new THREE.BoxGeometry(0.03, 0.03, 0.54), mt, x, 0.09, 0);
    in_add(g, in_rb(0.3, 0.02, 0.22, 0.003), std(0x2f2f2f, 0.7), -0.25, 0.455, 0.05, 0, 0.2); in_add(g, in_rb(0.3, 0.02, 0.22, 0.003), std(0xb3412e, 0.7), -0.24, 0.475, 0.04, 0, 0.35); in_add(g, new THREE.CylinderGeometry(0.14, 0.14, 0.02, 32), in_M.metal(0x8d8f92, 0.3), 0.25, 0.455, -0.05); return g; },
  kidney(M) { const g = new THREE.Group(), P = []; for (let i = 0; i < 64; i++) { const t = i / 64 * TAU; P.push([0.62 * Math.cos(t), 0.29 * Math.sin(t) * (1 + 0.28 * Math.cos(t)) - 0.05 * Math.cos(2 * t)]); }
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(P.map((p) => new THREE.Vector2(...p))), { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3 }).rotateX(-Math.PI / 2); g.add(mesh(geo, M.wood, { pos: [0, 0.39, 0] }));
    for (const [x, z] of [[-0.42, -0.12], [-0.42, 0.12], [0.42, -0.1], [0.42, 0.1]]) in_rod(g, M.wood, [x * 1.12, 0, z * 1.5], [x, 0.39, z], 0.012, 0.022);
    g.add(mesh(in_lathe([[0.001, 0], [0.05, 0], [0.12, 0.05], [0.13, 0.08], [0.12, 0.08], [0.04, 0.012], [0.001, 0.012]], 32), std(0xc4622d, 0.35), { pos: [0.18, 0.428, 0] })); in_add(g, new THREE.CylinderGeometry(0.02, 0.02, 0.22, 12), in_M.metal(0xc8a24e, 0.3), -0.25, 0.53, 0.02); return g; },
  chinese(M) { const g = new THREE.Group(); in_add(g, in_rb(1.15, 0.05, 0.6, 0.006), M.wood, 0, 0.425, 0); for (const x of [-0.53, 0.53]) for (const z of [-0.25, 0.25]) in_add(g, in_rb(0.045, 0.4, 0.045, 0.004), M.wood, x, 0.2, z);
    for (const z of [-0.26, 0.26]) in_add(g, new THREE.BoxGeometry(1.03, 0.06, 0.02), M.wood, 0, 0.37, z); for (const x of [-0.54, 0.54]) in_add(g, new THREE.BoxGeometry(0.02, 0.06, 0.48), M.wood, x, 0.37, 0);
    in_add(g, in_rb(0.42, 0.02, 0.26, 0.006), M.wood, 0, 0.46, 0); const cel = std(0x9fb8a6, 0.2); g.add(mesh(in_lathe([[0.001, 0], [0.045, 0], [0.07, 0.04], [0.06, 0.08], [0.025, 0.095], [0.03, 0.11], [0.001, 0.11]], 28), cel, { pos: [0, 0.47, 0] }));
    for (const x of [-0.13, 0.13]) in_add(g, new THREE.CylinderGeometry(0.025, 0.018, 0.035, 18), cel, x, 0.488, 0.03); in_add(g, in_rb(0.16, 0.06, 0.12, 0.008), std(0xa8322a, 0.35), 0.4, 0.48, -0.05); return g; },
  marble(M) { const g = new THREE.Group(), gold = in_M.metal(0xc9a45a, 0.28), T = in_marbleT(); in_add(g, new THREE.CylinderGeometry(0.55, 0.55, 0.03, 64).scale(1, 1, 0.6), std(0xffffff, 0.15, 0, { map: T.map }), 0, 0.43, 0);
    for (const [x, z] of [[-0.38, -0.18], [-0.38, 0.18], [0.38, -0.18], [0.38, 0.18]]) in_rod(g, gold, [x * 1.05, 0, z * 1.05], [x, 0.415, z], 0.008, 0.012); in_add(g, new THREE.TorusGeometry(0.42, 0.008, 8, 64).rotateX(Math.PI / 2).scale(1, 1, 0.5), gold, 0, 0.12, 0);
    in_add(g, in_rb(0.3, 0.04, 0.22, 0.004), std(0x5b6f7e, 0.7), -0.22, 0.465, 0.03, 0, 0.25); in_add(g, in_rb(0.26, 0.03, 0.2, 0.004), std(0xd9c7b5, 0.7), -0.22, 0.5, 0.03, 0, 0.1); g.add(mesh(in_lathe([[0.001, 0], [0.04, 0], [0.06, 0.08], [0.03, 0.16], [0.04, 0.18]], 24), std(0xf1eee8, 0.2), { pos: [0.22, 0.445, -0.02] }));
    const pe = std(0xe8b4b4, 0.8); for (let i = 0; i < 5; i++) in_add(g, new THREE.SphereGeometry(0.045, 12, 10), pe, 0.22 + Math.cos(i * 1.3) * 0.05, 0.66 + (i % 2) * 0.03, -0.02 + Math.sin(i * 1.3) * 0.05); return g; },
  rattan(M) { const g = new THREE.Group(); in_add(g, new THREE.CylinderGeometry(0.44, 0.4, 0.4, 48, 1, true), in_M.rattan(), 0, 0.2, 0); in_add(g, new THREE.CylinderGeometry(0.46, 0.46, 0.035, 48), M.wood, 0, 0.415, 0);
    g.add(mesh(in_lathe([[0.001, 0], [0.06, 0], [0.15, 0.06], [0.17, 0.1], [0.16, 0.1], [0.06, 0.012], [0.001, 0.012]], 32), std(0x2f5f9a, 0.25), { pos: [0.05, 0.432, 0] })); const lm = std(0xf2cf3a, 0.5); for (let i = 0; i < 5; i++) in_add(g, new THREE.SphereGeometry(0.045, 14, 10).scale(1, 0.85, 1), lm, 0.05 + Math.cos(i * 1.26) * 0.07, 0.49 + (i === 4 ? 0.05 : 0), Math.sin(i * 1.26) * 0.07); return g; },
  cloud(M) { const g = new THREE.Group(), pill = (r, h) => in_lathe([[0.001, 0], [r - 0.06, 0], [r - 0.01, 0.02], [r, 0.06], [r, h - 0.06], [r - 0.01, h - 0.02], [r - 0.06, h], [0.001, h]], 56);
    g.add(mesh(pill(0.46, 0.36), std(0xefe5d6, 0.45), { pos: [-0.12, 0, 0] })); g.add(mesh(pill(0.28, 0.27), std(0xe2c9ac, 0.5), { pos: [0.44, 0, 0.2] })); in_add(g, new THREE.CylinderGeometry(0.05, 0.05, 0.12, 24), std(0xf6f0e6, 0.7), -0.15, 0.42, 0.05); return g; },
  slab(M) { const g = new THREE.Group(); in_add(g, new THREE.BoxGeometry(1.2, 0.3, 0.55), std(0xd7d6d2, 0.55), 0, 0.15, 0); g.add(mesh(in_lathe([[0.001, 0], [0.05, 0], [0.09, 0.06], [0.08, 0.06], [0.001, 0.01]], 32), std(0x1d1d1d, 0.4), { pos: [0.3, 0.3, 0] })); return g; },
};
// lamps: return { g, L: light pos (local), i, c }
const in_LAMP = {
  tripod(M) { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.3; in_rod(g, M.wood, [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], [0, 1.28, 0], 0.016, 0.012); } in_rod(g, M.wood, [0, 1.2, 0], [0, 1.38, 0], 0.012);
    in_add(g, new THREE.CylinderGeometry(0.22, 0.22, 0.3, 48, 1, true), in_M.glow(0xfff1dd, 1.1), 0, 1.5, 0); return { g, L: [0, 1.46, 0], i: 2.2 }; },
  paper(M) { const g = new THREE.Group(), rib = memo('in_rib', () => canvasTex(64, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(150,130,100,.5)'; for (let y = 0; y < h; y += 9) c.fillRect(0, y, w, 2); }));
    g.add(mesh(in_lathe(Array.from({ length: 21 }, (_, i) => { const t = i / 20; return [0.21 * Math.sin(Math.PI * t) + 0.02, 0.82 + 0.72 * t]; }), 40), in_M.glow(0xffe9c8, 1.5, rib)));
    in_rod(g, in_M.metal(0x2a2a2a, 0.5), [0, 0.02, 0], [0, 0.84, 0], 0.007); in_add(g, new THREE.CylinderGeometry(0.12, 0.12, 0.02, 32), in_M.metal(0x2a2a2a, 0.5), 0, 0.01, 0); return { g, L: [0, 1.18, 0], i: 2.6 }; },
  linen(M) { const g = new THREE.Group(); g.add(mesh(in_lumpy(new THREE.CylinderGeometry(0.16, 0.18, 0.06, 28), 0.02, 6), std(0x5a534b, 0.95), { pos: [0, 0.03, 0] })); in_rod(g, std(0x2e2620, 0.8), [0, 0.06, 0], [0.03, 1.36, 0], 0.012, 0.009);
    in_add(g, new THREE.CylinderGeometry(0.11, 0.25, 0.32, 40, 1, true), in_M.glow(0xf3e2c4, 0.9), 0.03, 1.46, 0); return { g, L: [0.03, 1.4, 0], i: 1.8 }; },
  spot(M) { const g = new THREE.Group(), mt = in_M.metal(0x1f1f21, 0.5); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.4; in_rod(g, mt, [Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34], [0, 1.15, 0], 0.012, 0.012); }
    const head = new THREE.Group(); head.position.set(0, 1.28, 0); head.rotation.set(0.55, -0.6, 0); head.add(mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.3, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x1f1f21, roughness: 0.45, metalness: 1, side: THREE.DoubleSide }), { rot: [Math.PI / 2, 0, 0] }));
    head.add(mesh(new THREE.CircleGeometry(0.115, 32), in_M.glow(0xfff0d8, 2.2), { pos: [0, 0, 0.13], cast: false })); g.add(head); in_rod(g, mt, [0, 1.15, 0], [0, 1.28, 0], 0.014); return { g, L: [-0.08, 1.2, 0.12], i: 1.8 }; },
  brass(M) { const g = new THREE.Group(), br = in_M.metal(0xc9a24e, 0.3); in_add(g, new THREE.CylinderGeometry(0.15, 0.16, 0.03, 40), std(0xece8e0, 0.3), 0, 0.015, 0); in_rod(g, br, [0, 0.03, 0], [0, 1.3, 0], 0.01); in_rod(g, br, [0, 1.3, 0], [-0.16, 1.48, 0.1], 0.008);
    const sh = mesh(new THREE.CylinderGeometry(0.05, 0.2, 0.24, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0x5d6232, roughness: 0.5, side: THREE.DoubleSide }), { pos: [-0.2, 1.43, 0.12], rot: [0.35, 0, 0.5] }); g.add(sh);
    g.add(mesh(new THREE.SphereGeometry(0.05, 16, 12), in_M.glow(0xffe2b0, 3), { pos: [-0.2, 1.41, 0.12], cast: false })); return { g, L: [-0.22, 1.33, 0.15], i: 2.2 }; },
  lantern(M) { const g = new THREE.Group(); in_add(g, in_rb(0.3, 0.04, 0.3, 0.004), M.wood, 0, 0.02, 0); in_rod(g, M.wood, [0, 0.04, 0], [0, 1.12, 0], 0.016);
    in_add(g, new THREE.BoxGeometry(0.28, 0.42, 0.28), in_M.glow(0xffe6c0, 1.2), 0, 1.35, 0); for (const x of [-0.15, 0.15]) for (const z of [-0.15, 0.15]) in_add(g, new THREE.BoxGeometry(0.025, 0.48, 0.025), M.wood, x, 1.35, z);
    for (const y of [1.12, 1.35, 1.58]) { in_add(g, new THREE.BoxGeometry(0.32, 0.02, 0.012), M.wood, 0, y, 0.145); in_add(g, new THREE.BoxGeometry(0.012, 0.02, 0.32), M.wood, 0.145, y, 0); in_add(g, new THREE.BoxGeometry(0.32, 0.02, 0.012), M.wood, 0, y, -0.145); in_add(g, new THREE.BoxGeometry(0.012, 0.02, 0.32), M.wood, -0.145, y, 0); }
    in_add(g, in_rb(0.36, 0.03, 0.36, 0.006), M.wood, 0, 1.6, 0); return { g, L: [0, 1.35, 0], i: 2.2 }; },
  column(M) { const g = new THREE.Group(), br = in_M.metal(0xc6a25a, 0.25); g.add(mesh(in_lathe([[0.001, 0], [0.16, 0], [0.16, 0.03], [0.08, 0.06], [0.05, 0.14], [0.02, 0.2], [0.018, 1.0], [0.04, 1.08], [0.02, 1.14], [0.016, 1.36], [0.001, 1.36]], 32), br));
    const pl = memo('in_pleat', () => canvasTex(256, 32, (c, w, h) => { for (let x = 0; x < w; x += 8) { c.fillStyle = (x / 8) % 2 ? '#fff' : '#d9cfc2'; c.fillRect(x, 0, 8, h); } }));
    in_add(g, new THREE.CylinderGeometry(0.14, 0.24, 0.32, 64, 1, true), in_M.glow(0xfff0dc, 1.1, pl), 0, 1.5, 0); return { g, L: [0, 1.45, 0], i: 2.2 }; },
  rattan(M) { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.3; in_rod(g, M.wood, [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], [0, 1.25, 0], 0.016, 0.012); }
    const T = in_rattanT(); g.add(mesh(in_lathe([[0.04, 1.62], [0.12, 1.6], [0.2, 1.52], [0.25, 1.38], [0.26, 1.3]].reverse(), 40), std(0xffffff, 0.8, 0, { map: T.map, emissive: C(0xffc27a), emissiveMap: T.map, emissiveIntensity: 0.9, side: THREE.DoubleSide }))); return { g, L: [0, 1.42, 0], i: 2.2 }; },
  globe(M) { const g = new THREE.Group(), cr = std(0xeee5d6, 0.5); in_add(g, new THREE.CylinderGeometry(0.17, 0.18, 0.05, 40), cr, 0, 0.025, 0); in_add(g, new THREE.CylinderGeometry(0.1, 0.12, 0.05, 40), cr, 0, 0.075, 0); in_rod(g, cr, [0, 0.1, 0], [0, 1.2, 0], 0.018);
    in_add(g, new THREE.SphereGeometry(0.19, 40, 28), in_M.glow(0xfff4e6, 1.4), 0, 1.38, 0); return { g, L: [0, 1.38, 0], i: 2.4 }; },
  linear(M) { const g = new THREE.Group(), bk = in_M.metal(0x1c1c1c, 0.5); in_add(g, new THREE.BoxGeometry(0.26, 0.012, 0.26), bk, 0, 0.006, 0); in_add(g, new THREE.BoxGeometry(0.03, 1.7, 0.03), bk, 0, 0.86, 0); in_add(g, new THREE.BoxGeometry(0.012, 1.5, 0.004), in_M.glow(0xfff2e0, 2.6), 0, 0.95, 0.017); return { g, L: [0, 1.0, 0.1], i: 1.4 }; },
};
const in_CHAIR = {
  pouf(M) { const g = new THREE.Group(); g.add(mesh(in_lathe([[0.001, 0], [0.27, 0], [0.3, 0.04], [0.31, 0.2], [0.3, 0.36], [0.27, 0.4], [0.001, 0.41]], 48), in_M.fab(0xcdc6b9, 'knit', 1.2, 0.4, 4))); return g; },
  bean(M) { const g = new THREE.Group(), geo = new THREE.SphereGeometry(1, 40, 30), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y < -0.55) y = -0.55 - (y + 0.55) * 0.08; y -= 0.25 * Math.max(0, y) * (1 - Math.abs(x)); p.setXYZ(i, x * 0.42, y * 0.36, z * 0.4); }
    geo.computeVertexNormals(); g.add(mesh(in_lumpy(geo, 0.03, 4), in_M.fab(0xc4b79d, 'linen', 0.8), { pos: [0, 0.2, 0] })); return g; },
  stump(M) { const g = new THREE.Group(); g.add(mesh(in_lumpy(new THREE.CylinderGeometry(0.19, 0.22, 0.42, 28, 4), 0.025, 5), std(0x5a4838, 0.95), { pos: [0, 0.21, 0] }));
    const ring = memo('in_ring', () => canvasTex(256, 256, (c, w) => { c.fillStyle = '#b9a284'; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(110,85,60,.5)'; for (let r = 6; r < 128; r += 7) { c.lineWidth = 2; c.beginPath(); c.arc(128 + Math.sin(r) * 3, 128, r, 0, TAU); c.stroke(); } c.strokeStyle = 'rgba(50,40,30,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(128, 128); c.lineTo(250, 160); c.stroke(); }));
    g.add(mesh(new THREE.CircleGeometry(0.185, 28).rotateX(-Math.PI / 2), std(0xffffff, 0.9, 0, { map: ring }), { pos: [0, 0.425, 0] })); return g; },
  tolix(M) { const g = new THREE.Group(), mt = in_M.metal(0x2d2f31, 0.5); in_add(g, new THREE.CylinderGeometry(0.19, 0.17, 0.035, 36), mt, 0, 0.46, 0); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) in_rod(g, mt, [x * 0.22, 0, z * 0.22], [x * 0.13, 0.45, z * 0.13], 0.012, 0.012); in_add(g, new THREE.TorusGeometry(0.19, 0.008, 8, 48).rotateX(Math.PI / 2), mt, 0, 0.16, 0); return g; },
  lounge(M) { const g = new THREE.Group(), cu = in_M.fab(0x6b6b35, 'weave', 0.6); for (const s of [-1, 1]) { in_rod(g, M.wood, [s * 0.32, 0, 0.3], [s * 0.32, 0.58, 0.26], 0.014, 0.022); in_rod(g, M.wood, [s * 0.32, 0, -0.3], [s * 0.32, 0.8, -0.42], 0.014, 0.022); in_add(g, in_rb(0.05, 0.03, 0.66, 0.01), M.wood, s * 0.32, 0.58, -0.04); }
    in_add(g, in_rb(0.6, 0.12, 0.56, 0.04), cu, 0, 0.36, 0, -0.08); in_add(g, in_rb(0.6, 0.5, 0.11, 0.04), cu, 0, 0.62, -0.32, -0.3); in_add(g, in_rb(0.66, 0.04, 0.5, 0.004), M.wood, 0, 0.27, 0); return g; },
  quanyi(M) { const g = new THREE.Group(), w = M.wood; in_add(g, in_rb(0.58, 0.045, 0.48, 0.006), w, 0, 0.48, 0); for (const [x, z] of [[-0.26, 0.21], [0.26, 0.21], [-0.26, -0.21], [0.26, -0.21]]) in_add(g, in_rb(0.035, 0.48, 0.035, 0.004), w, x, 0.24, z);
    for (const [x, z] of [[-0.26, 0.21], [0.26, 0.21]]) in_add(g, in_rb(0.025, 0.22, 0.025, 0.004), w, x, 0.6, z);
    const P = [[-0.27, 0.71, 0.27], [-0.3, 0.74, 0.02], [-0.22, 0.85, -0.22], [0, 0.9, -0.28], [0.22, 0.85, -0.22], [0.3, 0.74, 0.02], [0.27, 0.71, 0.27]].map((p) => V3(...p));
    g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 60, 0.018, 8), w)); in_add(g, new THREE.BoxGeometry(0.18, 0.4, 0.02), w, 0, 0.7, -0.25, -0.12);
    for (const s of [-1, 1]) in_rod(g, w, [s * 0.24, 0.5, -0.2], [s * 0.22, 0.85, -0.22], 0.014); in_add(g, in_rb(0.5, 0.04, 0.42, 0.015), in_M.velvet(0xa8322a), 0, 0.52, 0.01);
    for (const z of [0.21]) in_add(g, new THREE.BoxGeometry(0.52, 0.02, 0.02), w, 0, 0.08, z); return g; },
  medallion(M) { const g = new THREE.Group(), pw = std(0xe8e0cf, 0.45), gold = in_M.metal(0xc9a45a, 0.3), vel = in_M.velvet(0x6d8296);
    for (const [x, z] of [[-0.24, 0.2], [0.24, 0.2], [-0.22, -0.2], [0.22, -0.2]]) g.add(mesh(in_lathe([[0.012, 0], [0.018, 0.05], [0.026, 0.3], [0.035, 0.4], [0.03, 0.42]], 16), pw, { pos: [x, 0, z] }));
    in_add(g, in_rb(0.58, 0.1, 0.5, 0.03), vel, 0, 0.46, 0); in_add(g, in_rb(0.6, 0.05, 0.52, 0.01), pw, 0, 0.405, 0);
    const back = new THREE.Group(); back.position.set(0, 0.86, -0.23); back.rotation.x = -0.12; back.add(mesh(new THREE.TorusGeometry(0.22, 0.022, 10, 48).scale(1, 1.3, 1), pw)); back.add(mesh(new THREE.SphereGeometry(0.21, 32, 16).scale(1, 1.3, 0.12), vel)); back.add(mesh(new THREE.TorusGeometry(0.22, 0.006, 6, 48).scale(1, 1.3, 1), gold, { pos: [0, 0, 0.02] })); g.add(back);
    for (const s of [-1, 1]) in_rod(g, pw, [s * 0.2, 0.46, -0.22], [s * 0.16, 0.6, -0.24], 0.02); return g; },
  rattan(M) { const g = new THREE.Group(), rt = in_M.rattan(); in_add(g, new THREE.CylinderGeometry(0.4, 0.36, 0.62, 40, 1, true, Math.PI * 0.42, Math.PI * 1.16), rt, 0, 0.74, 0); in_add(g, new THREE.CylinderGeometry(0.36, 0.32, 0.12, 40), rt, 0, 0.38, 0);
    in_add(g, new THREE.CylinderGeometry(0.33, 0.33, 0.08, 40), in_M.fab(0xf1ede4, 'linen', 0.6), 0, 0.48, 0.02); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) in_rod(g, std(0x9b7a4e, 0.7), [x * 0.26, 0, z * 0.26], [x * 0.22, 0.33, z * 0.22], 0.015); in_add(g, new THREE.TorusGeometry(0.25, 0.01, 8, 40).rotateX(Math.PI / 2), std(0x9b7a4e, 0.7), 0, 0.12, 0); return g; },
  teddy(M) { const g = new THREE.Group(); g.add(mesh(in_lathe([[0.001, 0], [0.3, 0], [0.34, 0.05], [0.36, 0.2], [0.34, 0.36], [0.28, 0.42], [0.001, 0.43]], 56), in_M.fab(0xe6d8c3, 'boucle', 1.4, 0.6, 5))); return g; },
  cube(M) { const g = new THREE.Group(); in_add(g, in_rb(0.44, 0.38, 0.44, 0.012), in_M.fab(0xaeadaa, 'weave', 0.4), 0, 0.19, 0); return g; },
};
function in_artPiece(A) {
  const g = new THREE.Group(), W = 1.1, H = 0.75, fw = A.fw ?? 0.03, fd = A.fd ?? 0.035, fm = A.fm, tex = in_artTex(A.k), img = std(0xffffff, A.r ?? 0.8, 0, { map: tex });
  if (A.fr === 'canvas') { g.add(mesh(new THREE.BoxGeometry(W, H, 0.04), [fm, fm, fm, fm, img, fm], { pos: [0, 0, 0.02] })); }
  else {
    const bar = (w, h, x, y) => g.add(mesh(in_rb(w, h, fd, A.fr === 'gold' ? 0.012 : 0.002, 2), fm, { pos: [x, y, fd / 2] }));
    bar(W, fw, 0, H / 2 - fw / 2); bar(W, fw, 0, -H / 2 + fw / 2); bar(fw, H - 2 * fw, -W / 2 + fw / 2, 0); bar(fw, H - 2 * fw, W / 2 - fw / 2, 0);
    if (A.fr === 'gold') { const k = fw + 0.014; for (const [w, h, x, y] of [[W - 2 * fw, 0.014, 0, H / 2 - k + 0.007], [W - 2 * fw, 0.014, 0, -H / 2 + k - 0.007], [0.014, H - 2 * fw, -W / 2 + k - 0.007, 0], [0.014, H - 2 * fw, W / 2 - k + 0.007, 0]]) g.add(mesh(new THREE.BoxGeometry(w, h, 0.02), fm, { pos: [x, y, fd - 0.01] })); }
    const m = A.mat ?? 0, iw = W - 2 * fw, ih = H - 2 * fw;
    if (m) g.add(mesh(new THREE.PlaneGeometry(iw, ih), std(A.matC ?? 0xf4f1ea, 0.9), { pos: [0, 0, 0.008], cast: false }));
    g.add(mesh(new THREE.PlaneGeometry(iw - 2 * m, ih - 2 * m), img, { pos: [0, 0, 0.01], cast: false }));
  }
  g.position.set(in_SX, A.y ?? 1.62, in_Z0 + 0.002); return g;
}
function in_rug(Rg) {
  const tex = in_rugTex(Rg.k), mat = phys({ color: 0xffffff, map: tex, roughness: 0.95, sheen: 0.5, sheenRoughness: 0.8, sheenColor: C(0xffffff), normalMap: in_fabN(Rg.nk || 'weave', 24), normalScale: in_V2(Rg.ns ?? 0.7) });
  if (Rg.blob) { const P = []; for (let i = 0; i < 72; i++) { const t = i / 72 * TAU, r = 1 + 0.08 * Math.sin(3 * t + 0.5) + 0.05 * Math.sin(5 * t + 1.3); P.push(new THREE.Vector2(Math.cos(t) * 1.35 * r, Math.sin(t) * 0.98 * r)); }
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(P), { depth: 0.02, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.008, bevelSegments: 2 }).rotateX(-Math.PI / 2); tex.repeat.set(1 / 2.9, 1 / 2.2); tex.offset.set(0.5, 0.5);
    mat.normalMap = in_fabN('boucle', 1); return mesh(geo, mat, { pos: [in_SX, 0, -0.85], cast: false }); }
  return mesh(in_rb(2.7, 0.014, 2.0, 0.005, 2), mat, { pos: [in_SX, 0.007, -0.85], cast: false });
}

// ---------- the room ----------
function in_room(S) {
  const scene = new THREE.Scene(); scene.environment = roomEnv(); scene.environmentIntensity = S.env ?? 0.3; scene.background = C(0x1c1b1a);
  const WT = in_wallTex(S.wall), wallM = std(0xffffff, S.wall.r ?? 0.92, 0, { map: WT.map, normalMap: WT.nrm, normalScale: in_V2(S.wall.ns ?? 1) });
  let backM = wallM; if (S.wallBack) { const T2 = in_wallTex(S.wallBack); backM = std(0xffffff, 0.92, 0, { map: T2.map, normalMap: T2.nrm, normalScale: in_V2(1) }); }
  const R4 = (a0, a1, b0, b1) => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
  scene.add(mesh(in_extr(R4(-in_W - 0.3, in_W + 0.3, -0.01, in_H + 0.1), [], 0.2).translate(0, 0, in_Z0 - 0.2), backM));
  scene.add(mesh(in_extr(R4(in_Z0 - 0.3, in_Z1 + 0.3, -0.01, in_H + 0.1), [in_winPts(S.win.k)], 0.26).rotateY(-Math.PI / 2).translate(-in_W, 0, 0), wallM));
  scene.add(mesh(in_extr(R4(-in_Z1 - 0.3, -in_Z0 + 0.3, -0.01, in_H + 0.1), [], 0.2).rotateY(Math.PI / 2).translate(in_W, 0, 0), wallM));
  scene.add(mesh(new THREE.BoxGeometry(2 * in_W + 0.6, in_H + 0.2, 0.2), wallM, { pos: [0, in_H / 2, in_Z1 + 0.1] }));
  scene.add(mesh(new THREE.BoxGeometry(2 * in_W + 0.8, 0.2, in_Z1 - in_Z0 + 0.8), std(S.ceil ?? 0xf1efea, 0.95), { pos: [0, in_H + 0.1, (in_Z0 + in_Z1) / 2] }));
  // PT 20:07: same lounge, now an indoor pool hall — a plunge pool is cut into the floor at the front right (same in all 10 styles)
  const FT = in_floorTex(S.floor), floorM = std(0xffffff, S.floor.r ?? 0.55, 0, { map: FT.map, normalMap: FT.nrm, normalScale: in_V2(0.6) });
  const PX = 1.1, PZ0 = -0.35, PZ1 = 2.3, PD = -1.3;
  const fpc = (x0, x1, z0, z1) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2), P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i), -P.getZ(i)); return mesh(g, floorM, { cast: false }); };
  scene.add(fpc(-in_W - 0.2, PX, in_Z0 - 0.2, in_Z1 + 0.2), fpc(PX, in_W + 0.2, in_Z0 - 0.2, PZ0), fpc(PX, in_W + 0.2, PZ1, in_Z1 + 0.2));
  const PT_ = [[0xc9d6da, 0xe8e4dc], [0x5d6366, 0xc9a77c], [0xb9ab98, 0xcbbfae], [0x8e8c88, 0x77756f], [0x2f8a88, 0xd9cdb8], [0x2f3a36, 0x4a4744], [0xdfe6e8, 0xeeeae4], [0x2a62a8, 0xf1ede4], [0xe9dcc6, 0xf2e9da], [0xe7ebec, 0xf0f0ee]][S.j ?? 0];
  const tileT = memo('in_ptile', () => canvasTex(512, 512, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); const r = rng(5); for (let i = 0; i < 16; i++) for (let k = 0; k < 16; k++) { const v = 228 + r() * 27; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(i * 32 + 1.5, k * 32 + 1.5, 29, 29); } }, { repeat: true }));
  const tileM = std(PT_[0], S.j === 2 || S.j === 3 ? 0.7 : 0.18, 0, { map: tileT }), copeM = std(PT_[1], 0.5);
  const pb = (m, x0, y0, z0, x1, y1, z1) => mesh(arUV(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)), m, { cast: false });
  scene.add(pb(tileM, PX - 0.05, PD, PZ0, PX, 0, PZ1), pb(tileM, PX, PD, PZ0 - 0.05, in_W, 0, PZ0), pb(tileM, PX, PD, PZ1, in_W, 0, PZ1 + 0.05), pb(tileM, PX, PD - 0.05, PZ0, in_W, PD, PZ1),
    pb(copeM, PX - 0.22, 0, PZ0 - 0.22, PX, 0.025, PZ1 + 0.22), pb(copeM, PX, 0, PZ0 - 0.22, in_W, 0.025, PZ0), pb(copeM, PX, 0, PZ1, in_W, 0.025, PZ1 + 0.22));
  const water = mesh(new THREE.PlaneGeometry(in_W - PX, PZ1 - PZ0).rotateX(-Math.PI / 2), rd_waterMat(), { pos: [(PX + in_W) / 2, rd_K.wy, (PZ0 + PZ1) / 2], cast: false });
  const chromeM = std(0xeeeeee, 0.1, 1.0), lad = new THREE.Group();
  for (const z of [0.55, 1.0]) { lad.add(mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.5, 12), chromeM, { pos: [PX + 0.1, -0.2, z] }), mesh(new THREE.TorusGeometry(0.16, 0.022, 10, 20, Math.PI / 2), chromeM, { pos: [PX - 0.06, 0.55, z], rot: [0, 0, Math.PI / 2] }), mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.55, 12), chromeM, { pos: [PX - 0.22, 0.28, z] })); }
  scene.add(water, lad);
  if (S.base !== false) { const bm = std(S.base?.c ?? 0xf3f1ec, 0.6), bh = S.base?.h ?? 0.1; scene.add(mesh(new THREE.BoxGeometry(2 * in_W, bh, 0.015), bm, { pos: [0, bh / 2, in_Z0 + 0.0075] }), mesh(new THREE.BoxGeometry(0.015, bh, in_Z1 - in_Z0), bm, { pos: [-in_W + 0.0075, bh / 2, (in_Z0 + in_Z1) / 2] })); }
  in_window(scene, S);
  const M = { wood: S.woodM };
  scene.add(S.sofa());
  scene.add(in_rug(S.rug));
  const tb = in_TABLE[S.table](M); tb.position.set(in_SX, 0, -0.8); scene.add(tb);
  const lp = in_LAMP[S.lamp](M); lp.g.position.set(1.22, 0, -2.0); scene.add(lp.g);
  const pl = in_PLANT[S.plant](); pl.position.set(-2.12, 0, -1.98); scene.add(pl);
  const ch = in_CHAIR[S.chair](M); ch.position.set(-1.72, 0, 0.5); ch.rotation.y = Math.PI / 2 + 0.25; scene.add(ch);
  scene.add(in_artPiece(S.art));
  S.extra?.(scene, M);
  // light: afternoon sun through the window + window fill + floor bounce + the lamp + soft env
  const sun = dir(0xffdcb0, S.sun ?? 4.6, [-7.5, 4.6, -2.8], { target: [-0.5, 0, -0.4], shadow: true, radius: 3, size: 5.6, mapSize: 2048, bias: -0.0004 });
  const lamp = new THREE.PointLight(0xffa860, S.lampI ?? lp.i, 0, 2); lamp.position.set(1.22 + lp.L[0], lp.L[1], -2.0 + lp.L[2]);
  addAll(scene, sun, lamp, area(0xdfe8f4, S.fill ?? 5, 2.0, 1.85, [-in_W - 0.02, 1.47, -0.55], [0, 1.47, -0.55]), area(0xffd8ae, S.bounce ?? 1.6, 2.4, 1.6, [-0.6, 0.03, -0.1], [-0.6, 2, -0.1]), new THREE.HemisphereLight(0xe2e9f1, 0x8a7a66, S.hemi ?? 0.28));
  const camera = cam(56, [2.2, 1.45, 3.02], [-0.75, 0.8, -1.5]);
  return { scene, camera, target: V3(-0.95, 1.02, -1.7), tech: ['程序化 PBR 貼圖（牆面、地板、地毯、布紋與木紋法線）', '窗光：平行光陰影穿過窗框 + 窗口面光源補光 + 地面反彈面光（近似 GI）'],
    post: (comp, o, w, h) => { const p = new GTAOPass(o.scene, o.camera, w, h); p.updateGtaoMaterial({ radius: 0.4, distanceExponent: 1, thickness: 1.5, scale: 1.2, samples: 16 }); p.updatePdMaterial({ radius: 4, rings: 2, samples: 12 }); p.blendIntensity = 0.8; comp.addPass(p); } };
}
// extras
function in_mould(g, mat, axis, a0, a1, y0, y1, t = 0.024) {
  const add = (u, y, w, h) => g.add(axis === 'z' ? mesh(new THREE.BoxGeometry(w, h, t), mat, { pos: [u, y, in_Z0 + t / 2] }) : mesh(new THREE.BoxGeometry(t, h, w), mat, { pos: [-in_W + t / 2, y, u] }));
  add((a0 + a1) / 2, y0, a1 - a0 + t, t); add((a0 + a1) / 2, y1, a1 - a0 + t, t); add(a0, (y0 + y1) / 2, t, y1 - y0); add(a1, (y0 + y1) / 2, t, y1 - y0);
}
function in_underWin(sc, mat, open) { const g = new THREE.Group(), z0 = -1.42, z1 = 0.32, x = -in_W + 0.2, L = z1 - z0;
  if (open) { for (const y of [0.02, 0.42]) in_add(g, new THREE.BoxGeometry(0.38, 0.025, L), mat, x, y, (z0 + z1) / 2); for (let i = 0; i <= 4; i++) in_add(g, new THREE.BoxGeometry(0.38, 0.4, 0.02), mat, x, 0.225, z0 + i * L / 4); const lb = in_M.fab(0xd2c6ae, 'linen', 0.8); for (let i = 0; i < 4; i++) if (i !== 2) in_add(g, in_rb(0.32, 0.3, L / 4 - 0.06, 0.012), lb, x + 0.01, 0.185, z0 + (i + 0.5) * L / 4); else for (let k = 0; k < 6; k++) in_add(g, new THREE.BoxGeometry(0.26, 0.24 - k * 0.01, 0.025), std([0xe9e4d9, 0xb7aa92, 0x8e8778][k % 3], 0.8), x, 0.155, z0 + 2 * L / 4 + 0.08 + k * 0.05); }
  else { in_add(g, new THREE.BoxGeometry(0.42, 0.36, L), mat, x + 0.02, 0.2, (z0 + z1) / 2); in_add(g, new THREE.BoxGeometry(0.38, 0.02, L - 0.04), std(0x111111, 0.9), x, 0.01, (z0 + z1) / 2); for (let i = 1; i < 3; i++) in_add(g, new THREE.BoxGeometry(0.005, 0.34, 0.004), std(0x8c8c8a, 0.8), x + 0.232, 0.2, z0 + i * L / 3); }
  sc.add(g); }

const in_SS = () => memo('in_styles', () => [
  { // 北歐風
    p: [['牆面', '白色乳膠漆'], ['地板', '淺色橡木直拼'], ['沙發', '灰色織布、錐形橡木腳'], ['點綴', '羊毛針織毯、琴葉榕、三腳木燈']],
    wall: { k: 'paint', c: [0.93, 0.93, 0.915] }, floor: { k: 'plank', c: [0.8, 0.68, 0.53], v: 0.07, g: 0.22, pw: 0.18, pl: 1.2, r: 0.55 }, ext: 'garden',
    win: { k: 'rect', fw: 0.055, m: std(0xf4f2ee, 0.5), vz: [0.5], hy: [0.76] }, woodM: in_woodM([0.82, 0.68, 0.5], 'oakL'), rug: { k: 'nordic', nk: 'knit' }, table: 'oak', lamp: 'tripod', plant: 'fig', chair: 'pouf',
    sofa: () => in_sofa({ fab: in_M.fab(0x8b8e90, 'weave', 0.7), leg: 'taper', lh: 0.15, legM: in_woodM([0.82, 0.68, 0.5], 'oakL'), pillows: [[in_M.fab(0xe9e4da, 'knit', 1), -1], [in_M.fab(0x7f97a8, 'weave', 0.6), 1, 0.4]],
      extra: (g, o) => { const th = in_M.fab(0xf0ebe2, 'knit', 1.3, 0.4, 4); in_add(g, in_rb(0.26, 0.05, 0.75, 0.02), th, -o.L / 2 + 0.1, o.ah + 0.02, 0.05); in_add(g, in_rb(0.05, 0.42, 0.72, 0.02), th, -o.L / 2 - 0.02, o.ah - 0.18, 0.05, 0, 0, -0.08); } }),
    art: { k: 'nordic', fm: in_woodM([0.82, 0.68, 0.5], 'oakL'), fw: 0.025, mat: 0.08 } },
  { // 日式無印
    p: [['牆面', '米白乳膠漆'], ['地板', '原色白蠟木寬板'], ['沙發', '原木框架、麻布座墊，座高 38 cm'], ['點綴', '紙燈籠、黃麻地毯、懶骨頭、窗下開放收納']],
    wall: { k: 'paint', c: [0.92, 0.895, 0.845] }, floor: { k: 'plank', c: [0.79, 0.64, 0.46], v: 0.05, g: 0.18, pw: 0.24, pl: 2.4, r: 0.6 }, ext: 'garden', base: { c: 0xc9a77c, h: 0.06 },
    win: { k: 'rect', fw: 0.05, m: in_woodM([0.78, 0.62, 0.44], 'ash'), vz: [0.5] }, woodM: in_woodM([0.78, 0.62, 0.44], 'ash'), rug: { k: 'jute', nk: 'linen', ns: 1 }, table: 'muji', lamp: 'paper', plant: 'enk', chair: 'bean',
    sofa: () => in_sofa({ fab: in_M.fab(0xcdbfa5, 'linen', 0.8), body: in_woodM([0.78, 0.62, 0.44], 'ash'), frame: true, arm: 'board', aw: 0, ah: 0.55, sh: 0.38, lh: 0.06, leg: 'block', legM: in_woodM([0.78, 0.62, 0.44], 'ash'), bh: 0.4, bch: 0.4, ch: 0.13, bt: 0.06, pillows: [[in_M.fab(0xe8e2d4, 'linen', 0.8), 1, 0.42]] }),
    art: { k: 'muji', fm: in_woodM([0.78, 0.62, 0.44], 'ash'), fw: 0.022, mat: 0.11, r: 0.5 }, extra: (sc, M) => in_underWin(sc, M.wood, true) },
  { // 侘寂風
    p: [['牆面', '灰褐色微水泥，抹刀紋'], ['地板', '同色系微水泥'], ['沙發', '亞麻罩套、落地無腳、皺褶感'], ['點綴', '粗陶罐與枯枝、粗木塊茶几、樹樁凳']],
    wall: { k: 'micro', c: [0.66, 0.6, 0.53], ns: 1.4 }, floor: { k: 'conc', c: [0.52, 0.47, 0.42], v: 0.08, r: 0.7 }, ext: 'garden', base: false, sun: 4.2, env: 0.24, ceil: 0xd9d2c8,
    win: { k: 'rect', fw: 0.04, m: std(0x3a3029, 0.7), vz: [0.62], sill: std(0x8f857a, 0.9) }, woodM: in_woodM([0.36, 0.28, 0.21], 'oldoak', 0.85, 0.4), rug: { k: 'wabi', nk: 'linen', ns: 1.2 }, table: 'wabi', lamp: 'linen', plant: 'dried', chair: 'stump',
    sofa: () => in_sofa({ fab: in_M.fab(0xb5a996, 'linen', 1.1, 0.3, 6), lh: 0.0, r: 0.07, cr: 0.07, cr2: 0.08, lumpy: 0.03, sh: 0.42, bh: 0.78, ah: 0.58, aw: 0.22, pillows: [[in_M.fab(0x7d6f60, 'linen', 1), -1, 0.46]] }),
    art: { k: 'wabi', fr: 'canvas', fm: std(0xcfc1aa, 0.9), r: 0.95 } },
  { // 工業風
    p: [['牆面', '清水紅磚，灰白勾縫'], ['窗', '黑鐵格子窗'], ['沙發', '焦糖色皮革拉扣、捲扶手'], ['點綴', '金屬吊燈、外露風管、鐵件茶几、舊波斯毯']],
    wall: { k: 'brick', c: [0, 0, 0], ns: 1 }, floor: { k: 'conc', c: [0.55, 0.55, 0.54], v: 0.12, r: 0.32 }, ext: 'city', base: false, ceil: 0x6d6c6a,
    win: { k: 'rect', fw: 0.05, m: in_M.metal(0x1d1e20, 0.55), vz: [0.25, 0.5, 0.75], hy: [0.2, 0.4, 0.6, 0.8], bw: 0.028, sill: std(0x6c6b68, 0.8) }, woodM: in_woodM([0.42, 0.3, 0.2], 'reclaim', 0.7, 0.45), rug: { k: 'persian' }, table: 'steel', lamp: 'spot', plant: 'monstera', chair: 'tolix',
    sofa: () => in_sofa({ fab: in_M.leather(0x7a3f1d), backM: in_M.leather(0x7a3f1d, true), armM: in_M.leather(0x7a3f1d, true), arm: 'roll', ah: 0.74, bh: 0.76, leg: 'bun', lh: 0.08, legM: std(0x2a1a10, 0.5), bc: false, r: 0.03, cr: 0.03, ch: 0.14, bt: 0.22 }),
    art: { k: 'industrial', fm: in_M.metal(0x1d1e20, 0.5), fw: 0.02, mat: 0.07, r: 0.4 },
    extra: (sc) => { const gm = in_M.metal(0x8f9396, 0.45), bk = in_M.metal(0x1f2022, 0.45); sc.add(mesh(new THREE.CylinderGeometry(0.15, 0.15, 2 * in_W, 32).rotateZ(Math.PI / 2), gm, { pos: [0, in_H - 0.22, -1.85] })); for (let x = -2.2; x < 2.6; x += 1.1) sc.add(mesh(new THREE.TorusGeometry(0.153, 0.012, 6, 32).rotateY(Math.PI / 2), gm, { pos: [x, in_H - 0.22, -1.85] }));
      const pd = new THREE.Group(); pd.position.set(in_SX, 1.62, -0.8); pd.add(mesh(in_lathe([[0.03, 0.26], [0.05, 0.24], [0.08, 0.16], [0.18, 0.06], [0.24, 0]], 40), new THREE.MeshStandardMaterial({ color: 0x1f2022, roughness: 0.4, metalness: 1, side: THREE.DoubleSide }))); pd.add(mesh(new THREE.SphereGeometry(0.05, 16, 12), in_M.glow(0xffd9a0, 3), { pos: [0, 0.06, 0], cast: false })); in_rod(pd, bk, [0, 0.26, 0], [0, in_H - 1.62, 0], 0.004); sc.add(pd);
      const pl = new THREE.PointLight(0xffb070, 1.6, 0, 2); pl.position.set(in_SX, 1.6, -0.8); sc.add(pl); } },
  { // 中古世紀現代
    p: [['牆面', '橄欖綠主牆 + 暖白側牆'], ['地板', '胡桃木直拼'], ['沙發', '芥末黃、錐形外八胡桃木腳、細扶手'], ['點綴', '腰果形茶几、黃銅燈、幾何掛畫、腳架盆器']],
    wall: { k: 'paint', c: [0.92, 0.89, 0.83] }, wallBack: { k: 'paint', c: [0.45, 0.47, 0.32] }, floor: { k: 'plank', c: [0.42, 0.27, 0.17], v: 0.1, g: 0.3, pw: 0.12, pl: 0.8, r: 0.45 }, ext: 'garden', base: { c: 0x4a2f1d, h: 0.08 },
    win: { k: 'rect', fw: 0.05, m: in_woodM([0.4, 0.25, 0.15], 'walnut'), vz: [0.333, 0.667], hy: [0.3] }, woodM: in_woodM([0.4, 0.25, 0.15], 'walnut'), rug: { k: 'mcm' }, table: 'kidney', lamp: 'brass', plant: 'snake', chair: 'lounge',
    sofa: () => in_sofa({ fab: in_M.fab(0xc8962e, 'weave', 0.6), leg: 'taper', lh: 0.2, legM: in_woodM([0.4, 0.25, 0.15], 'walnut'), aw: 0.07, ah: 0.56, bh: 0.8, r: 0.02, cr: 0.03, n: 1, nb: 3, bch: 0.36, ch: 0.13, pillows: [[in_M.fab(0xc4622d, 'weave', 0.6), -1, 0.4], [in_M.fab(0x6b6b35, 'weave', 0.6), 1, 0.4]] }),
    art: { k: 'mcm', fm: in_woodM([0.4, 0.25, 0.15], 'walnut'), fw: 0.03, mat: 0 } },
  { // 新中式
    p: [['牆面', '暖白牆 + 深色木格柵對稱'], ['窗', '深色木格窗'], ['沙發', '深木框架、墨綠絨座墊、朱紅抱枕'], ['點綴', '圈椅、茶具、山水畫、竹、木燈籠']],
    wall: { k: 'paint', c: [0.91, 0.89, 0.85] }, floor: { k: 'tile', T: 2.4, s: [0.6, 0.6], gw: 0.004, c: [0.44, 0.45, 0.44], c2: [0.5, 0.5, 0.48], gc: [0.22, 0.22, 0.22], v: 0.05, mo: 0.15, r: 0.45 }, ext: 'bamboo', base: { c: 0x2a1a12, h: 0.1 },
    win: { k: 'rect', fw: 0.06, m: in_woodM([0.2, 0.12, 0.08], 'rose', 0.5), lattice: true }, woodM: in_woodM([0.2, 0.12, 0.08], 'rose', 0.5), rug: { k: 'chinese' }, table: 'chinese', lamp: 'lantern', plant: 'bamboo', chair: 'quanyi',
    sofa: () => { const wd = in_woodM([0.2, 0.12, 0.08], 'rose', 0.5); return in_sofa({ fab: in_M.velvet(0x2f4a3e), body: wd, backM: wd, frame: true, arm: 'board', armM: wd, aw: 0, ah: 0.62, bh: 0.86, bt: 0.05, br: 0.006, leg: 'block', lh: 0.12, legM: wd, ch: 0.09, sh: 0.45, bc: false, pillows: [[in_M.velvet(0xa8322a), -1, 0.38, 0], [in_M.velvet(0xa8322a), 1, 0.38, 0]] }); },
    art: { k: 'chinese', fm: in_woodM([0.2, 0.12, 0.08], 'rose', 0.5), fw: 0.025, mat: 0.07, matC: 0xd9ccb0, r: 0.9 },
    extra: (sc, M) => { for (const cx of [-1.62, 0.92]) { for (let x = cx - 0.33; x <= cx + 0.33; x += 0.075) sc.add(mesh(new THREE.BoxGeometry(0.03, 2.5, 0.04), M.wood, { pos: [x, 1.3, in_Z0 + 0.02] })); sc.add(mesh(new THREE.BoxGeometry(0.72, 0.05, 0.05), M.wood, { pos: [cx, 2.55, in_Z0 + 0.025] })); } } },
  { // 法式古典
    p: [['牆面', '白色護牆板 + 石膏線板'], ['地板', '人字拼橡木'], ['沙發', '藍灰絲絨拉扣、捲扶手、金色車旋腳'], ['點綴', '金框油畫、大理石茶几、燭台吊燈、垂地窗簾']],
    wall: { k: 'paint', c: [0.95, 0.94, 0.92] }, floor: { k: 'herr', c: [0.68, 0.48, 0.29], v: 0.08, g: 0.25, pw: 0.09, n: 6, r: 0.38 }, ext: 'paris', base: { c: 0xf1eee7, h: 0.16 },
    win: { k: 'rect', fw: 0.06, m: std(0xf3f1ec, 0.45), vz: [0.5], hy: [0.25, 0.5, 0.75], bw: 0.03, sill: in_M.metal(0xe8e3da, 0.2) }, woodM: in_woodM([0.68, 0.48, 0.29], 'oakH'), rug: { k: 'aubusson' }, table: 'marble', lamp: 'column', plant: 'palm', chair: 'medallion',
    sofa: () => in_sofa({ fab: in_M.velvet(0x6d8296), backM: in_M.velvet(0x6d8296, true), arm: 'roll', aw: 0.2, ah: 0.66, bh: 0.88, leg: 'turned', lh: 0.16, legM: in_M.metal(0xc9a45a, 0.28), bc: false, r: 0.04, cr: 0.05, ch: 0.13 }),
    art: { k: 'french', fr: 'gold', fm: in_M.metal(0xc29a4e, 0.32), fw: 0.08, fd: 0.06, r: 0.5 },
    extra: (sc) => { const mw = std(0xf6f4ef, 0.5), g = new THREE.Group();
      for (const [a, b] of [[-2.45, -1.4], [-1.2, 0.5], [0.7, 2.45]]) { in_mould(g, mw, 'z', a, b, 1.08, 2.5); in_mould(g, mw, 'z', a, b, 0.24, 0.8); }
      in_mould(g, mw, 'x', -2.25, -1.75, 1.08, 2.5); in_mould(g, mw, 'x', 0.7, 2.9, 1.08, 2.5); in_mould(g, mw, 'x', 0.7, 2.9, 0.24, 0.8);
      g.add(mesh(new THREE.BoxGeometry(2 * in_W, 0.05, 0.04), mw, { pos: [0, 0.92, in_Z0 + 0.02] }));
      for (const [w, h, d, y] of [[0.06, 0.06, 0.06, in_H - 0.03], [0.03, 0.03, 0.09, in_H - 0.075]]) { g.add(mesh(new THREE.BoxGeometry(2 * in_W, h, d), mw, { pos: [0, y, in_Z0 + d / 2] })); g.add(mesh(new THREE.BoxGeometry(d, h, in_Z1 - in_Z0), mw, { pos: [-in_W + d / 2, y, (in_Z0 + in_Z1) / 2] })); }
      const cm = in_M.velvet(0xe3d8c6), br = in_M.metal(0xc29a4e, 0.3); for (const z of [in_WIN.z0 - 0.3, in_WIN.z1 + 0.3]) { const cg = new THREE.PlaneGeometry(0.5, 2.62, 40, 1), p = cg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.035 * Math.sin(p.getX(i) * TAU * 7) + 0.02 * Math.sin(p.getX(i) * TAU * 2.3)); cg.computeVertexNormals(); g.add(mesh(cg, new THREE.MeshPhysicalMaterial({ color: 0xe3d8c6, roughness: 0.8, sheen: 1, sheenRoughness: 0.4, sheenColor: C(0xffffff), side: THREE.DoubleSide }), { pos: [-in_W + 0.1, 1.33, z], rot: [0, Math.PI / 2, 0] })); }
      g.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, in_WIN.z1 - in_WIN.z0 + 1.4, 12).rotateX(Math.PI / 2), br, { pos: [-in_W + 0.1, 2.66, (in_WIN.z0 + in_WIN.z1) / 2] }));
      const ch = new THREE.Group(); ch.position.set(in_SX, 2.12, -0.8); ch.add(mesh(in_lathe([[0.001, -0.12], [0.04, -0.08], [0.02, 0], [0.03, 0.1], [0.012, 0.2], [0.012, in_H - 2.12]], 20), br)); ch.add(mesh(new THREE.TorusGeometry(0.3, 0.01, 8, 48).rotateX(Math.PI / 2), br));
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = Math.cos(a) * 0.3, z = Math.sin(a) * 0.3; ch.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 10), std(0xf6f2ea, 0.5), { pos: [x, 0.055, z] })); ch.add(mesh(new THREE.SphereGeometry(0.018, 10, 8).scale(1, 1.6, 1), in_M.glow(0xffd59a, 3), { pos: [x, 0.115, z], cast: false })); in_rod(ch, br, [0, 0, 0], [x, 0, z], 0.006); }
      g.add(ch); sc.add(g); const pl = new THREE.PointLight(0xffc07a, 1.2, 0, 2); pl.position.set(in_SX, 2.2, -0.8); sc.add(pl); } },
  { // 地中海風
    p: [['牆面', '白色石灰灰泥，手抹不均'], ['窗', '藍色拱形木窗'], ['地板', '陶土方磚 30 cm'], ['點綴', '藤編椅與茶几、橄欖樹、深色木樑、藍白條紋毯']],
    wall: { k: 'lime', c: [0.96, 0.945, 0.91], ns: 1.5 }, floor: { k: 'tile', T: 2.4, s: [0.3, 0.3], gw: 0.008, c: [0.66, 0.34, 0.21], c2: [0.58, 0.3, 0.2], gc: [0.62, 0.56, 0.48], v: 0.08, mo: 0.3, mf: 16, wear: true, r: 0.7, str: 4 }, ext: 'sea', base: false, sun: 5.2,
    win: { k: 'arch', fw: 0.055, m: std(0x2f5f8a, 0.5), vz: [0.5], sill: std(0xf2efe8, 0.9) }, woodM: in_woodM([0.72, 0.62, 0.5], 'drift', 0.75), rug: { k: 'kilim', nk: 'weave', ns: 1 }, table: 'rattan', lamp: 'rattan', plant: 'olive', chair: 'rattan',
    sofa: () => in_sofa({ fab: in_M.fab(0xf0ebe0, 'linen', 0.8), armM: in_M.rattan(), backM: in_M.fab(0xf0ebe0, 'linen', 0.8), leg: 'block', lh: 0.1, legM: std(0x5a3d26, 0.7), r: 0.03, cr: 0.05, pillows: [[in_M.fab(0x2f5f9a, 'linen', 0.8), -1, 0.44], [in_M.fab(0xe9d9b8, 'linen', 0.8), 1, 0.42]] }),
    art: { k: 'med', fm: std(0xd8cdb8, 0.85), fw: 0.04, mat: 0 },
    extra: (sc) => { const bm = in_woodM([0.34, 0.23, 0.15], 'beam', 0.8, 0.4); for (const z of [-1.7, -0.5, 0.7, 1.9]) sc.add(mesh(new THREE.BoxGeometry(2 * in_W, 0.18, 0.15), bm, { pos: [0, in_H - 0.09, z] })); } },
  { // 奶油風
    p: [['牆面', '奶白藝術塗料'], ['窗', '圓角窗框'], ['沙發', '燕麥色泰迪絨、雲朵圓弧'], ['點綴', '圓潤奶油茶几、球形燈、不規則毛毯、蒲葦']],
    wall: { k: 'plaster', c: [0.94, 0.905, 0.85] }, floor: { k: 'plank', c: [0.84, 0.74, 0.62], v: 0.04, g: 0.12, pw: 0.2, pl: 1.2, r: 0.5 }, ext: 'garden', base: { c: 0xeee6d9, h: 0.08 },
    win: { k: 'round', fw: 0.05, m: std(0xf1ebe1, 0.5), sill: std(0xece4d8, 0.6) }, woodM: in_woodM([0.84, 0.74, 0.62], 'cream'), rug: { k: 'cream', blob: true }, table: 'cloud', lamp: 'globe', plant: 'pampas', chair: 'teddy',
    sofa: () => in_sofa({ fab: in_M.fab(0xece3d5, 'boucle', 1.4, 0.6, 5), leg: 'plinth', lh: 0.03, legM: std(0xd9cfbf, 0.8), r: 0.13, cr: 0.07, cr2: 0.12, aw: 0.32, ah: 0.6, ar: 0.15, bt: 0.3, br: 0.14, bh: 0.8, n: 2, nb: 2, bch: 0.36, ch: 0.17, D: 0.98, pillows: [[in_M.fab(0xe2c9ac, 'boucle', 1.2, 0.6, 3), 1, 0.4]] }),
    art: { k: 'cream', fm: std(0xf3ede4, 0.6), fw: 0.03, mat: 0.06, matC: 0xf6f1e9 } },
  { // 現代極簡
    p: [['牆面', '純白平塗'], ['地板', '淺灰大板磚 120 × 60'], ['沙發', '低背 65 cm、直角線條、內縮踢腳'], ['點綴', '無把手窗下收納、線性燈、單株柱狀仙人掌']],
    wall: { k: 'paint', c: [0.945, 0.945, 0.94] }, floor: { k: 'tile', T: 2.4, s: [1.2, 0.6], gw: 0.0025, c: [0.73, 0.73, 0.72], gc: [0.5, 0.5, 0.5], v: 0.03, mo: 0.05, mf: 6, r: 0.22, str: 2 }, ext: 'garden', base: { c: 0x2a2a2a, h: 0.012 },
    win: { k: 'rect', fw: 0.03, m: in_M.metal(0x3a3b3d, 0.5) }, woodM: std(0xd7d6d2, 0.5), rug: { k: 'minimal' }, table: 'slab', lamp: 'linear', plant: 'cactus', chair: 'cube',
    sofa: () => in_sofa({ fab: in_M.fab(0x7d7f81, 'weave', 0.4), leg: 'plinth', lh: 0.05, legM: std(0x1a1a1a, 0.8), r: 0.012, cr: 0.015, cr2: 0.015, aw: 0.16, ah: 0.5, bh: 0.65, bch: 0.26, ch: 0.14, sh: 0.4 }),
    art: { k: 'minimal', fr: 'canvas', fm: std(0xd9d8d5, 0.9), r: 0.9 }, extra: (sc) => in_underWin(sc, std(0xf3f3f1, 0.5), false) },
]);
// styles (and their baked textures) are built lazily on first card build
REG.interior = Array.from({ length: 10 }, (_, j) => ({ get p() { return in_SS()[j].p; }, m: () => in_room(Object.assign(Object.create(in_SS()[j]), { j })) }));
