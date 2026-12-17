// ---------- shared helpers (no imports here; build concatenates after the import block) ----------
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const C = (c) => new THREE.Color(c);
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, sstep = THREE.MathUtils.smoothstep;
const TAU = Math.PI * 2;
const SHARED = new Set();
const MEMO = new Map();
function memo(key, fn) {
  if (!MEMO.has(key)) { const v = fn(); MEMO.set(key, v); SHARED.add(v); if (v && v.texture) SHARED.add(v.texture); }
  return MEMO.get(key);
}
// deterministic random
function rng(seed = 1) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
// value noise / fbm on a lattice (fast enough for 512² textures)
function makeNoise(seed = 7) {
  const P = new Float32Array(512 * 512), r = rng(seed);
  for (let i = 0; i < P.length; i++) P[i] = r();
  const f = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = P[(yi & 511) * 512 + (xi & 511)], b = P[(yi & 511) * 512 + ((xi + 1) & 511)];
    const c = P[((yi + 1) & 511) * 512 + (xi & 511)], d = P[((yi + 1) & 511) * 512 + ((xi + 1) & 511)];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  f.fbm = (x, y, o = 5, g = 0.5) => { let s = 0, a = 0.5, n = 0; for (let i = 0; i < o; i++) { s += a * f(x, y); n += a; x = x * 2.03 + 17.1; y = y * 2.01 + 9.3; a *= g; } return s / n; };
  return f;
}
const N1 = makeNoise(11), N2 = makeNoise(29);

function canvas2d(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function canvasTex(w, h, draw, { srgb = true, repeat = false, aniso = 8 } = {}) {
  const [c, g] = canvas2d(w, h); draw(g, w, h, c);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = aniso;
  return t;
}
// float field -> DataTexture (grey) or normal map
function fieldTex(w, h, fn, { srgb = false, repeat = true, rgb = null } = {}) {
  const d = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (rgb) { const c = rgb(x / w, y / h); d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; }
    else { const v = clamp(fn(x / w, y / h), 0, 1) * 255; d[i] = d[i + 1] = d[i + 2] = v; }
    d[i + 3] = 255;
  }
  const t = new THREE.DataTexture(d, w, h); t.needsUpdate = true; t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function normalTex(w, h, height, strength = 2, repeat = true) {
  const H = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) H[y * w + x] = height(x / w, y / h);
  const d = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const xl = H[y * w + ((x - 1 + w) % w)], xr = H[y * w + ((x + 1) % w)];
    const yu = H[((y - 1 + h) % h) * w + x], yd = H[((y + 1) % h) * w + x];
    let nx = (xl - xr) * strength, ny = (yd - yu) * strength, nz = 1; const l = Math.hypot(nx, ny, nz);
    const i = (y * w + x) * 4; d[i] = (nx / l * 0.5 + 0.5) * 255; d[i + 1] = (ny / l * 0.5 + 0.5) * 255; d[i + 2] = (nz / l * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  const t = new THREE.DataTexture(d, w, h); t.needsUpdate = true; t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const std = (color, roughness = 0.6, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
const phys = (o) => new THREE.MeshPhysicalMaterial(o);
const basic = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
function mesh(geo, mat, { cast = true, receive = true, pos, rot, scale } = {}) {
  const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = receive;
  if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot);
  if (scale !== undefined) Array.isArray(scale) ? m.scale.set(...scale) : m.scale.setScalar(scale);
  return m;
}
function dir(color, intensity, pos, { target = [0, 0, 0], shadow = false, radius = 2, size = 4, mapSize = 1024, bias = -0.0004 } = {}) {
  const l = new THREE.DirectionalLight(color, intensity); l.position.set(...pos); l.target.position.set(...target);
  if (shadow) {
    l.castShadow = true; l.shadow.mapSize.set(mapSize, mapSize); l.shadow.radius = radius; l.shadow.bias = bias; l.shadow.normalBias = 0.02;
    const c = l.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = 0.5; c.far = 40;
  }
  l.add(l.target); l.target.position.sub(l.position); // keep target relative so groups move together
  return l;
}
function spot(color, intensity, pos, target, { angle = 0.4, pen = 0.3, shadow = true, radius = 2, decay = 1.6, dist = 0, bias = -0.0003 } = {}) {
  const l = new THREE.SpotLight(color, intensity, dist, angle, pen, decay); l.position.set(...pos);
  l.target.position.set(...target);
  if (shadow) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.radius = radius; l.shadow.bias = bias; l.shadow.normalBias = 0.02; l.shadow.camera.near = 0.5; l.shadow.camera.far = 30; }
  return l;
}
function area(color, intensity, w, h, pos, look) {
  const l = new THREE.RectAreaLight(color, intensity, w, h); l.position.set(...pos); l.lookAt(...look); return l;
}
function addAll(parent, ...objs) { for (const o of objs.flat()) if (o) { parent.add(o); if (o.target && o.isSpotLight) parent.add(o.target); } return parent; }
function cam(fov, pos, look, near = 0.05, far = 200) {
  const c = new THREE.PerspectiveCamera(fov, 4 / 3, near, far); c.position.set(...pos); c.lookAt(...look); c.userData.look = V3(...look); return c;
}
// Cyclorama: floor running toward camera, a cove, then a wall.
function cycGeo(w = 14, front = 8, wallZ = -3, R = 1.6, H = 8, segs = 40) {
  const L = front + (-wallZ - R) + Math.PI * R / 2 + (H - R);
  const g = new THREE.PlaneGeometry(w, 1, 1, segs * 3); const p = g.attributes.position;
  const fl = front + (-wallZ - R), arc = Math.PI * R / 2;
  for (let i = 0; i < p.count; i++) {
    const s = (p.getY(i) + 0.5) * L; let y, z;
    if (s < fl) { z = front - s; y = 0; }
    else if (s < fl + arc) { const a = (s - fl) / R; z = wallZ + R - Math.sin(a) * R; y = R - Math.cos(a) * R; }
    else { z = wallZ; y = R + (s - fl - arc); }
    p.setXYZ(i, p.getX(i), y, z);
  }
  g.computeVertexNormals(); return g;
}
function cyc(color = 0x8a8781, o = {}) { return mesh(memo('cyc' + JSON.stringify(o), () => cycGeo(o.w, o.front, o.wallZ, o.R, o.H)), std(color, o.rough ?? 0.92), { cast: false }); }

// Studio environment: gradient dome + soft boxes, prefiltered once.
let PMREM = null;
function pmrem() { return PMREM || (PMREM = new THREE.PMREMGenerator(R)); }
function domeScene(top, mid, bot) {
  const s = new THREE.Scene(); const g = new THREE.SphereGeometry(30, 32, 16); const col = [];
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 30; const c = y > 0 ? C(mid).lerp(C(top), y) : C(mid).lerp(C(bot), -y); col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  return s;
}
function box(s, w, h, pos, look, k, col = 0xffffff) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: C(col).multiplyScalar(k), side: THREE.DoubleSide }));
  m.position.set(...pos); m.lookAt(...look); s.add(m);
}
function studioEnv() {
  return memo('studioEnv', () => {
    const s = domeScene(0x6e7176, 0x4a4d52, 0x1c1d20);
    box(s, 10, 7, [-9, 10, 8], [0, 0, 0], 9);
    box(s, 9, 16, [13, 2, 9], [0, 0, 0], 3.2);
    box(s, 2, 14, [12, 2, -2], [0, 0, 0], 6);
    box(s, 2, 14, [-12, 2, -6], [0, 0, 0], 3.5);
    box(s, 14, 3, [0, 12, -9], [0, 0, 0], 3);
    box(s, 30, 3, [0, -6, 16], [0, 0, 0], 0.8);
    return pmrem().fromScene(s, 0.03).texture;
  });
}
function roomEnv() { return memo('roomEnv', () => pmrem().fromScene(new RoomEnvironment(), 0.04).texture); }
function flatEnv(top = 0x8c8c8c, mid = 0x7a7a7a, bot = 0x606060, key = 'flat') {
  return memo('flatEnv' + key + top + mid + bot, () => pmrem().fromScene(domeScene(top, mid, bot), 0.035).texture);
}

// --- Bust: procedural plaster head (sphere displacement), neck, shoulders, plinth ---
function headGeo() {
  return memo('headGeo', () => {
    const g = new THREE.SphereGeometry(1, 200, 150); const p = g.attributes.position; const v = V3();
    const G = (a, b, sa, sb) => Math.exp(-(a * a) / (sa * sa) - (b * b) / (sb * sb));
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const th = Math.atan2(v.x, v.z), ph = Math.asin(clamp(v.y, -1, 1)), at = Math.abs(th);
      const front = Math.max(0, Math.cos(th));
      let x = v.x * 0.75, y = v.y * 1.0, z = v.z * 0.86;
      const low = sstep(-v.y, 0.0, 0.9);
      x *= 1 - 0.3 * low; z *= 1 - 0.12 * low * (1 - front);
      if (v.z < 0) { z *= 1.1 + 0.06 * Math.max(0, v.y); }
      let r = Math.hypot(x, y, z), d = 0;
      // nose: bridge -> tip, sharp underside
      const s = clamp((0.14 - ph) / 0.38, 0, 1), w = 0.055 + 0.075 * s * s;
      d += (0.03 + 0.25 * Math.pow(s, 1.35)) * Math.exp(-(th * th) / (w * w)) * sstep(ph, -0.37, -0.26) * (1 - sstep(ph, 0.12, 0.22));
      d += 0.05 * G(at - 0.1, ph + 0.27, 0.06, 0.04) * front;            // alae
      d -= 0.085 * G(at - 0.3, ph - 0.06, 0.15, 0.085);                    // eye sockets
      d += 0.05 * G(at - 0.3, ph - 0.05, 0.085, 0.05);                     // eyeballs / lids
      d += 0.045 * G(th, ph - 0.2, 0.55, 0.06);                            // brow ridge
      d += 0.055 * G(at - 0.48, ph + 0.08, 0.14, 0.1);                     // cheekbones
      d -= 0.03 * G(at - 0.55, ph + 0.36, 0.14, 0.12);                     // cheek hollow
      d += 0.08 * G(th, ph + 0.42, 0.32, 0.17);                            // muzzle
      d += 0.035 * G(th, ph + 0.385, 0.16, 0.028);                         // upper lip
      d += 0.032 * G(th, ph + 0.47, 0.13, 0.035);                          // lower lip
      d -= 0.028 * G(th, ph + 0.43, 0.17, 0.012);                          // mouth line
      d += 0.08 * G(th, ph + 0.66, 0.2, 0.09);                             // chin
      d += 0.07 * G(at - 1.52, ph, 0.1, 0.17);                             // ears
      d -= 0.03 * G(at - 0.85, ph - 0.22, 0.16, 0.15);                     // temples
      // stylised hair cap: small rolling curls on cranium (plaster-cast feel)
      const hl = 0.4 - 0.34 * sstep(at, 0.5, 1.45);
      const hair = sstep(ph, hl - 0.03, hl + 0.07);
      const curl = Math.sin(th * 13 + ph * 4) * Math.sin(ph * 15 - th * 3) + 0.6 * Math.sin(th * 23 - ph * 7) * Math.sin(ph * 21 + th * 5);
      d += hair * (0.055 + 0.018 * curl + 0.03 * (N1.fbm(th * 4 + 9, ph * 4 + 3, 3) - 0.5));
      r += d;
      p.setXYZ(i, v.x * r, v.y * r, v.z * r);
    }
    g.computeVertexNormals(); return g;
  });
}
function bustProc(mat) {
  const g = new THREE.Group();
  const head = mesh(headGeo(), mat, { pos: [0, 0.05, 0], scale: 0.62 });
  head.rotation.x = -0.05;
  const neck = mesh(memo('neck', () => new THREE.CylinderGeometry(0.25, 0.3, 0.95, 64)), mat, { pos: [0, -0.62, -0.06], rot: [0.12, 0, 0] });
  const sh = mesh(memo('shoulder', () => { const s = new THREE.SphereGeometry(1, 96, 48, 0, TAU, 0, Math.PI / 2); s.scale(1.05, 0.5, 0.56); return s; }), mat, { pos: [0, -1.18, -0.05] });
  const cap = mesh(memo('shcap', () => new THREE.CircleGeometry(1, 96).scale(1.05, 0.56, 1).rotateX(-Math.PI / 2)), mat, { pos: [0, -1.18, -0.05] });
  cap.rotation.x = Math.PI;
  const plinth = mesh(memo('plinth', () => new RoundedBoxGeometry(1.5, 0.42, 0.95, 3, 0.03)), mat, { pos: [0, -1.4, -0.05] });
  g.add(head, neck, sh, plinth);
  g.userData.head = head;
  return g;
}
// CC0 scanned bust (Poly Haven "Marble Bust 01", Rico Cilliers) decoded from assets/05_bust.js; falls back to the procedural head
const BUST = await (async () => {
  if (typeof BUST_DATA === 'undefined') return null;
  try {
    const d = BUST_DATA, buf = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;
    const g = new THREE.BufferGeometry();
    const q = new Int16Array(buf(d.pos)), P = new Float32Array(q.length);
    for (let i = 0; i < q.length; i++) { const k = i % 3; P[i] = d.lo[k] + (q[i] + 32768) / 65535 * (d.hi[k] - d.lo[k]); }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf(d.nrm)), 3, true));
    g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(buf(d.uv)), 2, true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf(d.idx)), 1));
    g.computeBoundingSphere(); g.computeBoundingBox();
    const nmap = await new THREE.TextureLoader().loadAsync(d.nmap);
    nmap.flipY = false; nmap.anisotropy = 4; nmap.needsUpdate = true;
    SHARED.add(g); SHARED.add(nmap);
    return { geo: g, nmap };
  } catch (e) { console.warn('bust asset', e); return null; }
})();
function bust(mat) {
  if (!BUST) return bustProc(mat);
  const g = new THREE.Group();
  const pm = mat.clone();
  if (mat.isMeshStandardMaterial && !mat.normalMap) { mat.normalMap = BUST.nmap; mat.normalScale = new THREE.Vector2(1, 1); }
  const head = mesh(BUST.geo, mat);
  const plinth = mesh(memo('plinth', () => new RoundedBoxGeometry(1.5, 0.42, 0.95, 3, 0.03)), pm, { pos: [0, -1.4, -0.05] });
  g.add(head, plinth); g.userData.head = head;
  return g;
}

// --- Product slab with real chamfer: groups 0 = faces, 1 = chamfers, 2 = sides ---
function slabGeo(w = 1.5, h = 2.1, D = 0.34, r = 0.36, c = 0.085, cs = 16) {
  const pts = [], nrm = [];
  const corners = [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, Math.PI / 2], [-w / 2 + r, -h / 2 + r, Math.PI], [w / 2 - r, -h / 2 + r, Math.PI * 1.5]];
  for (const [cx, cy, a0] of corners) for (let k = 0; k <= cs; k++) { const a = a0 + (k / cs) * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); nrm.push([Math.cos(a), Math.sin(a)]); }
  const n = pts.length; const P = [], N = [], U = [], I = [];
  const per = []; let acc = 0; for (let k = 0; k < n; k++) { if (k) acc += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); per.push(acc); }
  const tot = acc + Math.hypot(pts[0][0] - pts[n - 1][0], pts[0][1] - pts[n - 1][1]);
  const s2 = Math.SQRT1_2;
  // ring layout per k: 0 chamF top,1 chamF bot,2 side top,3 side bot,4 chamB top,5 chamB bot
  const ring = (k) => {
    const [x, y] = pts[k], [nx, ny] = nrm[k], u = per[k] / tot;
    const rows = [
      [x - nx * c, y - ny * c, D / 2, nx * s2, ny * s2, s2], [x, y, D / 2 - c, nx * s2, ny * s2, s2],
      [x, y, D / 2 - c, nx, ny, 0], [x, y, -D / 2 + c, nx, ny, 0],
      [x, y, -D / 2 + c, nx * s2, ny * s2, -s2], [x - nx * c, y - ny * c, -D / 2, nx * s2, ny * s2, -s2]];
    rows.forEach((q, j) => { P.push(q[0], q[1], q[2]); N.push(q[3], q[4], q[5]); U.push(u * tot, q[2] + j * 0.0); });
  };
  for (let k = 0; k <= n; k++) ring(k % n);
  const cham = [], side = [];
  for (let k = 0; k < n; k++) { const a = k * 6, b = (k + 1) * 6; cham.push([a + 0, a + 1, b + 1, b + 0], [a + 4, a + 5, b + 5, b + 4]); side.push([a + 2, a + 3, b + 3, b + 2]); }
  // caps
  const inset = pts.map((p, k) => new THREE.Vector2(p[0] - nrm[k][0] * c, p[1] - nrm[k][1] * c));
  const tris = THREE.ShapeUtils.triangulateShape(inset, []);
  const capStart = P.length / 3;
  for (const s of [1, -1]) for (const v of inset) { P.push(v.x, v.y, s * D / 2); N.push(0, 0, s); U.push(v.x + w / 2, v.y + h / 2); }
  const faceIdx = [];
  for (const t of tris) {
    const [A, B, Cc] = t.map(j => inset[j]); const ccw = (B.x - A.x) * (Cc.y - A.y) - (B.y - A.y) * (Cc.x - A.x) > 0;
    const [i0, i1, i2] = ccw ? t : [t[0], t[2], t[1]];
    faceIdx.push(capStart + i0, capStart + i1, capStart + i2, capStart + n + i0, capStart + n + i2, capStart + n + i1);
  }
  const g = new THREE.BufferGeometry();
  const idx = [...faceIdx]; const f0 = idx.length;
  for (const q of cham) { const [a, b, cc, d] = q; idx.push(a, b, d, b, cc, d); }
  const f1 = idx.length;
  for (const q of side) { const [a, b, cc, d] = q; idx.push(a, b, d, b, cc, d); }
  g.setIndex(idx); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.addGroup(0, f0, 0); g.addGroup(f0, f1 - f0, 1); g.addGroup(f1, idx.length - f1, 2);
  return g;
}

// text on canvas helpers
function fitText(g, text, x, y, maxW, font, size) { g.font = `${font.replace('$', size)}`; let s = size; while (g.measureText(text).width > maxW && s > 6) { s -= 1; g.font = font.replace('$', s); } g.fillText(text, x, y); return s; }
const FONT = {
  sans: '"Noto Sans TC","Noto Sans CJK TC","PingFang TC","Microsoft JhengHei","Helvetica Neue",Arial,sans-serif',
  serif: '"Noto Serif TC","Noto Serif CJK TC","Songti TC","PMingLiU",Georgia,"Times New Roman",serif',
  mono: '"JetBrains Mono","SFMono-Regular",Menlo,Consolas,"Noto Sans Mono CJK TC","Liberation Mono",monospace',
};
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
// Inject a GLSL snippet into a standard/physical material's lighting result.
function inject(mat, { uniforms = {}, vertHead = '', vertBody = '', fragHead = '', fragBody = '', key = '' }) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;\n' + vertHead)
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);\n' + vertBody);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;\n' + fragHead)
      .replace('#include <opaque_fragment>', fragBody + '\n#include <opaque_fragment>');
  };
  mat.customProgramCacheKey = () => 'inj' + key;
  return mat;
}
const TIME = { value: 0 };

// ---------- helpers added for categories 03–12 ----------
// text label plane (canvas texture), height in world units
function textPlane(text, { h = 0.3, font = FONT.sans, weight = 700, color = '#111', bg = null, pad = 0.18, px = 96, emissive = false, mat = 'basic' } = {}) {
  const [c0, g0] = canvas2d(8, 8); g0.font = `${weight} ${px}px ${font}`;
  const tw = Math.ceil(g0.measureText(text).width + px * pad * 2), th = Math.ceil(px * 1.35);
  const tex = canvasTex(tw, th, (g) => {
    if (bg) { g.fillStyle = bg; roundRect(g, 0, 0, tw, th, th * 0.22); g.fill(); }
    g.font = `${weight} ${px}px ${font}`; g.fillStyle = color; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(text, tw / 2, th / 2 + px * 0.04);
  });
  const m = mat === 'basic' ? new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: !emissive })
    : std(0xffffff, 0.8, 0, { map: tex, transparent: true, alphaTest: 0.05 });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(h * tw / th, h), m); p.renderOrder = 2; return p;
}
// screen-space overlay drawn on a 2D canvas the size of the render target
function hud(draw) {
  const scene = new THREE.Scene(), camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const mat = new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, toneMapped: false });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
  let key = '', c, g, tex;
  return (w, h, t) => {
    if (key !== w + 'x' + h) {
      key = w + 'x' + h; tex?.dispose(); [c, g] = canvas2d(w, h);
      draw(g, w, h, t); tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; mat.map = tex; mat.needsUpdate = true;
    }
    const ac = R.autoClear; R.autoClear = false; R.setViewport(0, 0, w, h); R.render(scene, camera); R.autoClear = ac;
  };
}
function tag(g, text, x, y, { size = 0.035, color = '#fff', bg = 'rgba(0,0,0,.55)', align = 'left', w } = {}) {
  const s = Math.round((w || g.canvas.width) * size); g.font = `600 ${s}px ${FONT.sans}`;
  const tw = g.measureText(text).width, px = s * 0.55, bx = align === 'right' ? x - tw - px * 2 : align === 'center' ? x - tw / 2 - px : x;
  g.fillStyle = bg; roundRect(g, bx, y, tw + px * 2, s * 1.6, s * 0.4); g.fill();
  g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(text, bx + px, y + s * 0.82);
}
// render a scene into a pixel rect of the current target
function renderRect(scene, camera, x, y, w, h, H) {
  R.setScissorTest(true); R.setScissor(x, H - y - h, w, h); R.setViewport(x, H - y - h, w, h);
  fitCamera(camera, w / h); R.render(scene, camera); R.setScissorTest(false);
}
// inverted-hull outline material (smooth normals required)
function outlineMat(width = 0.02, color = 0x111111) {
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed += normal * ${width.toFixed(4)};`); };
  m.customProgramCacheKey = () => 'ol' + width; return m;
}
function withOutline(m, width = 0.02, color = 0x111111) { const o = new THREE.Mesh(m.geometry, outlineMat(width, color)); o.castShadow = false; m.add(o); return m; }
// gradient sky as scene.background (canvas, vertical stops)
function skyTex(stops, key) {
  return memo('sky' + key, () => canvasTex(4, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); }));
}
function loopT(t, P) { return (t % P) / P; }
const seg = (u, a, b) => clamp((u - a) / (b - a), 0, 1); // v2 07_motion helper still used by 09_brand
const ease = {
  io: (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  back: (x) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
  elastic: (x) => x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -9 * x) * Math.sin((x * 10 - 0.75) * (TAU / 3.2)) + 1,
};
function share(o) { o.traverse((m) => { if (m.geometry) SHARED.add(m.geometry); if (m.material) [].concat(m.material).forEach((x) => { SHARED.add(x); for (const k in x) if (x[k] && x[k].isTexture) SHARED.add(x[k]); }); }); return o; }
